import { writeFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'
import { states } from '../src/lib/states.mjs'

const homesYear = 2024
const acsYears = [2020, 2021, 2022, 2023, 2024]
const permitYears = [2020, 2021, 2022, 2023, 2024, 2025]
const hpiYears = [2020, 2021, 2022, 2023, 2024, 2025]

const homesFields = [
  'B25035_001E', // median year structure built
  'B25034_001E', // total housing units
  'B25034_011E', // built 1939 or earlier
  'B25064_001E', // median gross rent ($)
  'B25077_001E', // median home value ($)
  'B25003_001E', // occupied housing units
  'B25003_002E', // owner-occupied housing units
  'B25002_001E', // occupancy total
  'B25002_003E', // vacant units
  'B19013_001E', // median household income ($)
]

export const marketSources = [
  {
    id: 'census-bps-county',
    name: 'U.S. Census Building Permits Survey (County Annual)',
    agency: 'U.S. Census Bureau',
    url: 'https://www.census.gov/construction/bps/',
    downloadUrl: 'https://www2.census.gov/econ/bps/County/co{year}a.txt',
    schedule: 'annual',
    requiresKey: false,
    metrics: ['permits_units', 'single_family_units', 'multi_family_units', 'private_housing_valuation_usd'],
    notes: 'Annual new privately-owned residential building permits and construction valuation by county (1-unit, 2-unit, 3-4 unit, 5+ unit).',
  },
  {
    id: 'fhfa-hpi-county',
    name: 'FHFA House Price Index — Counties (All-Transactions)',
    agency: 'Federal Housing Finance Agency (mirrored on FRED as ATNHPIUS{fips}A)',
    url: 'https://www.fhfa.gov/data/hpi',
    downloadUrl: 'https://www.fhfa.gov/hpi/download/annually/hpi_at_county.csv',
    fredSeriesTemplate: 'https://fred.stlouisfed.org/series/ATNHPIUS{fips}A',
    schedule: 'annual',
    requiresKey: false,
    metrics: ['house_price_index', 'five_year_appreciation_pct'],
    notes: 'Annual repeat-sales and appraisal House Price Index by 5-digit county FIPS (same underlying series published on FRED).',
  },
  {
    id: 'fhfa-hpi-master',
    name: 'FHFA House Price Index — States & U.S. (All-Transactions)',
    agency: 'Federal Housing Finance Agency (mirrored on FRED as {ST}STHPI)',
    url: 'https://www.fhfa.gov/data/hpi',
    downloadUrl: 'https://www.fhfa.gov/hpi/download/monthly/hpi_master.csv',
    fredSeriesTemplate: 'https://fred.stlouisfed.org/series/{ST}STHPI',
    schedule: 'quarterly',
    requiresKey: false,
    metrics: ['state_house_price_index', 'national_house_price_index'],
    notes: 'Quarterly All-Transactions HPI averaged annually for all 50 states and the U.S. benchmark.',
  },
  {
    id: 'census-acs5',
    name: 'U.S. Census American Community Survey (ACS 5-Year)',
    agency: 'U.S. Census Bureau',
    url: 'https://data.census.gov/',
    downloadUrl: 'https://api.census.gov/data/{year}/acs/acs5',
    schedule: 'annual',
    requiresKey: true,
    envVar: 'CENSUS_API_KEY',
    metrics: ['median_rent', 'median_home_value', 'median_year_built', 'pre_1940_share', 'owner_occupied_pct', 'vacancy_pct', 'median_income'],
    notes: 'Set CENSUS_API_KEY (free at api.census.gov/data/key_signup.html) and run `npm run market` to populate 5-year median rent, home value, and housing stock age.',
  },
  {
    id: 'fred-residential-spend',
    name: 'FRED Total Private Residential Construction Spending (TLRESCONS)',
    agency: 'U.S. Census Bureau via Federal Reserve Bank of St. Louis (FRED)',
    url: 'https://fred.stlouisfed.org/series/TLRESCONS',
    downloadUrl: 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=TLRESCONS',
    schedule: 'monthly',
    requiresKey: false,
    metrics: ['national_private_residential_construction_spend'],
    notes: 'National benchmark for total private residential construction & improvement spending (seasonally adjusted annual rate, $M).',
  },
]

const validNum = v => {
  const n = Number(v)
  return Number.isFinite(n) && n > -100000000 ? n : null
}

export function parseHomes([header, ...rows]) {
  const idx = name => header.indexOf(name)
  return Object.fromEntries(rows.map(row => {
    const fips = row[idx('state')] + row[idx('county')]
    const base = {
      medianYearBuilt: Number(row[idx('B25035_001E')]),
      homes: Number(row[idx('B25034_001E')]),
      homesBefore1940: Number(row[idx('B25034_011E')]),
    }
    if (idx('B25064_001E') !== -1) {
      const rent = validNum(row[idx('B25064_001E')])
      const homeValue = validNum(row[idx('B25077_001E')])
      const occTotal = validNum(row[idx('B25003_001E')])
      const ownerOcc = validNum(row[idx('B25003_002E')])
      const vacTotal = validNum(row[idx('B25002_001E')])
      const vacant = validNum(row[idx('B25002_003E')])
      const income = validNum(row[idx('B19013_001E')])
      if (rent !== null) base.medianRent = rent
      if (homeValue !== null) base.medianHomeValue = homeValue
      if (occTotal && ownerOcc !== null) base.ownerOccupiedPct = Math.round((ownerOcc / occTotal) * 1000) / 10
      if (vacTotal && vacant !== null) base.vacancyPct = Math.round((vacant / vacTotal) * 1000) / 10
      if (income !== null) base.medianIncome = income
    }
    return [fips, base]
  }))
}

export function parsePermitsDetailed(csv) {
  const stateCodes = new Set(Object.values(states).map(state => state.fips))
  const rows = csv.split(/\r?\n/).map(line => line.split(',').map(cell => cell.trim())).filter(row => stateCodes.has(row[1]))
  return Object.fromEntries(rows.map(row => {
    const sf = Number(row[7])
    const u2 = Number(row[10])
    const u34 = Number(row[13])
    const u5 = Number(row[16])
    const units = [sf, u2, u34, u5]
    if (units.some(Number.isNaN)) throw new Error(`Permit file has an unexpected row: ${row[5]}`)
    const values = [8, 11, 14, 17].map(col => Number(row[col]))
    const value = values.some(Number.isNaN) ? 0 : values.reduce((s, v) => s + v, 0)
    const total = units.reduce((sum, count) => sum + count, 0)
    return [row[1] + row[2], { units: total, sf, mf: total - sf, value }]
  }))
}

export function parsePermits(csv) {
  return Object.fromEntries(Object.entries(parsePermitsDetailed(csv)).map(([fips, d]) => [fips, d.units]))
}

// Minimal zero-dependency ZIP reader for FHFA's county HPI .xlsx file
function readZipEntries(buf) {
  const entries = new Map()
  // Locate End of Central Directory (signature 0x06054b50)
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  }
  if (eocd === -1) throw new Error('Invalid ZIP/XLSX archive')
  const cdCount = buf.readUInt16LE(eocd + 10)
  let offset = buf.readUInt32LE(eocd + 16)
  for (let i = 0; i < cdCount; i++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) break
    const method = buf.readUInt16LE(offset + 10)
    const compSize = buf.readUInt32LE(offset + 20)
    const nameLen = buf.readUInt16LE(offset + 28)
    const extraLen = buf.readUInt16LE(offset + 30)
    const commentLen = buf.readUInt16LE(offset + 32)
    const localOff = buf.readUInt32LE(offset + 42)
    const name = buf.subarray(offset + 46, offset + 46 + nameLen).toString('utf8')
    offset += 46 + nameLen + extraLen + commentLen
    const lNameLen = buf.readUInt16LE(localOff + 26)
    const lExtraLen = buf.readUInt16LE(localOff + 28)
    const dataStart = localOff + 30 + lNameLen + lExtraLen
    const raw = buf.subarray(dataStart, dataStart + compSize)
    if (name === 'xl/sharedStrings.xml' || name === 'xl/worksheets/sheet1.xml') {
      entries.set(name, method === 8 ? inflateRawSync(raw).toString('utf8') : raw.toString('utf8'))
    }
  }
  return entries
}

