import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../worker/index.js'
import { RateCounter, clientKey } from '../worker/limits.js'

const ROW = {
  id: 'b1', legal_name: 'Test Plumbing', normalized_name: 'test plumbing', entity_kind: 'company', primary_phone: '2125550147', primary_email: 'private@example.com',
  hq_address: '12 Hidden Lane', city: 'Buffalo', state: 'NY', zip: '14201', trades_json: '[]', jurisdictions_json: '[]', segments_json: '[]', dba_names_json: '[]',
  license_count: 0, active_license_count: 0, permit_count: 0, recent_permit_count: 0, total: 500, updated_at: '2027-01-01',
}
const FACTS = [['phone', '(212) 555-0147'], ['phone', '917-555-0188'], ['email', 'leak@example.com'], ['legal_name', 'Test Plumbing Fact']]
  .map(([predicate, value_text]) => ({ predicate, value_text, authority_rank: 1, observed_at: '2027-01-01' }))
function env(extra = {}, row = ROW) {
  const e = { queries: 0, keys: [], ASSETS: { fetch: async () => Response.json([]) }, ...extra }
  const stmt = sql => ({
    bind: () => stmt(sql),
    all: async () => ({ results: /FROM claims/.test(sql) ? FACTS : /contact_business_links/.test(sql) ? [{ id: 'c1', full_name: 'Pat Example', primary_phone: '7165550199', role: 'owner' }] : /AS service_basis,\s+COUNT/.test(sql) ? [row] : [] }),
    first: async () => (/FROM businesses WHERE id/.test(sql) ? { ...row } : { total: 0, older: 0 }),
  })
  e.DB = { prepare: sql => { e.queries++; return stmt(sql) } }
  return e
}
// Stands in for the Durable Object namespace, with one real counter per name.
function counters() {
  const made = new Map()
  return { made, idFromName: n => n, get: n => { if (!made.has(n)) made.set(n, new RateCounter()); return { fetch: (url, init) => made.get(n).fetch(new Request(url, init)) } } }
}
const get = (e, path, cf, ip = '203.0.113.9') => {
  const req = new Request(`https://example.com${path}`, { headers: { 'CF-Connecting-IP': ip } })
  if (cf) Object.defineProperty(req, 'cf', { value: cf })
  return worker.fetch(req, e)
}

test('one visitor is cut off at the limit, and others are not', async () => {
  for (const [path, limit] of [['/api/businesses', 30], ['/search/', 30], ['/api/search?q=ab', 60], ['/businesses/b1/', 60]]) {
    const e = env({ RATE_COUNTER: counters() })
    // Keep the site-wide search budget out of this test.
    e.RATE_COUNTER.made.set('search-budget', { fetch: async () => Response.json({ ok: true }) })
    for (let i = 0; i < limit; i++) assert.equal((await get(e, path)).status, 200, `${path} #${i}`)
    const before = e.queries
    const res = await get(e, path)
    assert.equal(res.status, 429, path)
    assert.ok(Number(res.headers.get('Retry-After')) >= 1)
    assert.equal(e.queries, before)
    assert.equal((await get(e, path, null, '198.51.100.7')).status, 200)
  }
})

test('the counter frees up as requests leave the window', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: 1e12 })
  const c = new RateCounter()
  const hit = async () => (await c.fetch(new Request('https://counter/', { method: 'POST', body: JSON.stringify({ name: 'x', limit: 2, seconds: 10 }) }))).json()
  assert.equal((await hit()).ok, true)
  t.mock.timers.tick(4000)
  assert.equal((await hit()).ok, true)
  assert.deepEqual(await hit(), { ok: false, retryAfter: 6 })
  t.mock.timers.tick(6001)
  assert.equal((await hit()).ok, true)
  assert.equal((await hit()).ok, false)
})

test('too many searches across all visitors pause search but not company pages', async () => {
  const e = env({ RATE_COUNTER: counters() })
  const statuses = []
  for (let i = 0; i < 20; i++) statuses.push((await get(e, `/api/businesses?place=ny/p${i}`, null, `203.0.113.${i}`)).status)
  assert.deepEqual(statuses, [...Array(15).fill(200), ...Array(5).fill(503)])
  assert.equal((await get(e, '/businesses/b1/')).status, 200)
})

