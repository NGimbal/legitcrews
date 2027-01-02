#!/usr/bin/env node
/**
 * Reusable per-state delta SQL exporter for remote Cloudflare D1.
 * Exports ONLY rows belonging to a given state/jurisdiction prefix (e.g. `dc`, `ca`, `tx`)
 * in strict FK order, including `source_coverage`, `business_service_areas`, and `businesses_fts`.
 *
 * Usage: node scripts/ingest/export-state-delta.mjs dc data/dc-chunks
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openDb } from './db.mjs'

const state = (process.argv[2] || '').toLowerCase()
if (!state || !/^[a-z]{2}$/.test(state)) {
  console.error('Usage: node scripts/ingest/export-state-delta.mjs <2-letter-state> [outDir]')
  process.exit(1)
}
const outDir = process.argv[3] || `data/${state}-chunks`
const maxBytes = Number(process.argv[4] || 5) * 1024 * 1024

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const { db } = openDb()

const esc = v => {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL'
  return `'${String(v).replace(/'/g, "''")}'`
}

let chunkIdx = 0
let buf = []
let bufBytes = 0
let totalRows = 0
const files = []

function flush() {
  if (!buf.length) return
  chunkIdx++
  const fname = join(outDir, `chunk-${String(chunkIdx).padStart(3, '0')}.sql`)
  writeFileSync(fname, `${buf.join('\n')}\n`)
  files.push(fname)
  buf = []
  bufBytes = 0
}

function emitRows(tbl, rows, { verb = 'INSERT OR IGNORE INTO', suffix = '', batchSize = 40, preSql = null } = {}) {
  if (preSql) {
    buf.push(preSql)
    bufBytes += Buffer.byteLength(preSql, 'utf8') + 1
  }
  if (!rows.length) return
  // permits.project_type is generated (migration 0011), so SQLite refuses inserts into it
  const cols = Object.keys(rows[0]).filter(c => !(tbl === 'permits' && c === 'project_type'))
  const colList = cols.join(', ')
  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize)
    const vals = chunk.map(r => `(${cols.map(c => esc(r[c])).join(', ')})`).join(',\n  ')
    const stmt = `${verb} ${tbl} (${colList}) VALUES\n  ${vals}${suffix};`
    const stmtBytes = Buffer.byteLength(stmt, 'utf8') + 1
    if (bufBytes + stmtBytes > maxBytes && buf.length > 0) flush()
    buf.push(stmt)
    bufBytes += stmtBytes
  }
  totalRows += rows.length
}

const likePrefix = `${state}/%`

// 1. Sources & coverage for this state
const sources = db.prepare(`SELECT * FROM sources WHERE jurisdiction_path = ? OR jurisdiction_path LIKE ?`).all(state, likePrefix)
const sourceIds = sources.map(s => s.id)
if (!sourceIds.length) {
  console.error(`No sources found for state "${state}".`)
  process.exit(1)
}
const inSources = sourceIds.map(esc).join(', ')

const runs = db.prepare(`SELECT * FROM ingest_runs WHERE source_id IN (${inSources})`).all()
const obs = db.prepare(`SELECT * FROM observations WHERE source_id IN (${inSources})`).all()
const licenses = db.prepare(`SELECT * FROM licenses WHERE source_id IN (${inSources})`).all()
const permits = db.prepare(`SELECT * FROM permits WHERE source_id IN (${inSources})`).all()

// Collect every business & contact touched by these licenses or permits
const bizIdSet = new Set()
const contactIdSet = new Set()
for (const r of licenses) { if (r.business_id) bizIdSet.add(r.business_id); if (r.contact_id) contactIdSet.add(r.contact_id) }
for (const r of permits) { if (r.business_id) bizIdSet.add(r.business_id); if (r.contact_id) contactIdSet.add(r.contact_id) }

const bizIds = [...bizIdSet]
const contactIds = [...contactIdSet]
const fetchByIds = (tbl, ids) => {
  const out = []
  for (let i = 0; i < ids.length; i += 400) {
    const slice = ids.slice(i, i + 400).map(esc).join(', ')
    out.push(...db.prepare(`SELECT * FROM ${tbl} WHERE id IN (${slice})`).all())
  }
  return out
}

const businesses = fetchByIds('businesses', bizIds)
const contacts = fetchByIds('contacts', contactIds)
const websites = []
const cbls = []
for (let i = 0; i < bizIds.length; i += 400) {
  const slice = bizIds.slice(i, i + 400).map(esc).join(', ')
  websites.push(...db.prepare(`SELECT * FROM websites WHERE business_id IN (${slice})`).all())
  cbls.push(...db.prepare(`SELECT * FROM contact_business_links WHERE business_id IN (${slice})`).all())
}
const coverage = db.prepare(`SELECT * FROM source_coverage WHERE source_id IN (${inSources})`).all()
const properties = db.prepare(`SELECT * FROM properties WHERE jurisdiction_path = ? OR jurisdiction_path LIKE ?`).all(state, likePrefix)
const projects = db.prepare(`SELECT * FROM projects WHERE jurisdiction_path = ? OR jurisdiction_path LIKE ?`).all(state, likePrefix)
const projIds = projects.map(p => p.id)
const projProps = [], projPermits = [], projParts = []
for (let i = 0; i < projIds.length; i += 400) {
  const slice = projIds.slice(i, i + 400).map(esc).join(', ')
  projProps.push(...db.prepare(`SELECT * FROM project_properties WHERE project_id IN (${slice})`).all())
  projPermits.push(...db.prepare(`SELECT * FROM project_permits WHERE project_id IN (${slice})`).all())
  projParts.push(...db.prepare(`SELECT * FROM project_participants WHERE project_id IN (${slice})`).all())
}
const bsas = []
const ftsRows = []
for (let i = 0; i < bizIds.length; i += 400) {
  const slice = bizIds.slice(i, i + 400).map(esc).join(', ')
  bsas.push(...db.prepare(`SELECT * FROM business_service_areas WHERE business_id IN (${slice})`).all())
  ftsRows.push(...db.prepare(`SELECT * FROM businesses_fts WHERE business_id IN (${slice})`).all())
}

// Emit serving tables in strict FK order (extractions & claims stay in local SQLite provenance store to keep remote D1 lean!)
emitRows('sources', sources, {
  verb: 'INSERT INTO',
  suffix: ' ON CONFLICT(id) DO UPDATE SET name=excluded.name, url=excluded.url, register_origin_id=excluded.register_origin_id, synced_at=excluded.synced_at',
})
emitRows('ingest_runs', runs)
emitRows('observations', obs)
emitRows('businesses', businesses, {
  verb: 'INSERT INTO',
  suffix: ' ON CONFLICT(id) DO UPDATE SET primary_phone=COALESCE(excluded.primary_phone, businesses.primary_phone), primary_email=COALESCE(excluded.primary_email, businesses.primary_email), primary_domain=COALESCE(excluded.primary_domain, businesses.primary_domain), hq_address=COALESCE(excluded.hq_address, businesses.hq_address), entity_kind=excluded.entity_kind, trades_json=excluded.trades_json, jurisdictions_json=excluded.jurisdictions_json, license_count=excluded.license_count, active_license_count=excluded.active_license_count, permit_count=excluded.permit_count, segments_json=excluded.segments_json, permit_summary_json=excluded.permit_summary_json, is_indexable=excluded.is_indexable, updated_at=excluded.updated_at',
})
emitRows('contacts', contacts)
emitRows('websites', websites, {
  verb: 'INSERT INTO',
  suffix: ' ON CONFLICT(domain) DO UPDATE SET root_url=COALESCE(excluded.root_url, websites.root_url), registered_on=COALESCE(excluded.registered_on, websites.registered_on), expires_on=COALESCE(excluded.expires_on, websites.expires_on), registrar=COALESCE(excluded.registrar, websites.registrar), whois_checked_at=COALESCE(excluded.whois_checked_at, websites.whois_checked_at), logo_url=COALESCE(excluded.logo_url, websites.logo_url)',
})
emitRows('licenses', licenses, {
  verb: 'INSERT INTO',
  suffix: ' ON CONFLICT(id) DO UPDATE SET business_id=COALESCE(excluded.business_id, licenses.business_id), trades_json=excluded.trades_json, status=excluded.status, expires_on=COALESCE(excluded.expires_on, licenses.expires_on), last_verified_at=excluded.last_verified_at',
})
emitRows('permits', permits, {
  verb: 'INSERT INTO',
  suffix: ' ON CONFLICT(id) DO UPDATE SET is_owner_builder=excluded.is_owner_builder, business_id=COALESCE(excluded.business_id, permits.business_id), license_id=COALESCE(excluded.license_id, permits.license_id), status=excluded.status, parent_job_number=COALESCE(excluded.parent_job_number, permits.parent_job_number), parent_ref_origin=COALESCE(excluded.parent_ref_origin, permits.parent_ref_origin), full_filing_number=COALESCE(excluded.full_filing_number, permits.full_filing_number), event_type=COALESCE(excluded.event_type, permits.event_type), original_issued_on=COALESCE(excluded.original_issued_on, permits.original_issued_on), contractor_role=COALESCE(excluded.contractor_role, permits.contractor_role), trade_slug=COALESCE(excluded.trade_slug, permits.trade_slug), match_method=COALESCE(excluded.match_method, permits.match_method), site_key=COALESCE(excluded.site_key, permits.site_key), parcel_id=COALESCE(excluded.parcel_id, permits.parcel_id), building_id=COALESCE(excluded.building_id, permits.building_id), geo_confidence=COALESCE(excluded.geo_confidence, permits.geo_confidence), site_lat=COALESCE(excluded.site_lat, permits.site_lat), site_lng=COALESCE(excluded.site_lng, permits.site_lng), property_type=COALESCE(excluded.property_type, permits.property_type), last_seen_at=excluded.last_seen_at',
})
emitRows('contact_business_links', cbls.map(r => ({ ...r, supporting_claim_id: null })))
emitRows('source_coverage', coverage, {
  verb: 'INSERT INTO',
  suffix: ' ON CONFLICT(source_id, jurisdiction_path) DO UPDATE SET source_total_rows=excluded.source_total_rows, ingested_rows=excluded.ingested_rows, date_min=excluded.date_min, date_max=excluded.date_max, is_complete_window=excluded.is_complete_window, license_match_rate=excluded.license_match_rate, known_gaps=excluded.known_gaps, last_checked_at=excluded.last_checked_at',
})
emitRows('properties', properties, { batchSize: 50 })
emitRows('projects', projects, { batchSize: 50 })
emitRows('project_properties', projProps, { batchSize: 100 })
emitRows('project_permits', projPermits, { batchSize: 50 })
emitRows('project_participants', projParts, { batchSize: 50 })
emitRows('business_service_areas', bsas, {
  verb: 'INSERT INTO',
  suffix: ' ON CONFLICT(business_id, jurisdiction_path, basis) DO UPDATE SET permit_count_in_area=MAX(business_service_areas.permit_count_in_area, excluded.permit_count_in_area), last_verified_at=MAX(business_service_areas.last_verified_at, excluded.last_verified_at)',
})
// Delete existing FTS rows for these business_ids before inserting fresh ones (FTS5 has no ON CONFLICT)
if (bizIds.length) {
  for (let i = 0; i < bizIds.length; i += 200) {
    const del = `DELETE FROM businesses_fts WHERE business_id IN (${bizIds.slice(i, i + 200).map(esc).join(', ')});`
    buf.push(del)
    bufBytes += Buffer.byteLength(del, 'utf8') + 1
  }
  emitRows('businesses_fts', ftsRows, { verb: 'INSERT INTO', batchSize: 40 })
}
flush()

console.log(`Exported ${state.toUpperCase()} delta: ${totalRows.toLocaleString('en-US')} rows (${businesses.length} businesses, ${licenses.length} licenses, ${permits.length} permits) into ${files.length} chunk(s) in ${outDir}/`)
for (const f of files) console.log(' ', f)
