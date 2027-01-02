import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import worker from '../worker/index.js'
import { selectFilm } from '../worker/home.js'
import { films, homePath, mediaPath } from '../src/lib/films.mjs'

const ny = { country: 'US', regionCode: 'NY' }
const dc = { country: 'US', regionCode: 'DC' }
const assets = new URL('../dist/', import.meta.url)
const read = path => readFileSync(new URL('.' + path, assets))
const checksums = JSON.parse(readFileSync(new URL('./film-assets.json', import.meta.url)))

test('film geography distinguishes cities, boroughs, states and unknown visitors', () => {
  const pick = (cf, q = '') => selectFilm(new URLSearchParams(q), cf)
  for (const city of ['New York', 'New York City', 'Queens', 'Brooklyn', 'The Bronx', 'Staten Island', 'Manhattan']) {
    assert.equal(pick({ ...ny, city }), 'nyc')
  }
  assert.equal(pick({ ...ny, city: 'Astoria', postalCode: '11102' }), 'nyc')
  assert.equal(pick({ ...ny, city: 'Buffalo' }), 'buffalo')
  assert.equal(pick({ ...ny, postalCode: '14201' }), 'buffalo')
  assert.equal(pick(dc), 'dc')
  for (const meta of [null, {}, ny, { ...ny, city: 'Woodstock' }, { ...ny, city: 'Albany' },
    { ...ny, city: 'Yonkers', postalCode: '10701' }, { country: 'CA', regionCode: 'DC' },
    { country: 'US', city: 'Buffalo', regionCode: 'MN' }, { country: 'US', city: 'Washington', regionCode: 'PA' }]) {
    assert.equal(pick(meta), 'woodstock')
  }
  assert.equal(pick(ny, 'state=DC'), 'dc')
  for (const opt of ['film=woodstock', 'film=', 'film=__proto__', 'film=../nyc', 'film=constructor', 'state=ny', 'state=fl']) {
    assert.equal(pick(dc, opt), 'woodstock')
  }
})

test('all approved packages have the exact web videos and matching stills', () => {
  for (const id of Object.keys(films)) {
    const root = mediaPath(id) + '/'
    const files = readdirSync(new URL('.' + root, assets), { withFileTypes: true }).filter(entry => entry.isFile()).map(entry => entry.name)
    assert.equal(files.length, 10)
    for (const file of files) {
      const contents = read(root + file)
      assert.equal(createHash('sha256').update(contents).digest('hex'), checksums[id][file], root + file)
      assert.ok(contents.length > 10000 && contents.length < 25 * 1024 * 1024)
    }
  }
})

test('alternating homepage requests select one complete campaign and never reuse a validator', async () => {
  const env = { ASSETS: { fetch: async request => {
    assert.equal(request.headers.has('If-None-Match'), false)
    assert.equal(new URL(request.url).search, '')
    return new Response(read(new URL(request.url).pathname + 'index.html'), { headers: { ETag: '"x"' } })
  } } }
  for (const [id, cf, query] of [['nyc', { ...ny, city: 'Brooklyn' }, ''], ['woodstock', null, ''], ['dc', dc, ''],
    ['buffalo', { ...ny, city: 'Buffalo' }, ''], ...Object.keys(films).map(id => [id, dc, '?film=' + id])]) {
    const req = new Request('https://example.org/' + query, { headers: { 'If-None-Match': '"x"' } })
    req.cf = cf
    const response = await worker.fetch(req, env)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store')
    assert.equal(response.headers.has('ETag'), false)
    const html = await response.text()
    assert.equal(html, read(homePath(id) + 'index.html').toString())
    assert.ok(html.includes('data-film="' + id + '"'))
    assert.ok(html.includes('href="/search/?place=' + films[id].place + '"'))
    for (const [key, film] of Object.entries(films)) assert.equal(html.includes(film.crew), id === key)
    const media = [...html.matchAll(/(?:src|poster)="(\/film\/[^"]+)"/g)].map(m => m[1])
    assert.equal(media.length, 10)
    assert.deepEqual(media.sort(), Object.keys(checksums[id]).map(file => mediaPath(id) + '/' + file).sort())
  }
})

test('an unavailable localized page falls back to the entire Woodstock page', async () => {
  const req = new Request('https://example.org/?film=dc')
  const response = await worker.fetch(req, { ASSETS: { fetch: async r => new URL(r.url).pathname === '/'
    ? new Response(read('/index.html')) : new Response('Not found', { status: 404 }) } })
  assert.equal(await response.text(), read('/index.html').toString())
})

test('the film range route still supports Safari probes, open ends, suffixes and invalid seeks', async () => {
  const bytes = Buffer.from('0123456789')
  const env = { ASSETS: { fetch: async () => new Response(bytes) } }
  for (const [range, status, header, body] of [['0-1', 206, '0-1/10', '01'], ['8-', 206, '8-9/10', '89'],
    ['-3', 206, '7-9/10', '789'], ['10-', 416, '*/10', '']]) {
    const req = new Request('https://example.org' + mediaPath('nyc') + '/tangent.mp4', { headers: { Range: 'bytes=' + range } })
    const res = await worker.fetch(req, env)
    assert.equal(res.status, status)
    assert.equal(res.headers.get('Content-Range'), 'bytes ' + header)
    assert.equal(await res.text(), body)
  }
})
