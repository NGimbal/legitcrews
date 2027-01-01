#!/usr/bin/env node
/**
 * Export Plan 12 backfilled permit evidence + properties/projects/project_permits/project_participants/source_coverage
 * into chunked SQL files for remote Cloudflare D1.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openDb } from './db.mjs'

const outDir = process.argv[2] || 'data/plan12-chunks'
const maxBytes = Number(process.argv[3] || 5) * 1024 * 1024
rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const { db } = openDb()

const esc = v => {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL'
  return `'${String(v).replace(/'/g, "''")}'`
}

let chunkIdx = 0, buf = [], bufBytes = 0, totalStmts = 0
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

function pushSql(sql) {
  const bytes = Buffer.byteLength(sql, 'utf8') + 1
  if (bufBytes + bytes > maxBytes && buf.length > 0) flush()
  buf.push(sql)
  bufBytes += bytes
  totalStmts++
}

function emitTable(tbl, rows, { verb = 'INSERT OR IGNORE INTO', suffix = '', batchSize = 50 } = {}) {
  if (!rows.length) return
  const cols = Object.keys(rows[0])
  const colList = cols.join(', ')
  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize)
    const vals = chunk.map(r => `(${cols.map(c => esc(r[c])).join(', ')})`).join(',\n  ')
    pushSql(`${verb} ${tbl} (${colList}) VALUES\n  ${vals}${suffix};`)
  }
}

// 1. Update backfilled Plan 07-12 evidence columns on existing permits (NYC, Buffalo, DC)
const permitRows = db.prepare(`
  SELECT id, parent_job_number, parent_ref_origin, full_filing_number, event_type,
    original_issued_on, contractor_role, trade_slug, match_method, site_key,
    parcel_id, building_id, unit_number, work_area, raw_address, geo_confidence,
    site_lat, site_lng, property_type, source_locator_json, observation_id
  FROM permits
  WHERE site_key IS NOT NULL OR parent_job_number IS NOT NULL OR parent_ref_origin IS NOT NULL
`).all()

for (const r of permitRows) {
  pushSql(
    `UPDATE permits SET parent_job_number=${esc(r.parent_job_number)}, parent_ref_origin=${esc(r.parent_ref_origin)}, full_filing_number=${esc(r.full_filing_number)}, event_type=${esc(r.event_type)}, original_issued_on=${esc(r.original_issued_on)}, contractor_role=${esc(r.contractor_role)}, trade_slug=${esc(r.trade_slug)}, match_method=${esc(r.match_method)}, site_key=${esc(r.site_key)}, parcel_id=${esc(r.parcel_id)}, building_id=${esc(r.building_id)}, unit_number=${esc(r.unit_number)}, work_area=${esc(r.work_area)}, raw_address=${esc(r.raw_address)}, geo_confidence=${esc(r.geo_confidence)}, site_lat=${esc(r.site_lat)}, site_lng=${esc(r.site_lng)}, property_type=${esc(r.property_type)}, source_locator_json=${esc(r.source_locator_json)}, observation_id=${esc(r.observation_id)} WHERE id=${esc(r.id)};`
  )
}

// 2. source_coverage
emitTable('source_coverage', db.prepare(`SELECT * FROM source_coverage`).all(), {
  verb: 'INSERT INTO',
  suffix: ' ON CONFLICT(source_id, jurisdiction_path) DO UPDATE SET source_total_rows=excluded.source_total_rows, ingested_rows=excluded.ingested_rows, date_min=excluded.date_min, date_max=excluded.date_max, is_complete_window=excluded.is_complete_window, license_match_rate=excluded.license_match_rate, known_gaps=excluded.known_gaps, last_checked_at=excluded.last_checked_at',
})

// 3. Plan 12 tables in strict FK order
emitTable('properties', db.prepare(`SELECT * FROM properties`).all(), { batchSize: 50 })
emitTable('projects', db.prepare(`SELECT * FROM projects`).all(), { batchSize: 50 })
emitTable('project_properties', db.prepare(`SELECT * FROM project_properties`).all(), { batchSize: 100 })
emitTable('project_permits', db.prepare(`SELECT * FROM project_permits`).all(), { batchSize: 50 })
emitTable('project_participants', db.prepare(`SELECT * FROM project_participants`).all(), { batchSize: 50 })

flush()
console.log(`Exported Plan 12 backfill: ${permitRows.length.toLocaleString('en-US')} permit updates + properties/projects/participants into ${files.length} chunk(s) in ${outDir}/`)
for (const f of files) console.log(' ', f)
