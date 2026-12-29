import assert from 'node:assert/strict'
import test from 'node:test'
import { countyNames } from '../scripts/maps.mjs'
import { loadPlaces } from '../scripts/places.mjs'
import { states } from '../scripts/states.mjs'

const places = loadPlaces()
const sources = places.flatMap(place => place.sources)

function assertOneOf(value, allowed, label) {
  assert.ok(allowed.includes(value), `${label}: unknown value ${value}`)
}

for (const [code, state] of Object.entries(states)) {
  test(`${state.name} has a page for each county`, () => {
    const counties = places.filter(place => place.state === code && place.kind === 'county').map(place => place.county).sort()
    assert.deepEqual(counties, countyNames(code))
    assert.equal(counties.length, state.counties)
  })
}

test('source IDs are unique', () => {
  assert.equal(new Set(sources.map(source => source.id)).size, sources.length)
})

for (const place of places) {
  test(place.path, () => {
    assert.ok(place.place && place.body)
    assert.ok(place.researched || !place.reviewed, 'Research a place before review')
    assert.match(place.wikipedia, /^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/)
    assert.match(place.wikimedia_search, /^https:\/\/commons\.wikimedia\.org\/wiki\/Special:MediaSearch\?type=image&search=\S+$/)
    assertOneOf(place.kind, ['state', 'county', 'city', 'town', 'village'], 'kind')
    assertOneOf(place.status, ['confirmed', 'unconfirmed'], 'status')
    assert.equal(typeof place.reviewed, 'boolean')
    assert.ok(!place.licensed_by || places.some(other => other.path === place.licensed_by), 'licensed_by must name a place')
    assert.ok(!place.reviewed || place.sources.every(source => source.checked !== 'unverified'), 'Verify every source before review')
    for (const { url, trades } of [...place.sources, ...place.rules]) {
      assert.ok(URL.canParse(url), `Bad link: ${url}`)
      assert.ok(trades.length > 0, `No trades for ${url}`)
    }
    assert.equal(Boolean(place.photoFile), Boolean(place.photo), 'A photo needs both a file and its credit')
    if (place.photo) {
      for (const field of ['alt', 'author', 'license', 'license_url', 'source_url']) assert.ok(place.photo[field], `Photo needs ${field}`)
    }
    for (const source of place.sources) {
      assertOneOf(source.format, ['api', 'csv', 'dashboard', 'document', 'pdf', 'portal', 'web-page'], 'format')
      assertOneOf(source.schedule, ['weekly', 'monthly', 'manual'], 'schedule')
      assertOneOf(source.access, ['unchecked', 'allowed', 'blocked'], 'access')
      assertOneOf(source.checked, ['opened', 'seen', 'unverified'], 'checked')
      assert.ok(!source.enabled || (source.access === 'allowed' && source.checked === 'opened'), `${source.id} isn't ready to run`)
    }
  })
}
