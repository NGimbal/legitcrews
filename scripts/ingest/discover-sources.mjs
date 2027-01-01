#!/usr/bin/env node
/**
 * Loop 0 — Automated Source Discovery & Catalog Watcher (NY + DC, $0 zero-LLM)
 * 1. Stamps adapter_type + watermark_field + last_watermark onto active NY + DC sources.
 * 2. Watches known ArcGIS FeatureServer hosts for newly published layers/tables (e.g., DC 2027 permits, 2022-2025 backfill, Trade Name/Corporate Reg).
 * 3. Watches Socrata Discovery API across NY domains (data.ny.gov, data.cityofnewyork.us, data.buffalony.gov) for new contractor/license/permit feeds.
 * 4. Inserts newly discovered URLs into `source_candidates` without overwriting human review decisions.
 */
import { openDb, uuid } from './db.mjs'

const UA = 'LegitCrewsDiscovery/1.0 (hello@legitcrews.com)'

const ARCGIS_WATCH = [
  {
    jurisdiction: 'dc',
    baseUrl: 'https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer',
    parentUrl: 'https://opendata.dc.gov',
    filterRe: /(permit|license|contractor|trade)/i,
  },
  {
    jurisdiction: 'dc',
    baseUrl: 'https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Business_Licensing_and_Grants_WebMercator/FeatureServer',
    parentUrl: 'https://opendata.dc.gov',
    filterRe: /(corporate|trade name|license|certified business|occupancy)/i,
  },
]

const SOCRATA_DOMAINS = [
  { domain: 'data.cityofnewyork.us', jurisdiction: 'ny/new-york-city' },
  { domain: 'data.buffalony.gov', jurisdiction: 'ny/erie/buffalo' },
  { domain: 'data.ny.gov', jurisdiction: 'ny' },
]

function guessRecords(title) {
  const s = String(title || '').toLowerCase()
  if (/permit|alteration|filing|construction/.test(s)) return 'permits'
  if (/license|contractor|electrician|plumber|certified business/.test(s)) return 'licenses'
  if (/corporate|trade name|entity|beneficial/.test(s)) return 'corporate'
  return 'unknown'
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.json()
}

