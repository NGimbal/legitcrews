#!/usr/bin/env node
/**
 * Exports ONLY the search & service-area delta (rollup UPDATE + business_service_areas + businesses_fts)
 * into ~5 small SQL chunks for blazing-fast remote Cloudflare D1 sync.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openDb } from './db.mjs'

const esc = v => {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL'
  return `'${String(v).replace(/'/g, "''")}'`
}

const outDir = process.argv[2] || 'data/search-chunks'
const maxBytes = 4 * 1024 * 1024
rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const { db } = openDb()
let chunkIdx = 0
let buf = []
let bufBytes = 0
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

function pushStmt(stmt) {
  const b = Buffer.byteLength(stmt, 'utf8') + 1
  if (bufBytes + b > maxBytes && buf.length > 0) flush()
  buf.push(stmt)
  bufBytes += b
}

// 1. Update precomputed counts directly on remote D1 + clear old index rows
pushStmt(`UPDATE businesses SET license_count = (SELECT COUNT(*) FROM licenses l WHERE l.business_id = businesses.id), active_license_count = (SELECT COUNT(*) FROM licenses l WHERE l.business_id = businesses.id AND LOWER(COALESCE(l.status,'')) IN ('active','issued','current','valid','approved','registered')), permit_count = (SELECT COUNT(*) FROM permits p WHERE p.business_id = businesses.id);`)
pushStmt(`DELETE FROM business_service_areas;`)
pushStmt(`DELETE FROM businesses_fts;`)
flush()

// 2. business_service_areas
const bsaRows = db.prepare(`SELECT business_id, jurisdiction_path, basis, permit_count_in_area, last_verified_at FROM business_service_areas`).all()
for (let i = 0; i < bsaRows.length; i += 60) {
  const chunk = bsaRows.slice(i, i + 60)
  const vals = chunk.map(r => `(${esc(r.business_id)}, ${esc(r.jurisdiction_path)}, ${esc(r.basis)}, ${r.permit_count_in_area}, ${esc(r.last_verified_at)})`).join(',\n  ')
  pushStmt(`INSERT OR IGNORE INTO business_service_areas (business_id, jurisdiction_path, basis, permit_count_in_area, last_verified_at) VALUES\n  ${vals};`)
}
flush()

// 3. businesses_fts
const ftsRows = db.prepare(`SELECT business_id, legal_name, trades, location, license_numbers, contacts FROM businesses_fts`).all()
for (let i = 0; i < ftsRows.length; i += 40) {
  const chunk = ftsRows.slice(i, i + 40)
  const vals = chunk.map(r => `(${esc(r.business_id)}, ${esc(r.legal_name)}, ${esc(r.trades)}, ${esc(r.location)}, ${esc(r.license_numbers)}, ${esc(r.contacts)})`).join(',\n  ')
  pushStmt(`INSERT INTO businesses_fts (business_id, legal_name, trades, location, license_numbers, contacts) VALUES\n  ${vals};`)
}
flush()

console.log(`Exported ${bsaRows.length.toLocaleString('en-US')} service areas + ${ftsRows.length.toLocaleString('en-US')} FTS5 rows into ${files.length} chunks in ${outDir}/`)
