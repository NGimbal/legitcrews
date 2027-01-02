#!/usr/bin/env node
/**
 * Relink NYC DOB NOW Electrical & Elevator Permits to Licenses:
 * 1. Reads the stored local observation blobs for ny-nyc-dob-electrical-permits & ny-nyc-dob-elevator-permits.
 * 2. Strips leading zeros on permit license numbers ("011769" -> "11769") to match existing NYC DOB licenses.
 * 3. Fetches NYC DOB BIS License Info (t8hj-ruu2) Electrical & Elevator rows to recover BIS phone/email/address
 *    for active 2026 DOB NOW permit holders whose legacy BIS status stopped updating when DOB NOW launched.
 * 4. For newly licensed DOB NOW electricians/elevator agencies (issued after BIS freeze), records an active
 *    DOB NOW-verified license on their business and links permits.license_id + match_method.
 */
import { readFileSync } from 'node:fs'
import { openDb, normalizeLicense } from './db.mjs'
import { ingestNormalizedLicenses } from './pipeline.mjs'

const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'

const cleanPhone = raw => {
  const d = String(raw || '').replace(/\D+/g, '')
  if (d.length === 11 && d.startsWith('1')) return d.slice(1)
  return d.length === 10 ? d : null
}

async function fetchBisElectricalElevator() {
  const out = []
  const where = "license_type like '%ELECTR%' OR license_type like '%ELEV%'"
  for (let offset = 0; offset < 25000; offset += 5000) {
    const params = new URLSearchParams({
      $limit: '5000',
      $offset: String(offset),
      $order: ':id',
      $where: where,
    })
    const res = await fetch(`https://data.cityofnewyork.us/resource/t8hj-ruu2.json?${params}`, {
      headers: { 'User-Agent': UA },
    })
    if (!res.ok) throw new Error(`Socrata t8hj-ruu2 HTTP ${res.status}`)
    const data = await res.json()
    if (!Array.isArray(data) || !data.length) break
    out.push(...data)
    if (data.length < 5000) break
  }
  return out
}

