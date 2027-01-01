#!/usr/bin/env node
/**
 * Rockland County Licensed Businesses Ingestor (Airtable Interface MessagePack)
 * Source: https://www.rocklandcountyny.gov/departments/consumer-protection-weights-measures/licensed-businesses
 *         -> https://airtable.com/app44yabqAQNnRuUf/shr5DUAIgSqvTCqt2
 * Reads /tmp/rk-1.json (captured via Playwright from Airtable readForSharedPages msgpack response).
 */
import { readFileSync } from 'node:fs'
import { unpack } from 'msgpackr'
import { normalizeLicense, normalizeName, openDb, storeObservationBlob, syncStateSources, uuid } from './db.mjs'

const SRC_URL = 'https://www.rocklandcountyny.gov/departments/consumer-protection-weights-measures/licensed-businesses'
const SOURCE_ID = 'ny-rockland-licensed-businesses'
const JUR = 'ny/rockland'

const F_LIC = 'fldAwgzZ6Ib4r9Z3G'
const F_ADDR = 'fldVEEDllsyqnPFhF'
const F_NAME = 'fld9JxtOMlMpNKFgL'
const F_DBA = 'fldNnGp2erFYhX0zQ'
const F_TYPE = 'fld20eeUGdZTkB5po'
const F_IND = 'fldojKOuer0LcRY51'

function mapTrades(licType, industry) {
  const s = `${licType || ''} ${industry || ''}`.toLowerCase()
  const trades = new Set()
  if (s.includes('electr')) trades.add('electrical')
  if (s.includes('plumb')) trades.add('plumbing')
  if (s.includes('mechanical')) { trades.add('hvac'); trades.add('plumbing') }
  if (s.includes('hvac') || s.includes('heating') || s.includes('cooling') || s.includes('air conditioning') || s.includes('refrigeration')) trades.add('hvac')
  if (s.includes('home improvement') || s.includes('carpentry') || s.includes('roof') || s.includes('paint') || s.includes('masonry') || s.includes('remodel') || s.includes('siding') || s.includes('pool') || s.includes('fence')) trades.add('home-improvement')
  if (s.includes('fire') || s.includes('sprinkler')) trades.add('fire-protection')
  if (s.includes('general')) trades.add('general')
  if (!trades.size) trades.add('home-improvement')
  return [...trades].sort()
}

