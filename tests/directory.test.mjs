import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { PROJECT_TYPES, filtersToQuery, parseFilters, parseMoney, permitCoverage, permitWindow, queryDirectory } from '../worker/directory.js'

const NOW = new Date('2027-01-01T12:00:00Z')
const db = new DatabaseSync(':memory:')
const migrations = new URL('../migrations/', import.meta.url)
for (const f of readdirSync(migrations).filter(f => f.endsWith('.sql')).sort()) db.exec(readFileSync(new URL(f, migrations), 'utf8'))
db.exec('PRAGMA foreign_keys = OFF')

// The slice of the D1 API that the directory uses.
const d1 = { prepare: sql => ({ bind: (...args) => ({ all: async () => ({ results: db.prepare(sql).all(...args) }) }) }) }

function business(id, { name = id, licenses = 0, trades = [], areas = [] } = {}) {
  db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, trades_json, license_count, active_license_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, '', '')`)
    .run(id, name, name.toLowerCase(), JSON.stringify(trades), licenses, licenses)
  for (const a of areas) {
    const [jp, basis] = Array.isArray(a) ? a : [a, 'permit_activity']
    db.prepare(`INSERT INTO business_service_areas (business_id, jurisdiction_path, basis, last_verified_at) VALUES (?, ?, ?, '')`).run(id, jp, basis)
  }
  db.prepare(`INSERT INTO businesses_fts (business_id, legal_name) VALUES (?, ?)`).run(id, name)
}
let seq = 0
function permit(business_id, { on = '2026-06-01', value = null, type = 'Plumbing', desc = '', trade = 'plumbing', place = 'ny/erie/buffalo', city = 'Buffalo' } = {}) {
  db.prepare(`INSERT INTO permits (id, jurisdiction_path, source_id, permit_number, business_id, permit_type, work_description, trade_slug, city, valuation_usd, issued_on, last_seen_at) VALUES (?, ?, 's', ?, ?, ?, ?, ?, ?, ?, ?, '')`)
    .run(`p${++seq}`, place, `n${seq}`, business_id, type, desc, trade, city, value, on)
}

const BUF = ['ny/erie/buffalo', 'ny/erie']
business('busy-unlicensed', { areas: BUF })
for (let i = 0; i < 5; i++) permit('busy-unlicensed', { value: 1 })
business('licensed-2', { licenses: 1, trades: ['plumbing'], areas: BUF })
permit('licensed-2', { value: 10000 })
permit('licensed-2', { value: 40000, desc: 'Full kitchen remodel' })
business('licensed-3', { licenses: 1, trades: ['general'], areas: [...BUF, 'ny/new-york-city'] })
permit('licensed-3', { value: 1, type: 'REPAIR', desc: 'Complete roof replacement', trade: 'general' })
permit('licensed-3', { value: 90000, type: 'Electrical', trade: 'electrical' })
permit('licensed-3', { value: 200000, place: 'ny/new-york-city', city: 'Brooklyn', trade: 'general', type: 'General Construction' })
business('licensed-stale', { licenses: 4, areas: BUF })
for (const on of ['2025-12-31', '2025-06-01', '2027-02-01']) permit('licensed-stale', { on, value: 20000 })
business('licensed-idle', { licenses: 9, name: 'idle plumbing' })

const search = (qs = '', opts = {}) => queryDirectory(d1, parseFilters(new URLSearchParams(qs)), { now: NOW, ...opts })
const ids = async (qs, opts) => (await search(qs, opts)).businesses.map(b => b.id)
const one = async (qs, id) => (await search(qs)).businesses.find(b => b.id === id)

test('the window is the 12 months up to today', () => {
  assert.deepEqual(permitWindow(NOW), { since: '2026-01-01', until: '2027-01-01' })
})

test('licensed crews with a recent permit lead, then permit count decides', async () => {
  assert.deepEqual(await ids(), ['licensed-3', 'licensed-2', 'busy-unlicensed', 'licensed-idle', 'licensed-stale'])
})

test('permits outside the window do not count', async () => {
  const b = await one('', 'licensed-stale')
  assert.equal(b.recent_permit_count, 0)
  assert.equal(b.median_permit_value, null)
})

test('the median uses only matching permits with a real value', async () => {
  assert.equal((await one('', 'licensed-2')).median_permit_value, 25000)
  assert.equal((await one('', 'licensed-3')).median_permit_value, 145000)
  assert.equal((await one('place=ny/erie', 'licensed-3')).median_permit_value, 90000)
  assert.equal((await one('', 'busy-unlicensed')).median_permit_value, null)
})

test('the value range filters on the median, and either end can be open', async () => {
  assert.deepEqual(await ids('min_value=20000&max_value=30000'), ['licensed-2'])
  assert.deepEqual(await ids('min_value=100k'), ['licensed-3'])
  assert.deepEqual(await ids('max_value=30000'), ['licensed-2'])
  assert.deepEqual(await ids('sort=value-low&min_value=1'), ['licensed-2', 'licensed-3'])
})

test('unpriced keeps crews with no known value, but not crews with no permits', async () => {
  assert.deepEqual(await ids('min_value=20000&max_value=30000&unpriced=1'), ['licensed-2', 'busy-unlicensed'])
})

test('permit coverage counts permits nobody is tied to', async () => {
  permit(null, { type: 'REPAIR', desc: 'new roof', place: 'ny/erie' })
  assert.deepEqual({ ...await permitCoverage(d1, parseFilters(new URLSearchParams('place=ny/erie&project=roofing')), { now: NOW }) }, { total: 2, licensed: 1 })
})

test('project, trade and place narrow which permits count', async () => {
  assert.deepEqual(await ids('project=roofing'), ['licensed-3'])
  assert.deepEqual(await ids('project=roofing&project=kitchen-bath'), ['licensed-2', 'licensed-3'])
  assert.equal((await one('trade=electrical', 'licensed-3')).recent_permit_count, 1)
  assert.equal((await one('place=ny/erie/buffalo', 'licensed-3')).recent_permit_count, 2)
  assert.deepEqual((await search('place=ny/kings')).businesses.map(b => [b.id, b.recent_permit_count]), [['licensed-3', 1]])
})

test('counties with zero local crews fall back to statewide-licensed crews, and local crews rank first', async () => {
  business('statewide-ny', { licenses: 1, name: 'statewide inspector', areas: [['ny', 'state_license']] })
  const emptyCounty = await search('place=ny/schuyler')
  assert.deepEqual(emptyCounty.businesses.map(b => [b.id, b.service_basis]), [['statewide-ny', 'state_license']])
  const erie = await search('place=ny/erie')
  assert.equal(erie.businesses[0].service_basis !== 'state_license', true)
  assert.equal(erie.businesses.at(-1).id, 'statewide-ny')
})

test('record filters drop crews without the record', async () => {
  assert.ok(!(await ids('licensed=1')).includes('busy-unlicensed'))
  assert.ok(!(await ids('permits=1')).includes('licensed-idle'))
})

test('an exact name leads even with no permits', async () => {
  business('other', { licenses: 1, name: 'idle plumbing and heating' })
  permit('other')
  assert.deepEqual(await ids('q=Idle+Plumbing'), ['licensed-idle', 'other'])
})

test('pages do not overlap, and a page past the end keeps the total', async () => {
  const all = await ids()
  assert.deepEqual([...await ids('', { limit: 2 }), ...await ids('', { limit: 9, offset: 2 })], all)
  const past = await search('', { offset: 500 })
  assert.deepEqual([past.total, past.businesses.length], [all.length, 0])
})

test('a database failure throws instead of looking like no results', async () => {
  await assert.rejects(queryDirectory({ prepare() { throw new Error('down') } }, parseFilters(new URLSearchParams())))
})

test('filters clean up what people type and survive a round trip', () => {
  assert.deepEqual(['$25,000', '25k', '1.5M', '0', '-4', 'abc', ''].map(parseMoney), [25000, 25000, 1500000, null, null, null, null])
  const f = parseFilters(new URLSearchParams('q=x&min_value=50k&max_value=10k&project=solar,nope&project=roofing&sort=bad&segment=bad&licensed=1'))
  assert.deepEqual([f.minValue, f.maxValue, f.projects, f.sort, f.segment], [10000, 50000, ['roofing', 'solar'], 'permits', ''])
  assert.deepEqual(parseFilters(new URLSearchParams(filtersToQuery(f))), f)
})

test('every project type the database can produce has a label', () => {
  const sql = readFileSync(new URL('0011_permit_project_type.sql', migrations), 'utf8')
  const slugs = new Set([...sql.matchAll(/(?:THEN|ELSE) '([a-z-]+)'/g)].map(m => m[1]).filter(s => s !== 'other'))
  assert.deepEqual([...slugs].sort(), Object.keys(PROJECT_TYPES).sort())
})
