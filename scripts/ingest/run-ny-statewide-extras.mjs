#!/usr/bin/env node
/**
 * NY Open Data Additional Construction & Trade License Feeds:
 *   1. NY DOS Licensed Home Inspectors (r9fr-48vu) — includes business_county across all 62 NY counties!
 *   2. NY DOL Elevator Individual Licenses (cxfs-ya8e) — active elevator mechanics/inspectors
 */
import { cleanDate, normalizeLicense, normalizeName, openDb, storeObservationBlob, uuid } from './db.mjs'

const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'

const COUNTY_SLUGS = {
  'NEW YORK': 'ny/new-york',
  'KINGS': 'ny/kings',
  'QUEENS': 'ny/queens',
  'BRONX': 'ny/bronx',
  'RICHMOND': 'ny/richmond',
  'ST LAWRENCE': 'ny/st-lawrence',
  'ST. LAWRENCE': 'ny/st-lawrence',
}

function countyPath(raw) {
  if (!raw) return 'ny'
  const clean = String(raw).trim().toUpperCase().replace(/\s+COUNTY$/, '')
  if (COUNTY_SLUGS[clean]) return COUNTY_SLUGS[clean]
  const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return slug ? `ny/${slug}` : 'ny'
}

async function fetchAllSocrata(baseUrl) {
  const all = []
  const pageSize = 5000
  for (let offset = 0; offset < 50000; offset += pageSize) {
    const sep = baseUrl.includes('?') ? '&' : '?'
    const res = await fetch(`${baseUrl}${sep}$limit=${pageSize}&$offset=${offset}&$order=:id`, {
      headers: { 'User-Agent': UA },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status} on ${baseUrl}`)
    const rows = await res.json()
    if (!Array.isArray(rows) || rows.length === 0) break
    all.push(...rows)
    if (rows.length < pageSize) break
  }
  return all
}

function mergeJson(existingJson, items) {
  const s = new Set(JSON.parse(existingJson || '[]'))
  for (const x of items) if (x) s.add(x)
  return JSON.stringify([...s].sort())
}

async function ingestFeed(db, { sourceId, name, url, jurisdiction, trades, records }) {
  const now = new Date().toISOString()
  db.prepare(`
    INSERT OR IGNORE INTO sources (id, jurisdiction_path, name, records, trades_json, url, format, schedule, access, checked, enabled, synced_at)
    VALUES (?, ?, ?, 'licenses', ?, ?, 'api', 'weekly', 'open', 'opened', 1, ?)
  `).run(sourceId, jurisdiction, name, JSON.stringify(trades || []), url, now)

  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`).run(runId, sourceId, now)

  const rawJson = JSON.stringify(records)
  const blob = storeObservationBlob(Buffer.from(rawJson, 'utf8'), 'json')
  const existingObs = db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`).get(sourceId, blob.hash)
  if (!existingObs) {
    db.prepare(`
      INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at)
      VALUES (?, ?, ?, ?, 'license_source', ?, ?, 200, 'application/json', ?, ?, ?, ?)
    `).run(uuid(), sourceId, runId, jurisdiction, url, url, blob.hash, blob.byteSize, blob.storageUri, now)
  }

  const findBiz = db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name=? AND state='NY' LIMIT 1`)
  const insBiz = db.prepare(`
    INSERT INTO businesses (id, legal_name, normalized_name, city, state, trades_json, jurisdictions_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'NY', ?, ?, ?, ?)
  `)
  const updBiz = db.prepare(`UPDATE businesses SET trades_json=?, jurisdictions_json=?, updated_at=? WHERE id=?`)
  const findContact = db.prepare(`SELECT id FROM contacts WHERE normalized_name=? LIMIT 1`)
  const insContact = db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
  const linkContact = db.prepare(`
    INSERT INTO contact_business_links (id, contact_id, business_id, role, active, first_seen_at, last_seen_at)
    VALUES (?, ?, ?, 'master_tradesperson', 1, ?, ?)
    ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at=excluded.last_seen_at
  `)
  const upsertLic = db.prepare(`
    INSERT INTO licenses (id, business_id, contact_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, issued_on, expires_on, last_verified_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET
      business_id=COALESCE(excluded.business_id, licenses.business_id),
      status=excluded.status,
      expires_on=COALESCE(excluded.expires_on, licenses.expires_on),
      last_verified_at=excluded.last_verified_at
  `)

  let inserted = 0, updated = 0, licCount = 0
  db.exec('BEGIN')
  try {
    for (const r of records) {
      const normName = normalizeName(r.businessName)
      const normLic = normalizeLicense(r.licenseNumber)
      if (!normName || !normLic) continue

      let biz = findBiz.get(normName)
      let bizId
      if (!biz) {
        bizId = uuid()
        insBiz.run(bizId, r.businessName, normName, r.city || null, JSON.stringify(r.trades), JSON.stringify([r.jurisdiction]), now, now)
        inserted++
      } else {
        bizId = biz.id
        updBiz.run(mergeJson(biz.trades_json, r.trades), mergeJson(biz.jurisdictions_json, [r.jurisdiction]), now, bizId)
        updated++
      }

      let contactId = null
      if (r.contactName) {
        const nc = normalizeName(r.contactName)
        if (nc) {
          const ex = findContact.get(nc)
          contactId = ex ? ex.id : uuid()
          if (!ex) insContact.run(contactId, r.contactName, nc, now, now)
          linkContact.run(uuid(), contactId, bizId, now, now)
        }
      }

      upsertLic.run(
        uuid(), bizId, contactId, r.jurisdiction, sourceId,
        r.licenseNumber, normLic, r.licenseType, JSON.stringify(r.trades),
        r.status || 'Active', r.issuedOn || null, r.expiresOn || null, now
      )
      licCount++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=1, extractions_count=? WHERE id=?`)
    .run(new Date().toISOString(), licCount, runId)
  console.log(`  [OK] ${sourceId}: ${licCount} licenses (${inserted} new businesses, ${updated} enriched)`)
}

async function main() {
  const { db } = openDb()

  // 1. NY DOS Licensed Home Inspectors (all 62 counties!)
  console.log('Fetching NY DOS Licensed Home Inspectors (r9fr-48vu)...')
  const hiRaw = await fetchAllSocrata('https://data.ny.gov/resource/r9fr-48vu.json')
  const hiRecords = hiRaw.map(r => {
    const person = [r.first_name, r.middle_initial, r.last_name].filter(Boolean).join(' ').trim()
    return {
      businessName: person,
      contactName: person,
      licenseNumber: r.uid,
      licenseType: 'Licensed Home Inspector',
      trades: ['home-inspection'],
      status: 'Active',
      issuedOn: cleanDate(r.current_issue_date || r.original_issue_date),
      expiresOn: cleanDate(r.current_expire_date),
      city: r.business_county ? `${r.business_county} County` : null,
      jurisdiction: countyPath(r.business_county),
    }
  }).filter(r => r.businessName && r.licenseNumber)

  await ingestFeed(db, {
    sourceId: 'ny-statewide-home-inspectors',
    name: 'NY DOS Licensed Home Inspectors',
    url: 'https://data.ny.gov/resource/r9fr-48vu.json',
    jurisdiction: 'ny',
    trades: ['home-inspection'],
    records: hiRecords,
  })

  // 2. NY DOL Elevator Individual Licenses (active only)
  console.log('Fetching NY DOL Elevator Individual Licenses (cxfs-ya8e)...')
  const elRaw = await fetchAllSocrata('https://data.ny.gov/resource/cxfs-ya8e.json?$where=license_status=%27Active%27')
  const elRecords = elRaw.map(r => {
    const person = [r.first_name, r.last_name].filter(Boolean).join(' ').trim()
    return {
      businessName: person,
      contactName: person,
      licenseNumber: r.license_number,
      licenseType: r.license_type || 'Elevator License',
      trades: ['elevator'],
      status: r.license_status || 'Active',
      issuedOn: cleanDate(r.issued_date),
      expiresOn: cleanDate(r.expiration_date),
      jurisdiction: 'ny',
    }
  }).filter(r => r.businessName && r.licenseNumber)

  await ingestFeed(db, {
    sourceId: 'ny-statewide-elevator-licenses',
    name: 'NY DOL Elevator Licenses',
    url: 'https://data.ny.gov/resource/cxfs-ya8e.json',
    jurisdiction: 'ny',
    trades: ['elevator'],
    records: elRecords,
  })
}

main().catch(err => { console.error(err); process.exit(1) })