async function main() {
  const { db } = openDb()
  const now = new Date().toISOString()

  // 1. Ensure active NY + DC daily permit sources have adapter metadata & current watermarks
  const activeAdapters = [
    ['ny-new-york-city-building-permits', 'socrata', 'issued_date'],
    ['ny-nyc-dob-electrical-permits', 'socrata', 'permit_issued_date'],
    ['ny-nyc-dob-elevator-permits', 'socrata', 'permit_entire_date'],
    ['ny-erie-buffalo-building-permits', 'socrata', 'issued'],
    ['ny-onondaga-syracuse-building-permits', 'arcgis', 'Issue_Date'],
    ['dc-building-permits-2026', 'arcgis', 'ISSUE_DATE'],
    ['dc-basic-business-licenses', 'arcgis', 'DATAREFRESHEDON'],
    ['dc-dslbd-cbe', 'arcgis', 'GIS_LAST_MOD_DTTM'],
  ]
  const updMeta = db.prepare(`
    UPDATE sources SET
      lifecycle_status = 'active',
      adapter_type = ?,
      watermark_field = ?,
      last_watermark = COALESCE(
        (SELECT date_max FROM source_coverage WHERE source_coverage.source_id = sources.id LIMIT 1),
        last_watermark
      )
    WHERE id = ?
  `)
  for (const [id, adapter, wm] of activeAdapters) updMeta.run(adapter, wm, id)

  // Collect already-cataloged URLs so we don't duplicate active sources
  const knownUrls = new Set(
    db.prepare(`SELECT url FROM sources`).all().map(r => String(r.url || '').replace(/\/$/, '').toLowerCase())
  )

  const upsertCand = db.prepare(`
    INSERT INTO source_candidates (
      id, jurisdiction_path, host_platform, records_guess, title, url, parent_url,
      row_count_estimate, last_modified_remote, fields_preview_json, status, notes, discovered_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'discovered', ?, ?)
    ON CONFLICT(url) DO UPDATE SET
      title = excluded.title,
      last_modified_remote = COALESCE(excluded.last_modified_remote, source_candidates.last_modified_remote),
      row_count_estimate = COALESCE(excluded.row_count_estimate, source_candidates.row_count_estimate)
  `)

  let newCandidates = 0
  let totalChecked = 0

  // 2. ArcGIS FeatureServer layer watcher
  console.log('=== 1/2: Watching ArcGIS FeatureServer catalogs (NY + DC) ===')
  for (const host of ARCGIS_WATCH) {
    try {
      const meta = await fetchJson(`${host.baseUrl}?f=json`)
      const entries = [...(meta.layers || []), ...(meta.tables || [])]
      for (const e of entries) {
        if (!host.filterRe.test(e.name || '')) continue
        // Skip very old pre-2022 annual permit layers to keep candidate queue high-signal
        const yrM = String(e.name).match(/\b(20\d{2})\b/)
        if (yrM && Number(yrM[1]) < 2022) continue
        totalChecked++
        const layerUrl = `${host.baseUrl}/${e.id}`
        if (knownUrls.has(layerUrl.toLowerCase())) continue
        const res = upsertCand.run(
          uuid(), host.jurisdiction, 'arcgis', guessRecords(e.name),
          e.name, layerUrl, host.parentUrl, null, null, '[]',
          `Auto-discovered layer/table ${e.id} on ${host.baseUrl}`, now
        )
        if (res.changes > 0) newCandidates++
      }
    } catch (err) {
      console.error(`  ArcGIS watch failed for ${host.baseUrl}:`, err.message)
    }
  }

  // 3. Socrata Discovery API watcher
  console.log('=== 2/2: Watching Socrata Discovery API (NY domains) ===')
  for (const sd of SOCRATA_DOMAINS) {
    for (const q of ['building permits', 'contractor license']) {
      try {
        const url = `https://api.us.socrata.com/api/catalog/v1?q=${encodeURIComponent(q)}&domains=${sd.domain}&limit=15`
        const data = await fetchJson(url)
        for (const r of data.results || []) {
          const id = r.resource?.id
          const name = r.resource?.name || ''
          const updated = (r.resource?.updatedAt || '').slice(0, 10)
          if (!id || !updated || updated < '2025-01-01') continue
          if (!/(permit|license|contractor|electric|plumb|elevator|building)/i.test(name)) continue
          totalChecked++
          const apiUrl = `https://${sd.domain}/resource/${id}.json`
          if (knownUrls.has(apiUrl.toLowerCase())) continue
          const cols = (r.resource?.columns_field_name || []).slice(0, 12)
          const res = upsertCand.run(
            uuid(), sd.jurisdiction, 'socrata', guessRecords(name),
            name, apiUrl, r.permalink || `https://${sd.domain}/d/${id}`,
            null, updated, JSON.stringify(cols),
            `Auto-discovered via Socrata catalog query "${q}" on ${sd.domain}`, now
          )
          if (res.changes > 0) newCandidates++
        }
      } catch (err) {
        console.error(`  Socrata watch failed for ${sd.domain} (${q}):`, err.message)
      }
    }
  }

  const allCands = db.prepare(`SELECT jurisdiction_path, host_platform, records_guess, title, status, last_modified_remote FROM source_candidates ORDER BY jurisdiction_path, records_guess, title`).all()
  console.log(`\nDiscovery complete: checked ${totalChecked} remote endpoints, ${allCands.length} candidate(s) in catalog:`)
  for (const c of allCands) {
    console.log(`  [${c.status.padEnd(10)}] ${c.jurisdiction_path.padEnd(18)} | ${c.records_guess.padEnd(9)} | ${c.title} (${c.last_modified_remote || c.host_platform})`)
  }
  db.close()
}

main().catch(err => { console.error(err); process.exit(1) })
