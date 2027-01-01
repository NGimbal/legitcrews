#!/usr/bin/env node
/**
 * Export local D1/SQLite tables into chunked D1-compatible SQL files (<= 8 MB each)
 * in strict foreign-key order so remote Cloudflare D1 imports cleanly without timeouts.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openDb } from './db.mjs'

// Strict FK dependency order (claims before contact_business_links because cbl references claims!)
const TABLES = [
  'sources',
  'ingest_runs',
  'observations',
  'extractions',
  'businesses',
  'contacts',
  'licenses',
  'permits',
  'claims',
  'contact_business_links',
  'websites',
  'business_affiliations',
  'business_profiles',
]

const esc = v => {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL'
  return `'${String(v).replace(/'/g, "''")}'`
}

const outDir = process.argv[2] || 'data/ny-chunks'
const maxBytes = Number(process.argv[3] || 6) * 1024 * 1024
rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const { db } = openDb()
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

const UPSERT_SUFFIX = {
  businesses: ' ON CONFLICT(id) DO UPDATE SET primary_phone=COALESCE(excluded.primary_phone, businesses.primary_phone), hq_address=COALESCE(excluded.hq_address, businesses.hq_address), trades_json=excluded.trades_json, jurisdictions_json=excluded.jurisdictions_json, updated_at=excluded.updated_at',
  licenses: ' ON CONFLICT(id) DO UPDATE SET business_id=COALESCE(excluded.business_id, licenses.business_id), trades_json=excluded.trades_json, status=excluded.status, expires_on=COALESCE(excluded.expires_on, licenses.expires_on), last_verified_at=excluded.last_verified_at',
  permits: ' ON CONFLICT(id) DO UPDATE SET business_id=COALESCE(excluded.business_id, permits.business_id), license_id=COALESCE(excluded.license_id, permits.license_id), status=excluded.status, last_seen_at=excluded.last_seen_at',
}

for (const tbl of TABLES) {
  const rows = db.prepare(`SELECT * FROM ${tbl}`).all()
  if (!rows.length) continue
  // permits.project_type is generated (migration 0011), so SQLite refuses inserts into it
  const cols = Object.keys(rows[0]).filter(c => !(tbl === 'permits' && c === 'project_type'))
  const colList = cols.join(', ')
  const batchSize = tbl === 'extractions' ? 15 : 40
  const suffix = UPSERT_SUFFIX[tbl] || ''
  const verb = suffix ? 'INSERT INTO' : 'INSERT OR IGNORE INTO'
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
flush()

console.log(`Exported ${totalRows.toLocaleString('en-US')} rows into ${files.length} SQL chunk(s) in ${outDir}/`)
for (const f of files) console.log(' ', f)
