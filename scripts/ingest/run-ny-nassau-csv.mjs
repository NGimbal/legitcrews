#!/usr/bin/env node
/**
 * Nassau County Consumer Affairs Licensed Vendors CSV Ingestor
 * Source: https://apex5.nassaucountyny.gov/ords/f?p=288:500:::NO
 * Reads /tmp/nassau-download.csv (downloaded via Playwright from APEX Download Results).
 */
import { readFileSync } from 'node:fs'
import { normalizeLicense, normalizeName, normalizePhone, openDb, storeObservationBlob, syncStateSources, uuid } from './db.mjs'

const SRC_URL = 'https://apex5.nassaucountyny.gov/ords/f?p=288:500:::NO'
const SOURCE_ID = 'ny-nassau-license-search'
const JUR = 'ny/nassau'

// RFC 4180 CSV parser supporting embedded newlines inside quoted fields (Nassau CSV has leading \n inside quotes!)
function parseCsv(text) {
  const rows = []
  let row = [], field = '', inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') inQuotes = false
      else field += ch
    } else {
      if (ch === '"') inQuotes = true
      else if (ch === ',') { row.push(field.trim()); field = '' }
      else if (ch === '\r') continue
      else if (ch === '\n') { row.push(field.trim()); if (row.some(Boolean)) rows.push(row); row = []; field = '' }
      else field += ch
    }
  }
  if (field.length || row.length) { row.push(field.trim()); if (row.some(Boolean)) rows.push(row) }
  return rows
}

function mapTrades(category, coverage) {
  const s = `${category || ''} ${coverage || ''}`.toLowerCase()
  const trades = new Set()
  if (s.includes('home improvement') || s.includes('paint') || s.includes('roof') || s.includes('siding') || s.includes('kitchen') || s.includes('carpentry') || s.includes('remodel') || s.includes('masonry') || s.includes('fence') || s.includes('pool')) {
    trades.add('home-improvement')
  }
  if (s.includes('electr')) trades.add('electrical')
  if (s.includes('plumb')) trades.add('plumbing')
  if (s.includes('hvac') || s.includes('heating') || s.includes('air conditioning') || s.includes('cooling')) trades.add('hvac')
  if (s.includes('fire') || s.includes('sprinkler')) trades.add('fire-protection')
  if (s.includes('general')) trades.add('general')
  if (!trades.size) trades.add('home-improvement')
  return [...trades].sort()
}

function main() {
  const { db } = openDb()
  syncStateSources(db, 'ny')

  const csvPath = process.argv[2] || '/tmp/nassau-download.csv'
  const rawCsv = readFileSync(csvPath, 'utf8')
  const rows = parseCsv(rawCsv)
  const header = rows[0].map(h => h.toLowerCase())
  const idx = name => header.findIndex(h => h.includes(name))
  const iComp = idx('company')
  const iDba = idx('dba')
  const iLic = idx('license')
  const iStatus = idx('status')
  const iPhone = idx('phone')
  const iAddr = idx('address')
  const iCity = idx('city')
  const iState = idx('state')
  const iZip = idx('zip')
  const iCat = idx('category')
  const iCov = idx('insurance')

  const dataRows = rows.slice(1)
  console.log(`Parsed ${dataRows.length.toLocaleString('en-US')} Nassau County CSV rows (header: ${header.join(', ')})`)

  const now = new Date().toISOString()
  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`).run(runId, SOURCE_ID, now)

  const blob = storeObservationBlob(Buffer.from(rawCsv, 'utf8'), 'csv')
  if (!db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`).get(SOURCE_ID, blob.hash)) {
    db.prepare(`
      INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at)
      VALUES (?, ?, ?, ?, 'license_source', ?, ?, 200, 'text/csv', ?, ?, ?, ?)
    `).run(uuid(), SOURCE_ID, runId, JUR, SRC_URL, SRC_URL, blob.hash, blob.byteSize, blob.storageUri, now)
  }

  const findBiz = db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name=? AND state=? LIMIT 1`)
  const insBiz = db.prepare(`
    INSERT INTO businesses (id, legal_name, normalized_name, dba_names_json, primary_phone, hq_address, city, state, zip, trades_json, jurisdictions_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const updBiz = db.prepare(`
    UPDATE businesses
    SET primary_phone=COALESCE(primary_phone, ?),
        hq_address=COALESCE(hq_address, ?),
        city=COALESCE(city, ?),
        zip=COALESCE(zip, ?),
        trades_json=?,
        jurisdictions_json=?,
        updated_at=?
    WHERE id=?
  `)
  const upsertLic = db.prepare(`
    INSERT INTO licenses (id, business_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, last_verified_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET
      business_id=COALESCE(excluded.business_id, licenses.business_id),
      license_type=excluded.license_type,
      trades_json=excluded.trades_json,
      status=excluded.status,
      last_verified_at=excluded.last_verified_at
  `)

  let inserted = 0, updated = 0, lics = 0
  db.exec('BEGIN')
  try {
    for (const r of dataRows) {
      const comp = (r[iComp] || '').replace(/\s+/g, ' ').trim()
      const dba = (r[iDba] || '').replace(/\s+/g, ' ').trim()
      const licNum = (r[iLic] || '').trim()
      const statusRaw = (r[iStatus] || 'Active').trim()
      const status = /^licensed$/i.test(statusRaw) ? 'Active' : statusRaw
      const phone = normalizePhone(r[iPhone])
      const addr = (r[iAddr] || '').replace(/\s+/g, ' ').trim() || null
      const city = (r[iCity] || '').replace(/\s+/g, ' ').trim() || null
      const state = ((r[iState] || 'NY').trim().toUpperCase().slice(0, 2)) || 'NY'
      const zip = (r[iZip] || '').trim().slice(0, 10) || null
      const cat = (r[iCat] || 'Home Improvement').trim()
      const cov = (r[iCov] || '').trim()

      const name = comp || dba
      const normName = normalizeName(name)
      const normLic = normalizeLicense(licNum)
      if (!normName || !normLic) continue

      const trades = mapTrades(cat, cov)
      const licType = cov ? `${cat} (${cov})` : cat

      let biz = findBiz.get(normName, state)
      let bizId
      if (!biz) {
        bizId = uuid()
        const dbas = dba && dba.toLowerCase() !== name.toLowerCase() ? JSON.stringify([dba]) : '[]'
        insBiz.run(bizId, name, normName, dbas, phone, addr, city, state, zip, JSON.stringify(trades), JSON.stringify([JUR]), now, now)
        inserted++
      } else {
        bizId = biz.id
        const mergedTrades = [...new Set([...JSON.parse(biz.trades_json || '[]'), ...trades])].sort()
        const mergedJurs = [...new Set([...JSON.parse(biz.jurisdictions_json || '[]'), JUR])].sort()
        updBiz.run(phone, addr, city, zip, JSON.stringify(mergedTrades), JSON.stringify(mergedJurs), now, bizId)
        updated++
      }

      upsertLic.run(uuid(), bizId, JUR, SOURCE_ID, licNum, normLic, licType, JSON.stringify(trades), status, now)
      lics++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=1, extractions_count=? WHERE id=?`)
    .run(new Date().toISOString(), lics, runId)
  console.log(`Nassau County ingested: ${lics.toLocaleString('en-US')} licenses (${inserted.toLocaleString('en-US')} new businesses, ${updated.toLocaleString('en-US')} enriched)`)
}

main()
