import assert from 'node:assert/strict'
import test from 'node:test'
import { marketInsights } from '../src/lib/insights.mjs'
import { parseHomes, parsePermits } from '../scripts/market.mjs'

const permitsFor = counts => counts.map((units, i) => [2020 + i, units])
const insights = (permits, home = {}) => marketInsights('Test', 2024, { medianYearBuilt: 1950, homes: 100, homesBefore1940: 30, permits: permits && permitsFor(permits), ...home })

test('reads home ages by column name', () => {
  const homes = parseHomes([['B25034_001E', 'B25035_001E', 'B25034_011E', 'state', 'county'], ['100', '1955', '40', '36', '089']])
  assert.deepEqual(homes, { 36089: { medianYearBuilt: 1955, homes: 100, homesBefore1940: 40 } })
})

test('adds single-family and apartment units for covered states only', () => {
  const csv = 'header\nheader\n\n2025,36,111,1,2,Ulster County      ,5,5,900,1,2,300,1,4,500,1,20,800\n2025,72,001,1,2,Adjuntas Municipio,9,9,1,0,0,0,0,0,0,0,0,0'
  assert.deepEqual(parsePermits(csv), { 36111: 31 })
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

test('leaves out the chart when permit years are missing', () => {
  assert.doesNotMatch(insights(null), /New homes/)
  assert.equal(insights(null, { medianYearBuilt: -666666666 }), '')
})

test('leaves out home age when the Census has no estimate', () => {
  assert.doesNotMatch(insights([50, 50, 50, 50, 50, 50], { medianYearBuilt: -666666666 }), /typical home/)
})