export function parseFhfaCountyXlsx(buf, years = hpiYears) {
  const yearSet = new Set(years)
  const entries = readZipEntries(buf)
  const ssXml = entries.get('xl/sharedStrings.xml') ?? ''
  const shared = []
  for (const m of ssXml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    shared.push([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t => t[1]).join(''))
  }
  const sheetXml = entries.get('xl/worksheets/sheet1.xml') ?? ''
  const byFips = new Map()
  for (const rowMatch of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells = {}
    for (const cMatch of rowMatch[1].matchAll(/<c\b([^>]*)>(?:[\s\S]*?<v>([^<]*)<\/v>)?[\s\S]*?<\/c>/g)) {
      const attrs = cMatch[1]
      const rawVal = cMatch[2]
      if (rawVal === undefined) continue
      const refM = attrs.match(/r="([A-Z]+)\d+"/)
      if (!refM) continue
      const col = refM[1]
      const isShared = /t="s"/.test(attrs)
      cells[col] = isShared ? shared[Number(rawVal)] : rawVal
    }
    const fips = cells.C
    const yr = Number(cells.D)
    const hpi = Number(cells.F)
    if (!fips || !/^\d{5}$/.test(fips) || !yearSet.has(yr) || !Number.isFinite(hpi) || hpi <= 0) continue
    if (!byFips.has(fips)) byFips.set(fips, [])
    byFips.get(fips).push([yr, Math.round(hpi * 10) / 10])
  }
  const out = {}
  for (const [fips, pts] of byFips) {
    pts.sort((a, b) => a[0] - b[0])
    if (pts.length >= 2) out[fips] = pts
  }
  return out
}

