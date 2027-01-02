#!/usr/bin/env node
/**
 * Washington, DC Assessor CAMA & ITSPE Enrichment (Plan 11 Project Match)
 * Enriches DC `properties` (and `permits.property_type`) by joining on official `SSL` parcel ID:
 *  - Layer 23: COMMERCIAL (CAMA) -> built_year (AYB), remodeled_year (YR_RMDL), floor_area_sq_ft (LIVING_GBA), units_count, use_code
 *  - Layer 24: CONDOMINIUM (CAMA) -> built_year (AYB), remodeled_year, floor_area_sq_ft, heating_type (HEAT_D), use_code
 *  - Layer 25: RESIDENTIAL (CAMA) -> built_year (AYB), remodeled_year, floor_area_sq_ft (GBA), stories, units_count, heating_type
 *  - Layer 56: ITSPE FACTS -> authoritative DC assessor property_type & land use code for all remaining residential/commercial parcels
 */
import { openDb } from './db.mjs'

const BASE = 'https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Property_and_Land_WebMercator/MapServer'
const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'

const normSsl = s => String(s || '').replace(/\s+/g, ' ').trim().toUpperCase()

function toRawDcSsl(norm) {
  // DC SSL is 12 chars: 4-char square + 4-char suffix (often spaces) + 4-char lot, e.g. "3639    0009" or "2614 0851" -> "2614    0851"
  const parts = String(norm || '').trim().split(/\s+/)
  if (parts.length === 2) return `${parts[0].padEnd(8, ' ')}${parts[1]}`
  if (parts.length === 3) return `${parts[0].padEnd(4, ' ')}${parts[1].padEnd(4, ' ')}${parts[2]}`
  return norm
}

function mapDcUseCode(code, desc, fallback) {
  const d = String(desc || '').toLowerCase()
  const n = Number(code)
  if (/single|row|detached|semi-detached|townhouse/.test(d)) return 'single_family'
  if (/condo|coop|co-op|apartment|multi|two-family|flat|conversion/.test(d)) return 'multi_family'
  if (/mixed/.test(d)) return 'mixed_use'
  if (/industrial|warehouse|manufactur/.test(d)) return 'industrial'
  if (/commercial|office|retail|store|hotel|restaurant|bank|garage/.test(d)) return 'commercial'
  if (/church|school|exempt|educational|hospital|government|public/.test(d)) return 'institutional'
  if (Number.isFinite(n)) {
    if (n >= 11 && n <= 15) return 'single_family'
    if (n >= 16 && n <= 29) return 'multi_family'
    if (n >= 30 && n <= 69) return 'commercial'
    if (n >= 70 && n <= 79) return 'industrial'
    if (n >= 80 && n <= 99) return 'institutional'
  }
  return fallback || null
}

async function fetchJsonRetry(url, attempts = 3) {
  let err
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (data?.error) throw new Error(`ArcGIS ${data.error.code}: ${data.error.message}`)
      return data
    } catch (e) {
      err = e
      await new Promise(r => setTimeout(r, 1000 * (i + 1)))
    }
  }
  throw err
}

