import { writeFileSync } from 'node:fs'
import { states } from '../src/lib/states.mjs'

const homesYear = 2024
const permitYears = Array.from({ length: 10 }, (_, i) => 2016 + i)
const homesFields = ['B25035_001E', 'B25034_001E', 'B25034_011E']

export function parseHomes([header, ...rows]) {
  return Object.fromEntries(rows.map(row => {
    const [medianYearBuilt, homes, homesBefore1940, state, county] = [...homesFields, 'state', 'county'].map(field => row[header.indexOf(field)])
    return [state + county, { medianYearBuilt: Number(medianYearBuilt), homes: Number(homes), homesBefore1940: Number(homesBefore1940) }]
  }))
}

export function parsePermits(csv) {
  const stateCodes = Object.values(states).map(state => state.fips)
  const rows = csv.split(/\r?\n/).map(line => line.split(',').map(cell => cell.trim())).filter(row => stateCodes.includes(row[1]))
  return Object.fromEntries(rows.map(row => {
    const units = [7, 10, 13, 16].map(column => Number(row[column]))
    if (units.some(Number.isNaN)) throw new Error(`Permit file has an unexpected row: ${row[5]}`)
    return [row[1] + row[2], units.reduce((sum, count) => sum + count, 0)]
  }))
}

async function get(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Census returned ${response.status} for ${url.split('&key=')[0]}`)
  return response.text()
}

async function importMarket() {
  const key = process.env.CENSUS_API_KEY ? `&key=${process.env.CENSUS_API_KEY}` : ''
  const homes = Object.assign({}, ...await Promise.all(Object.values(states).map(async ({ fips }) =>
    parseHomes(JSON.parse(await get(`https://api.census.gov/data/${homesYear}/acs/acs5?get=${homesFields.join(',')}&for=county:*&in=state:${fips}${key}`))))))
  const permits = await Promise.all(permitYears.map(async year => [year, parsePermits(await get(`https://www2.census.gov/econ/bps/County/co${year}a.txt`))]))
  const counties = Object.fromEntries(Object.entries(homes).map(([fips, home]) => {
    const history = permits.map(([year, counts]) => [year, counts[fips]])
    return [fips, { ...home, permits: history.every(([, units]) => units !== undefined) ? history : null }]
  }))
  const expected = Object.values(states).reduce((sum, state) => sum + state.counties, 0)
  if (Object.keys(counties).length !== expected) throw new Error(`Expected ${expected} counties, got ${Object.keys(counties).length}`)
  writeFileSync(new URL('../places/market.json', import.meta.url), `${JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), homesYear, counties }, null, 1)}\n`)
}

if (process.argv[1] === import.meta.filename) await importMarket()
