import assert from 'node:assert/strict'
import test from 'node:test'
import { loadPlaces } from '../scripts/places.mjs'

const places = loadPlaces()
const sources = places.flatMap(place => place.sources)

function assertOneOf(value, allowed, label) {
  assert.ok(allowed.includes(value), `${label}: unknown value ${value}`)
}

test('New York has 62 county files', () => {
  assert.equal(places.filter(place => place.kind === 'county').length, 62)
})

test('source IDs are unique', () => {
  assert.equal(new Set(sources.map(source => source.id)).size, sources.length)
})

for (const place of places) {
  test(place.file, () => {
    assert.ok(place.place && place.researched && place.body.startsWith('# '))
    assertOneOf(place.kind, ['state', 'county', 'city', 'town', 'village'], 'kind')
    assertOneOf(place.status, ['confirmed', 'unconfirmed'], 'status')
    assert.equal(typeof place.reviewed, 'boolean')
    for (const { url, trades } of [...place.sources, ...place.rules]) {
      assert.ok(URL.canParse(url), `Bad link: ${url}`)
      assert.ok(trades.length > 0, `No trades for ${url}`)
    }
    for (const source of place.sources) {
      assertOneOf(source.format, ['api', 'csv', 'dashboard', 'document', 'pdf', 'portal', 'web-page'], 'format')
      assertOneOf(source.schedule, ['weekly', 'monthly', 'manual'], 'schedule')
      assertOneOf(source.access, ['unchecked', 'allowed', 'blocked'], 'access')
      assertOneOf(source.checked, ['opened', 'seen'], 'checked')
      assert.ok(!source.enabled || (source.access === 'allowed' && source.checked === 'opened'), `${source.id} isn't ready to run`)
    }
  })
}
