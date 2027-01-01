import assert from 'node:assert/strict'
import test from 'node:test'
import { marketInsights } from '../src/lib/insights.mjs'
import { parseFhfaMasterCsv, parseHomes, parsePermits, parsePermitsDetailed } from '../scripts/market.mjs'

const permitsFor = counts => counts.map((units, i) => [2020 + i, units])
const insights = (permits, home = {}, ctx = {}) => marketInsights('Test', 2024, { medianYearBuilt: 1950, homes: 100, homesBefore1940: 30, permits: permits && permitsFor(permits), ...home }, ctx)

test('reads home ages by column name', () => {
  const homes = parseHomes([['B25034_001E', 'B25035_001E', 'B25034_011E', 'state', 'county'], ['100', '1955', '40', '36', '089']])
  assert.deepEqual(homes, { 36089: { medianYearBuilt: 1955, homes: 100, homesBefore1940: 40 } })
})

test('adds single-family and apartment units for covered states only', () => {
  const csv = 'header\nheader\n\n2025,36,111,1,2,Ulster County      ,5,5,900,1,2,300,1,4,500,1,20,800\n2025,72,001,1,2,Adjuntas Municipio,9,9,1,0,0,0,0,0,0,0,0,0'
  assert.deepEqual(parsePermits(csv), { 36111: 31 })
  assert.deepEqual(parsePermitsDetailed(csv), { 36111: { units: 31, sf: 5, mf: 26, value: 2500 } })
})

test('parses FHFA master CSV into annual state and US HPI averages', () => {
  const csv = [
    'hpi_type,hpi_flavor,frequency,level,place_name,place_id,yr,period,index_nsa,index_sa',
    'traditional,all-transactions,quarterly,State,New York,NY,2020,1,400.0,400.0',
    'traditional,all-transactions,quarterly,State,New York,NY,2020,2,420.0,420.0',
    'traditional,all-transactions,quarterly,USA or Census Division,United States,USA,2020,1,500.0,500.0',
  ].join('\n')
  assert.deepEqual(parseFhfaMasterCsv(csv, [2020]), { ny: [[2020, 410]], us: [[2020, 500]] })
})

test('rejects a changed permit file', () => {
  assert.throws(() => parsePermits('2025,36,111,1,2,Ulster County,5,x'), /unexpected row/)
})

test('compares the latest year with the five years before', () => {
  assert.match(insights([100, 100, 100, 100, 100, 150]), /50% above/)
  assert.match(insights([100, 100, 100, 100, 100, 80]), /20% below/)
  assert.match(insights([100, 100, 100, 100, 100, 102]), /about the same/)
  assert.match(insights([5, 5, 5, 5, 5, 1]), /1 new home in 2025\. The area builds few/)
})

test('renders KPI strip, private housing spend, and indexed HPI chart with FRED link', () => {
  const html = marketInsights('Westchester County', 2024, {
    permits: [[2020, 2000, 300, 1700, 500000000], [2025, 1000, 300, 700, 360000000]],
    hpi: [[2020, 1000], [2025, 1400]],
  }, { stateName: 'New York', stateData: { hpi: [[2020, 500], [2025, 650]] }, nationalData: { hpi: [[2020, 450], [2025, 675]] }, fips: '36119' })
  assert.match(html, /Private residential construction spend/)
  assert.match(html, /Home price index \(2020 = 100\)/)
  assert.match(html, /ATNHPIUS36119A/)
  assert.match(html, /\+40%/)
})

test('leaves out the chart when permit years are missing', () => {
  assert.doesNotMatch(insights(null), /New homes/)
  assert.equal(insights(null, { medianYearBuilt: -666666666 }), '')
})

test('leaves out home age when the Census has no estimate', () => {
  assert.doesNotMatch(insights([50, 50, 50, 50, 50, 50], { medianYearBuilt: -666666666 }), /typical home/)
})
