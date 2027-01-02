import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../worker/index.js'

const TOKEN = 'a-long-test-token'
const bearer = t => `Bearer ${t}`
const basic = t => `Basic ${btoa(`me:${t}`)}`

// Any database call means the request got past the lock.
function env(token) {
  const e = { queries: 0, OPS_TOKEN: token, ASSETS: { fetch: async () => new Response('missing', { status: 404 }) } }
  const stmt = { bind: () => stmt, all: async () => ({ results: [] }), first: async () => null, run: async () => ({}) }
  e.DB = { prepare: () => { e.queries++; return stmt }, batch: async () => [] }
  return e
}
const call = (e, path, method = 'GET', auth) =>
  worker.fetch(new Request(`https://example.com${path}`, { method, headers: auth ? { Authorization: auth } : {} }), e)

const ROUTES = [['/ops'], ['/ops/'], ['/api/ops/status'], ['/api/ops/run-daily', 'POST'], ['/api/ops/anything-new']]

test('ops routes stay locked without the right token', async () => {
  for (const [path, method] of ROUTES) {
    for (const [token, auth] of [
      [undefined, undefined], [undefined, bearer('undefined')], ['', bearer('')], ['', basic('')], [' ', bearer(' ')],
      [TOKEN, undefined], [TOKEN, bearer('wrong')], [TOKEN, basic('wrong')], [TOKEN, 'Basic %%%'], [TOKEN, TOKEN],
    ]) {
      const e = env(token)
      const res = await call(e, path, method, auth)
      assert.equal(res.status, 401, `${method || 'GET'} ${path} with ${auth}`)
      assert.ok(res.headers.get('WWW-Authenticate'))
      assert.equal(res.headers.get('Cache-Control'), 'no-store')
      assert.equal(e.queries, 0)
    }
  }
})

test('the right token opens the ops pages', async () => {
  for (const auth of [bearer(TOKEN), basic(TOKEN)]) {
    for (const path of ['/ops/', '/api/ops/status']) {
      const e = env(TOKEN)
      assert.equal((await call(e, path, 'GET', auth)).status, 200, path)
      assert.ok(e.queries > 0)
    }
  }
})

test('starting an import needs a Bearer token, not a saved browser password', async t => {
  const real = globalThis.fetch
  t.after(() => { globalThis.fetch = real })
  globalThis.fetch = async () => Response.json([])
  const blocked = env(TOKEN)
  assert.equal((await call(blocked, '/api/ops/run-daily', 'POST', basic(TOKEN))).status, 401)
  assert.equal(blocked.queries, 0)
  const allowed = env(TOKEN)
  assert.equal((await call(allowed, '/api/ops/run-daily', 'POST', bearer(TOKEN))).status, 200)
})

test('unsigned job requests are refused even when the secret is missing', async () => {
  const e = env()
  for (const method of ['POST', 'PUT']) assert.ok((await call(e, '/resources/jobs', method)).status >= 400)
  assert.equal(e.queries, 0)
})