async function main() {
  const { db } = openDb()

  // 1. Load permit observation blobs
  const obsRows = db.prepare(`
    SELECT source_id, storage_uri FROM observations
    WHERE source_id IN ('ny-nyc-dob-electrical-permits','ny-nyc-dob-elevator-permits')
    ORDER BY observed_at DESC
  `).all()
  const seenSources = new Set()
  const permitRecs = []
  const activeLicMeta = new Map() // stripped license num -> { rawNum, trade, contractorName, contactName, count }

  for (const o of obsRows) {
    if (seenSources.has(o.source_id)) continue
    seenSources.add(o.source_id)
    const filePath = o.storage_uri.replace(/^file:\/\//, '')
    const arr = JSON.parse(readFileSync(filePath, 'utf8'))
    console.log(`Loaded ${arr.length.toLocaleString('en-US')} records from ${o.source_id}`)
    for (const r of arr) {
      if (!r.permitNumber || !r.licenseNumber) continue
      const nl = normalizeLicense(r.licenseNumber)
      const stripped = nl.replace(/^0+/, '')
      if (!stripped) continue
      permitRecs.push({
        sourceId: o.source_id,
        permitNumber: r.permitNumber,
        stripped,
        rawNum: r.licenseNumber,
        contractorName: r.contractorName,
        contactName: r.contactName,
        trade: o.source_id.includes('electrical') ? 'electrical' : 'elevator',
      })
      const cur = activeLicMeta.get(stripped)
      if (!cur) {
        activeLicMeta.set(stripped, {
          stripped,
          rawNum: r.licenseNumber,
          trade: o.source_id.includes('electrical') ? 'electrical' : 'elevator',
          contractorName: r.contractorName,
          contactName: r.contactName,
          count: 1,
        })
      } else {
        cur.count++
        if (!cur.contractorName && r.contractorName) cur.contractorName = r.contractorName
        if (!cur.contactName && r.contactName) cur.contactName = r.contactName
      }
    }
  }
  console.log(`Total 2026 Electrical+Elevator permits with licenseNumber: ${permitRecs.length.toLocaleString('en-US')} (${activeLicMeta.size} distinct licenses)`)

  // 2. Index existing NYC licenses (stripped)
  const existingLics = new Map()
  for (const r of db.prepare(`SELECT id, business_id, contact_id, normalized_license_number, license_type FROM licenses WHERE jurisdiction_path='ny/new-york-city'`).all()) {
    const k = r.normalized_license_number.replace(/^0+/, '')
    if (k && !existingLics.has(k)) existingLics.set(k, r)
  }

  const missingNums = [...activeLicMeta.keys()].filter(k => !existingLics.has(k))
  console.log(`Already in licenses table: ${activeLicMeta.size - missingNums.length} | Missing (legacy BIS freeze or post-2021 DOB NOW): ${missingNums.length}`)

  // 3. Fetch BIS t8hj-ruu2 Electrical/Elevator rows to enrich missing active 2026 DOB NOW licenses
  let bisRows = []
  if (missingNums.length > 5) {
    try { bisRows = await fetchBisElectricalElevator() } catch (e) { console.log('  (skipping BIS fetch:', e.message, ')') }
  }
  console.log(`Fetched ${bisRows.length.toLocaleString('en-US')} BIS Electrical/Elevator rows from t8hj-ruu2`)
  const bisByNum = new Map()
  for (const r of bisRows) {
    const k = normalizeLicense(r.license_number || '').replace(/^0+/, '')
    if (!k) continue
    // Prefer rows that have a business_name and phone
    const prev = bisByNum.get(k)
    if (!prev || (!prev.business_name && r.business_name) || (r.license_status === 'ACTIVE' && prev.license_status !== 'ACTIVE')) {
      bisByNum.set(k, r)
    }
  }

  const toIngest = []
  let fromBis = 0, fromDobNow = 0
  for (const k of missingNums) {
    const meta = activeLicMeta.get(k)
    const bis = bisByNum.get(k)
    if (bis) {
      fromBis++
      const contactName = [bis.first_name, bis.last_name].filter(Boolean).join(' ').trim() || meta.contactName || null
      const businessName = (meta.contractorName || bis.business_name || contactName || '').trim()
      if (!businessName) continue
      const addr = [bis.business_house_number, bis.business_street_name].filter(Boolean).join(' ').trim() || null
      toIngest.push({
        licenseNumber: k,
        licenseType: bis.license_type || (meta.trade === 'electrical' ? 'ELECTRICAL CONTRACTOR' : 'ELEVATOR AGENCY'),
        businessName,
        contactName,
        status: 'active',
        trades: [meta.trade],
        phone: cleanPhone(bis.business_phone_number),
        email: bis.business_email ? String(bis.business_email).trim().toLowerCase() : null,
        address: addr,
        city: bis.license_business_city || 'New York',
        state: bis.business_state || 'NY',
        zip: bis.business_zip_code ? String(bis.business_zip_code).slice(0, 5) : null,
        locator: { bis_sl_no: bis.license_sl_no, dob_now_permits_2026: meta.count },
      })
    } else if (meta.contractorName || meta.contactName) {
      fromDobNow++
      toIngest.push({
        licenseNumber: k,
        licenseType: meta.trade === 'electrical' ? 'ELECTRICAL CONTRACTOR (DOB NOW)' : 'ELEVATOR AGENCY (DOB NOW)',
        businessName: (meta.contractorName || meta.contactName).trim(),
        contactName: meta.contactName || null,
        status: 'active',
        trades: [meta.trade],
        city: 'New York',
        state: 'NY',
        locator: { dob_now_permits_2026: meta.count },
      })
    }
  }
  console.log(`Prepared ${toIngest.length} active DOB NOW licenses to ingest (${fromBis} enriched from BIS t8hj-ruu2, ${fromDobNow} directly from DOB NOW)`)

  if (toIngest.length) {
    const out = ingestNormalizedLicenses(db, {
      sourceId: 'ny-new-york-city-construction-trade-licenses',
      jurisdictionPath: 'ny/new-york-city',
      url: 'https://data.cityofnewyork.us/resource/t8hj-ruu2.json',
      extractorName: 'nyc-dob-now-elec-elev-reconcile-v1',
      records: toIngest,
    })
    console.log('  Ingested DOB NOW licenses:', out)
  }

  // 4. Reload NYC license map and update permits.license_id + match_method
  const allLics = new Map()
  for (const r of db.prepare(`SELECT id, business_id, contact_id, normalized_license_number FROM licenses WHERE jurisdiction_path='ny/new-york-city'`).all()) {
    const k = r.normalized_license_number.replace(/^0+/, '')
    if (k && !allLics.has(k)) allLics.set(k, r)
  }

  const updPermit = db.prepare(`
    UPDATE permits
    SET license_id = ?,
        contact_id = COALESCE(contact_id, ?),
        match_method = CASE WHEN business_id = ? THEN 'exact_license' ELSE 'qualifier_license' END
    WHERE jurisdiction_path = 'ny/new-york-city' AND source_id = ? AND permit_number = ? AND (license_id IS NULL OR license_id != ?)
  `)

  let linked = 0
  db.exec('BEGIN')
  try {
    for (const p of permitRecs) {
      const lic = allLics.get(p.stripped)
      if (!lic) continue
      const res = updPermit.run(lic.id, lic.contact_id, lic.business_id, p.sourceId, p.permitNumber, lic.id)
      linked += res.changes
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
  console.log(`Updated license_id on ${linked.toLocaleString('en-US')} NYC Electrical & Elevator permits!`)
}

main().catch(err => { console.error(err); process.exit(1) })