export function parseFhfaMasterCsv(csv, years = hpiYears) {
  const yearSet = new Set(years)
  const validStates = new Set(Object.keys(states).map(s => s.toUpperCase()))
  const acc = new Map()
  for (const line of csv.split(/\r?\n/)) {
    if (!line.startsWith('traditional,all-transactions,quarterly,')) continue
    const cols = line.split(',')
    const level = cols[3]
    const placeId = cols[5]
    const yr = Number(cols[6])
    const nsa = Number(cols[8])
    if (!yearSet.has(yr) || !Number.isFinite(nsa) || nsa <= 0) continue
    let key = null
    if (level === 'State' && validStates.has(placeId)) key = placeId.toLowerCase()
    else if (level === 'USA or Census Division' && placeId === 'USA') key = 'us'
    if (!key) continue
    const k = `${key}:${yr}`
    const cur = acc.get(k) ?? { sum: 0, n: 0 }
    cur.sum += nsa
    cur.n += 1
    acc.set(k, cur)
  }
  const byPlace = {}
  for (const [k, { sum, n }] of acc) {
    const [place, yrStr] = k.split(':')
    if (!byPlace[place]) byPlace[place] = []
    byPlace[place].push([Number(yrStr), Math.round((sum / n) * 10) / 10])
  }
  for (const pts of Object.values(byPlace)) pts.sort((a, b) => a[0] - b[0])
  return byPlace
}

async function getText(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'LegitCrews/1.0 (hello@legitcrews.com)' } })
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url.split('&key=')[0]}`)
  return response.text()
}

async function getBuffer(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'LegitCrews/1.0 (hello@legitcrews.com)' } })
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`)
  return Buffer.from(await response.arrayBuffer())
}

async function fetchAcsData(key) {
  const latestByCounty = {}
  const rentSeries = {}
  const valueSeries = {}
  for (const year of acsYears) {
    const fields = year === homesYear ? homesFields : ['B25064_001E', 'B25077_001E']
    const text = await getText(`https://api.census.gov/data/${year}/acs/acs5?get=${fields.join(',')}&for=county:*&key=${key}`)
    if (text.trim().startsWith('<')) throw new Error('Census ACS API rejected key or returned HTML')
    const [header, ...rows] = JSON.parse(text)
    const idx = name => header.indexOf(name)
    for (const row of rows) {
      const fips = row[idx('state')] + row[idx('county')]
      const rent = validNum(row[idx('B25064_001E')])
      const hv = validNum(row[idx('B25077_001E')])
      if (rent !== null) {
        if (!rentSeries[fips]) rentSeries[fips] = []
        rentSeries[fips].push([year, rent])
      }
      if (hv !== null) {
        if (!valueSeries[fips]) valueSeries[fips] = []
        valueSeries[fips].push([year, hv])
      }
    }
    if (year === homesYear) Object.assign(latestByCounty, parseHomes([header, ...rows]))
  }
  return { latestByCounty, rentSeries, valueSeries }
}

