import assert from 'node:assert/strict'
import test from 'node:test'
import { marketInsights } from '../scripts/insights.mjs'
import { parseHomes, parsePermits } from '../scripts/market.mjs'

const permitsFor = counts => counts.map((units, i) => [2020 + i, units])
const insights = (permits, home = {}) => marketInsights('Test', { homesYear: 2024, counties: { Test: { medianYearBuilt: 1950, homes: 100, homesBefore1940: 30, permits: permitsFor(permits), ...home } } })

test('reads home ages by column name', () => {
  const homes = parseHomes([['B25034_001E', 'NAME', 'B25035_001E', 'B25034_011E', 'state'], ['100', 'St. Lawrence County, New York', '1955', '40', '36']])
  assert.deepEqual(homes, { 'St. Lawrence': { medianYearBuilt: 1955, homes: 100, homesBefore1940: 40 } })
})

test('adds single-family and apartment units for New York only', () => {
  const csv = 'header\nheader\n\n2025,36,111,1,2,Ulster County      ,5,5,900,1,2,300,1,4,500,1,20,800\n2025,34,003,1,2,Bergen County,9,9,1,0,0,0,0,0,0,0,0,0'
  assert.deepEqual(parsePermits(csv), { Ulster: 31 })
})

test('rejects a changed permit file', () => {
  assert.throws(() => parsePermits('2025,36,111,1,2,Ulster County,5,x'), /unexpected row/)
})

test('compares the latest year with the five years before', () => {
  assert.match(insights([100, 100, 100, 100, 100, 150]), /50% above/)
  assert.match(insights([100, 100, 100, 100, 100, 80]), /20% below/)
  assert.match(insights([100, 100, 100, 100, 100, 102]), /about the same/)
  assert.match(insights([5, 5, 5, 5, 5, 1]), /1 new home in 2025\. The county builds few/)
})

test('leaves out home age when the Census has no estimate', () => {
  assert.doesNotMatch(insights([50, 50, 50, 50, 50, 50], { medianYearBuilt: -666666666 }), /typical home/)
})