async function queryBySslBatches(layerId, sslList, outFields, concurrency = 6) {
  const results = []
  const chunks = []
  for (let i = 0; i < sslList.length; i += 80) chunks.push(sslList.slice(i, i + 80))
  let idx = 0
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (idx < chunks.length) {
      const batch = chunks[idx++]
      const inList = batch.map(s => `'${s.replace(/'/g, "''")}'`).join(',')
      const body = new URLSearchParams({
        where: `SSL IN (${inList})`,
        outFields,
        returnGeometry: 'false',
        resultRecordCount: '1000',
        f: 'json',
      })
      try {
        const res = await fetch(`${BASE}/${layerId}/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
          body,
          signal: AbortSignal.timeout(20000),
        })
        if (!res.ok) continue
        const data = await res.json()
        if (Array.isArray(data?.features)) {
          for (const ft of data.features) results.push(ft.attributes)
        }
      } catch {}
    }
  }))
  return results
}

async function main() {
  const { db } = openDb()
  const now = new Date().toISOString()

  // Load all DC properties with an SSL parcel_id
  const dcProps = db.prepare(`SELECT id, parcel_id, property_type FROM properties WHERE jurisdiction_path = 'dc' AND parcel_id IS NOT NULL`).all()
  console.log(`Found ${dcProps.length.toLocaleString('en-US')} DC properties with SSL parcel IDs.`)
  if (!dcProps.length) return

  const byNormSsl = new Map()
  const rawSslSet = new Set()
  for (const p of dcProps) {
    const ns = normSsl(p.parcel_id)
    if (!ns) continue
    byNormSsl.set(ns, p)
    rawSslSet.add(toRawDcSsl(ns))
  }
  const allRawSsls = [...rawSslSet]
  console.log(`Querying DC CAMA & ITSPE for ${allRawSsls.length.toLocaleString('en-US')} unique SSL parcels...`)

  const enriched = new Map() // normSsl -> assessor facts

  // 1. Query Layer 25 (Residential CAMA), Layer 24 (Condo CAMA), Layer 23 (Commercial CAMA)
  const camaLayers = [
    [25, 'dc-cama-residential', 'SSL,AYB,YR_RMDL,GBA,STORIES,NUM_UNITS,HEAT_D,USECODE', 'single_family'],
    [24, 'dc-cama-condo', 'SSL,AYB,YR_RMDL,LIVING_GBA,HEAT_D,USECODE', 'multi_family'],
    [23, 'dc-cama-commercial', 'SSL,AYB,YR_RMDL,LIVING_GBA,NUM_UNITS,USECODE', 'commercial'],
  ]
  for (const [layerId, srcTag, fields, fallbackType] of camaLayers) {
    const cntData = await fetchJsonRetry(`${BASE}/${layerId}/query?where=1%3D1&returnCountOnly=true&f=json`).catch(() => ({ count: 0 }))
    if (!cntData?.count) {
      console.log(`  Layer ${layerId} (${srcTag}): 0 rows on remote server, skipping.`)
      continue
    }
    const remaining = allRawSsls.filter(raw => !enriched.has(normSsl(raw)))
    const rows = await queryBySslBatches(layerId, remaining, fields)
    let matched = 0
    for (const a of rows) {
      const ns = normSsl(a.SSL)
      if (!byNormSsl.has(ns) || enriched.has(ns)) continue
      const ayb = Number(a.AYB)
      const rmdl = Number(a.YR_RMDL)
      const gba = Number(a.GBA ?? a.LIVING_GBA)
      const units = Number(a.NUM_UNITS)
      const stories = Number(a.STORIES)
      enriched.set(ns, {
        built_year: Number.isFinite(ayb) && ayb >= 1750 && ayb <= 2030 ? Math.round(ayb) : null,
        remodeled_year: Number.isFinite(rmdl) && rmdl >= 1750 && rmdl <= 2030 ? Math.round(rmdl) : null,
        floor_area_sq_ft: Number.isFinite(gba) && gba > 0 ? Math.round(gba) : null,
        units_count: Number.isFinite(units) && units > 0 ? Math.round(units) : null,
        stories: Number.isFinite(stories) && stories > 0 ? stories : null,
        heating_type: a.HEAT_D ? String(a.HEAT_D).trim() : null,
        assessor_use_code: a.USECODE != null ? String(a.USECODE).trim() : null,
        property_type: mapDcUseCode(a.USECODE, null, fallbackType),
        assessor_source_id: srcTag,
      })
      matched++
    }
    console.log(`  Layer ${layerId} (${srcTag}): matched ${matched.toLocaleString('en-US')} DC permit properties`)
  }

  // 2. Query Layer 56 (ITSPE FACTS) for all remaining DC parcels (gives authoritative property_type & use code for single-family houses!)
  const remainingForItspe = allRawSsls.filter(raw => !enriched.has(normSsl(raw)))
  console.log(`  Querying Layer 56 (ITSPE FACTS) for ${remainingForItspe.length.toLocaleString('en-US')} remaining parcels...`)
  const itspeRows = await queryBySslBatches(56, remainingForItspe, 'SSL,LAND_USE_CODE,LAND_USE_DESCRIPTION')
  let itspeMatched = 0
  for (const a of itspeRows) {
    const ns = normSsl(a.SSL)
    if (!byNormSsl.has(ns) || enriched.has(ns)) continue
    enriched.set(ns, {
      built_year: null,
      remodeled_year: null,
      floor_area_sq_ft: null,
      units_count: null,
      stories: null,
      heating_type: null,
      assessor_use_code: a.LAND_USE_CODE ? String(a.LAND_USE_CODE).trim() : null,
      property_type: mapDcUseCode(a.LAND_USE_CODE, a.LAND_USE_DESCRIPTION, null),
      assessor_source_id: 'dc-itspe-facts',
    })
    itspeMatched++
  }
  console.log(`  Layer 56 (dc-itspe-facts): matched ${itspeMatched.toLocaleString('en-US')} DC permit properties`)

  // 3. Apply updates to `properties` and propagate authoritative `property_type` to `permits`
  const updProp = db.prepare(`
    UPDATE properties SET
      built_year = COALESCE(?, built_year),
      remodeled_year = COALESCE(?, remodeled_year),
      floor_area_sq_ft = COALESCE(?, floor_area_sq_ft),
      units_count = COALESCE(?, units_count),
      stories = COALESCE(?, stories),
      heating_type = COALESCE(?, heating_type),
      assessor_use_code = COALESCE(?, assessor_use_code),
      property_type = COALESCE(?, property_type),
      assessor_source_id = ?,
      assessor_updated_at = ?,
      updated_at = ?
    WHERE id = ?
  `)

  const updPermitType = db.prepare(`UPDATE permits SET property_type = ? WHERE jurisdiction_path = 'dc' AND parcel_id = ?`)

  let updatedProps = 0, withBuiltYear = 0, withSqFt = 0, updatedPermits = 0
  db.exec('BEGIN')
  for (const [ns, f] of enriched) {
    const prop = byNormSsl.get(ns)
    if (!prop) continue
    updProp.run(
      f.built_year, f.remodeled_year, f.floor_area_sq_ft, f.units_count, f.stories,
      f.heating_type, f.assessor_use_code, f.property_type, f.assessor_source_id, now, now, prop.id
    )
    updatedProps++
    if (f.built_year) withBuiltYear++
    if (f.floor_area_sq_ft) withSqFt++
    if (f.property_type) {
      updatedPermits += updPermitType.run(f.property_type, prop.parcel_id).changes
    }
  }
  db.exec('COMMIT')

  console.log(`\nDC CAMA + ITSPE complete: ${updatedProps.toLocaleString('en-US')} / ${dcProps.length.toLocaleString('en-US')} DC properties enriched (${withBuiltYear.toLocaleString('en-US')} with built_year, ${withSqFt.toLocaleString('en-US')} with floor_area_sq_ft); ${updatedPermits.toLocaleString('en-US')} DC permits updated with authoritative property_type.`)
  db.close()
}

main().catch(err => { console.error(err); process.exit(1) })
