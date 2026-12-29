import { writeFileSync } from 'node:fs'

const homesYear = 2024
const permitYears = Array.from({ length: 10 }, (_, i) => 2016 + i)
const homesFields = ['NAME', 'B25035_001E', 'B25034_001E', 'B25034_011E']

export function parseHomes([header, ...rows]) {
  return Object.fromEntries(rows.map(row => {
    const [name, medianYearBuilt, homes, homesBefore1940] = homesFields.map(field => row[header.indexOf(field)])
    return [name.replace(/ County, New York$/, ''), { medianYearBuilt: Number(medianYearBuilt), homes: Number(homes), homesBefore1940: Number(homesBefore1940) }]
  }))
}

export function parsePermits(csv) {
  const rows = csv.split(/\r?\n/).map(line => line.split(',').map(cell => cell.trim())).filter(row => row[1] === '36')
  return Object.fromEntries(rows.map(row => {
    const units = [7, 10, 13, 16].map(column => Number(row[column]))
    if (units.some(Number.isNaN)) throw new Error(`Permit file has an unexpected row: ${row[5]}`)
    return [row[5].replace(/ County$/, ''), units.reduce((sum, count) => sum + count, 0)]
  }))
}

async function get(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Census returned ${response.status} for ${url.split('&key=')[0]}`)
  return response.text()
}

async function importMarket() {
  const key = process.env.CENSUS_API_KEY ? `&key=${process.env.CENSUS_API_KEY}` : ''
  const homes = parseHomes(JSON.parse(await get(`https://api.census.gov/data/${homesYear}/acs/acs5?get=${homesFields.join(',')}&for=county:*&in=state:36${key}`)))
  const permits = await Promise.all(permitYears.map(async year => [year, parsePermits(await get(`https://www2.census.gov/econ/bps/County/co${year}a.txt`))]))
  const counties = Object.fromEntries(Object.entries(homes).map(([name, home]) => {
    const history = permits.map(([year, counts]) => [year, counts[name]])
    const missing = history.find(([, units]) => units === undefined)
    if (missing) throw new Error(`${name} has no permit count for ${missing[0]}`)
    return [name, { ...home, permits: history }]
  }))
  if (Object.keys(counties).length !== 62) throw new Error(`Expected 62 counties, got ${Object.keys(counties).length}`)
  writeFileSync(new URL('../places/ny/market.json', import.meta.url), `${JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), homesYear, counties }, null, 1)}\n`)
}

if (process.argv[1] === import.meta.filename) await importMarket()