test('repeat searches come from the cache, and junk in the address does not dodge it', async t => {
  const store = new Map()
  globalThis.caches = { default: { match: async r => store.get(r.url)?.clone(), put: async (r, res) => { store.set(r.url, res) } } }
  t.after(() => { delete globalThis.caches })
  for (const path of ['/api/businesses?place=dc', '/api/search?q=test', '/search/?q=test']) {
    const e = env()
    const first = await (await get(e, path)).text()
    const before = e.queries
    const again = await get(e, `${path}&junk=${Math.random()}`)
    assert.equal(await again.text(), first)
    assert.equal(e.queries, before, path)
    assert.doesNotMatch(again.headers.get('Cache-Control'), /300/)
  }
  const down = env()
  down.DB = { prepare: () => { throw new Error('down') } }
  const sizeBefore = store.size
  assert.equal((await get(down, '/api/businesses?place=ny')).status, 503)
  assert.equal((await get(down, '/businesses/b1/')).status, 503)
  assert.equal(store.size, sizeBefore)
})

test('a broken counter never takes the site down', async () => {
  const RATE_COUNTER = { idFromName: n => n, get: () => ({ fetch: async () => { throw new Error('down') } }) }
  assert.equal((await get(env({ RATE_COUNTER }), '/api/businesses')).status, 200)
})

test('verified crawlers skip the company page limit but not the list limit', async () => {
  const cf = { verifiedBotCategory: 'Search Engine Crawler' }
  const RATE_COUNTER = { idFromName: n => n, get: () => ({ fetch: async () => Response.json({ ok: false, retryAfter: 9 }) }) }
  assert.equal((await get(env({ RATE_COUNTER }), '/businesses/b1/', cf)).status, 200)
  assert.equal((await get(env({ RATE_COUNTER }), '/api/businesses', cf)).status, 429)
})

test('IPv6 visitors count by /64', () => {
  assert.equal(clientKey('2001:db8:1:2:aaaa::1'), clientKey('2001:0db8:0001:0002:bbbb:0:0:9'))
  assert.notEqual(clientKey('2001:db8:1:2::1'), clientKey('2001:db8:1:3::1'))
  assert.equal(clientKey('203.0.113.9'), '203.0.113.9')
})

test('free lists carry no contact details and stop at 50 results', async () => {
  for (const path of ['/api/businesses', '/api/search?q=test', '/search/?q=test']) {
    const res = await get(env(), path)
    const body = await res.text()
    assert.equal(res.status, 200, path)
    assert.match(body, /Test Plumbing/, path)
    assert.doesNotMatch(body, /2125550147|212.{0,3}555.0147|private@example|Hidden Lane/, path)
  }
  assert.equal((await get(env(), '/api/businesses?offset=49&limit=50')).status, 200)
  const deep = env()
  assert.equal((await get(deep, '/api/businesses?offset=50')).status, 400)
  assert.equal(deep.queries, 0)
  const last = await (await get(env(), '/search/?q=test&page=999')).text()
  assert.match(last, /Page 5 of 5/)
  assert.match(last, /We stop at the first 50 crews/)
  assert.doesNotMatch(last, /Next →/)
})

test('a company page keeps the business phone and hides emails and personal phones', async () => {
  const body = await (await get(env(), '/businesses/b1/')).text()
  assert.match(body, /555.0147/)
  assert.match(body, /Pat Example/)
  assert.match(body, /Test Plumbing Fact/)
  assert.doesNotMatch(body, /private@example|leak@example|555.?0199|555.?0188/)
  const person = await (await get(env({}, { ...ROW, entity_kind: 'individual' }), '/businesses/b1/')).text()
  assert.match(person, /Buffalo/)
  assert.doesNotMatch(person, /555.?0147|555.?0188|leak@example|Hidden Lane|14201/)
})