async function importMarket() {
  console.log('Fetching Census Building Permits Survey (2020–2025)...')
  const bpsByYear = await Promise.all(permitYears.map(async year => {
    const csv = await getText(`https://www2.census.gov/econ/bps/County/co${year}a.txt`)
    return [year, parsePermitsDetailed(csv)]
  }))

  console.log('Fetching FHFA House Price Index (County XLSX + State/USA CSV)...')
  const [countyHpiBuf, masterHpiCsv] = await Promise.all([
    getBuffer('https://www.fhfa.gov/hpi/download/annually/hpi_at_county.csv'),
    getText('https://www.fhfa.gov/hpi/download/monthly/hpi_master.csv'),
  ])
  const countyHpi = parseFhfaCountyXlsx(countyHpiBuf)
  const masterHpi = parseFhfaMasterCsv(masterHpiCsv)

  let acs = null
  if (process.env.CENSUS_API_KEY) {
    console.log('Fetching 5-year Census ACS data (CENSUS_API_KEY detected)...')
    acs = await fetchAcsData(process.env.CENSUS_API_KEY)
  } else {
    console.log('CENSUS_API_KEY not set — skipping Census ACS rent/value/age enrichment (BPS + FHFA HPI will still populate all counties & states).')
  }

  // Collect all county FIPS present in BPS or FHFA HPI or ACS
  const allFips = new Set([
    ...Object.keys(countyHpi),
    ...bpsByYear.flatMap(([, map]) => Object.keys(map)),
    ...(acs ? Object.keys(acs.latestByCounty) : []),
  ])

  const fipsToState = Object.fromEntries(Object.entries(states).map(([code, s]) => [s.fips, code]))
  const statePermitsAcc = Object.fromEntries(Object.keys(states).map(code => [code, Object.fromEntries(permitYears.map(y => [y, { units: 0, sf: 0, mf: 0, value: 0 }]))]))
  const usPermitsAcc = Object.fromEntries(permitYears.map(y => [y, { units: 0, sf: 0, mf: 0, value: 0 }]))

  const counties = {}
  for (const fips of [...allFips].sort()) {
    const stCode = fipsToState[fips.slice(0, 2)]
    if (!stCode) continue
    const history = bpsByYear.map(([year, map]) => {
      const d = map[fips]
      if (d) {
        statePermitsAcc[stCode][year].units += d.units
        statePermitsAcc[stCode][year].sf += d.sf
        statePermitsAcc[stCode][year].mf += d.mf
        statePermitsAcc[stCode][year].value += d.value
        usPermitsAcc[year].units += d.units
        usPermitsAcc[year].sf += d.sf
        usPermitsAcc[year].mf += d.mf
        usPermitsAcc[year].value += d.value
        return [year, d.units, d.sf, d.mf, d.value]
      }
      return null
    })
    const permits = history.every(Boolean) ? history : null
    const hpi = countyHpi[fips] ?? null
    const acsEntry = acs?.latestByCounty[fips]
    if (!permits && !hpi && !acsEntry) continue
    const entry = {}
    if (permits) entry.permits = permits
    if (hpi) entry.hpi = hpi
    if (acsEntry) {
      Object.assign(entry, acsEntry)
      if (acs.rentSeries[fips]?.length >= 2) entry.rent = acs.rentSeries[fips]
      if (acs.valueSeries[fips]?.length >= 2) entry.homeValue = acs.valueSeries[fips]
    }
    counties[fips] = entry
  }

  const stateData = {}
  for (const code of Object.keys(states)) {
    const permits = permitYears.map(y => {
      const d = statePermitsAcc[code][y]
      return [y, d.units, d.sf, d.mf, d.value]
    })
    stateData[code] = {
      permits,
      hpi: masterHpi[code] ?? null,
    }
  }

  const national = {
    permits: permitYears.map(y => {
      const d = usPermitsAcc[y]
      return [y, d.units, d.sf, d.mf, d.value]
    }),
    hpi: masterHpi.us ?? null,
  }

  if (Object.keys(counties).length < 2500) {
    throw new Error(`Expected data for over 2,500 counties, got ${Object.keys(counties).length}`)
  }

  const payload = {
    version: 2,
    retrieved: new Date().toISOString().slice(0, 10),
    homesYear,
    permitYears,
    hpiYears,
    sources: marketSources,
    national,
    states: stateData,
    counties,
  }

  writeFileSync(new URL('../places/market.json', import.meta.url), `${JSON.stringify(payload)}\n`)
  console.log(`Wrote places/market.json: ${Object.keys(counties).length} counties, ${Object.keys(stateData).length} states.`)
}

if (process.argv[1] === import.meta.filename) await importMarket()