function parseAddress(raw) {
  if (!raw) return { address: null, city: null, state: 'NY', zip: null }
  const clean = String(raw).replace(/\s+/g, ' ').trim()
  // e.g. "123 MAIN ST, NANUET, NY 10954" or "123 MAIN ST NANUET NY 10954"
  const m = clean.match(/^(.*?),?\s+([A-Za-z .'-]+?)[,\s]+([A-Z]{2})\s+(\d{5})(?:-\d{4})?$/i)
  if (m) {
    return {
      address: m[1].replace(/,\s*$/, '').trim() || null,
      city: m[2].trim(),
      state: m[3].toUpperCase(),
      zip: m[4],
    }
  }
  return { address: clean, city: null, state: 'NY', zip: null }
}

function main() {
  const rawBuf = readFileSync(process.argv[2] || '/tmp/rk-1.json')
  const unpacked = unpack(rawBuf)
  const tableMap = unpacked?.data?.preloadPageQueryResults?.tableDataById || {}
  const tbl = Object.values(tableMap)[0]
  const rowList = Array.isArray(tbl?.rows)
    ? tbl.rows
    : Object.values(tbl?.rowsById || tbl?.partialRowById || {})

  console.log(`Unpacked Rockland Airtable: ${rowList.length.toLocaleString('en-US')} raw rows`)
  if (!rowList.length) {
    console.log('Table keys:', Object.keys(tbl || {}))
    process.exit(1)
  }

  const records = []
  const typeCounts = {}
  for (const row of rowList) {
    const cv = row.cellValuesByColumnId || {}
    const licNum = String(cv[F_LIC] || '').trim()
    const name = String(cv[F_NAME] || '').trim()
    const dba = String(cv[F_DBA] || '').trim()
    const addrRaw = String(cv[F_ADDR] || '').trim()
    const licType = String(cv[F_TYPE] || '').trim()
    const industry = String(cv[F_IND] || '').trim()
    if (!licNum || (!name && !dba)) continue
    if (/towing|precious metal|tax grievance|transient merchant/i.test(licType)) continue
    typeCounts[licType || 'Unknown'] = (typeCounts[licType || 'Unknown'] || 0) + 1
    records.push({ licNum, name: name || dba, dba, addrRaw, licType, industry })
  }
  console.log('Rockland license types:', typeCounts)

  const { db } = openDb()
  syncStateSources(db, 'ny')
  const now = new Date().toISOString()
  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`).run(runId, SOURCE_ID, now)

  const rawJson = JSON.stringify(records)
  const blob = storeObservationBlob(Buffer.from(rawJson, 'utf8'), 'json')
  if (!db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`).get(SOURCE_ID, blob.hash)) {
    db.prepare(`
      INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at)
      VALUES (?, ?, ?, ?, 'license_source', ?, ?, 200, 'application/json', ?, ?, ?, ?)
    `).run(uuid(), SOURCE_ID, runId, JUR, SRC_URL, SRC_URL, blob.hash, blob.byteSize, blob.storageUri, now)
  }

  const findBiz = db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name=? AND state=? LIMIT 1`)
  const insBiz = db.prepare(`
    INSERT INTO businesses (id, legal_name, normalized_name, dba_names_json, hq_address, city, state, zip, trades_json, jurisdictions_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const updBiz = db.prepare(`
    UPDATE businesses
    SET hq_address=COALESCE(hq_address, ?),
        city=COALESCE(city, ?),
        zip=COALESCE(zip, ?),
        trades_json=?,
        jurisdictions_json=?,
        updated_at=?
    WHERE id=?
  `)
  const upsertLic = db.prepare(`
    INSERT INTO licenses (id, business_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, last_verified_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?)
    ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET
      business_id=COALESCE(excluded.business_id, licenses.business_id),
      license_type=excluded.license_type,
      trades_json=excluded.trades_json,
      last_verified_at=excluded.last_verified_at
  `)

  let inserted = 0, updated = 0, lics = 0
  db.exec('BEGIN')
  try {
    for (const r of records) {
      const normName = normalizeName(r.name)
      const normLic = normalizeLicense(r.licNum)
      if (!normName || !normLic) continue
      const { address, city, state, zip } = parseAddress(r.addrRaw)
      const trades = mapTrades(r.licType, r.industry)
      const fullType = r.industry && r.industry !== r.licType ? `${r.licType} — ${r.industry}` : (r.licType || 'Licensed Business')

      let biz = findBiz.get(normName, state)
      let bizId
      if (!biz) {
        bizId = uuid()
        const dbas = r.dba && r.dba.toLowerCase() !== r.name.toLowerCase() ? JSON.stringify([r.dba]) : '[]'
        insBiz.run(bizId, r.name, normName, dbas, address, city, state, zip, JSON.stringify(trades), JSON.stringify([JUR]), now, now)
        inserted++
      } else {
        bizId = biz.id
        const mergedTrades = [...new Set([...JSON.parse(biz.trades_json || '[]'), ...trades])].sort()
        const mergedJurs = [...new Set([...JSON.parse(biz.jurisdictions_json || '[]'), JUR])].sort()
        updBiz.run(address, city, zip, JSON.stringify(mergedTrades), JSON.stringify(mergedJurs), now, bizId)
        updated++
      }

      upsertLic.run(uuid(), bizId, JUR, SOURCE_ID, r.licNum, normLic, fullType, JSON.stringify(trades), now)
      lics++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=1, extractions_count=? WHERE id=?`)
    .run(new Date().toISOString(), lics, runId)
  console.log(`Rockland County ingested: ${lics.toLocaleString('en-US')} licenses (${inserted.toLocaleString('en-US')} new businesses, ${updated.toLocaleString('en-US')} enriched)`)
}

main()
