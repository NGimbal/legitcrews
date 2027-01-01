#!/usr/bin/env node
/**
 * Retroactive NYC DOB License Re-Attribution (Individual Qualifier -> Registered Company)
 * Reads stored `extractions` for `ny-new-york-city-construction-trade-licenses` (zero network calls).
 * For every NYC DOB license where `business_name` is present and distinct from the individual qualifier:
 *  - Moves `licenses.business_id` to the company (`entity_kind = 'company'`)
 *  - Backfills company `primary_phone`, `primary_email`, `hq_address`, `city`, `state`, `zip` from DOB
 *  - Keeps `licenses.contact_id` pointing to the individual qualifier
 *  - Upserts `contact_business_links` (`role = 'qualifying_party'`)
 */
import { normalizeLicense, normalizeName, normalizePhone, openDb, uuid } from './db.mjs'
import { inferEntityKind, isPlaceholderName } from './pipeline.mjs'

function mergeJson(existing, items) {
  const s = new Set(JSON.parse(existing || '[]'))
  for (const x of items) if (x) s.add(x)
  return JSON.stringify([...s].sort())
}

function run() {
  const { db } = openDb()
  const now = new Date().toISOString()

  const exts = db.prepare(`
    SELECT e.payload_json
    FROM extractions e
    JOIN observations o ON o.id = e.observation_id
    WHERE o.source_id = 'ny-new-york-city-construction-trade-licenses'
      AND e.record_type = 'license_record'
  `).all()
  console.log(`Scanning ${exts.length.toLocaleString('en-US')} NYC DOB license extractions...`)

  const findLic = db.prepare(`
    SELECT l.id, l.business_id, l.contact_id, l.trades_json, b.entity_kind, b.legal_name
    FROM licenses l
    JOIN businesses b ON b.id = l.business_id
    WHERE l.jurisdiction_path = 'ny/new-york-city'
      AND l.source_id = 'ny-new-york-city-construction-trade-licenses'
      AND l.normalized_license_number = ?
    LIMIT 1
  `)
  const findBiz = db.prepare(`SELECT id, primary_phone, primary_email, hq_address, city, state, zip, trades_json, jurisdictions_json FROM businesses WHERE normalized_name = ? AND (state = ? OR jurisdictions_json LIKE '%"ny/new-york-city"%') LIMIT 1`)
  const insBiz = db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, primary_phone, primary_email, hq_address, city, state, zip, trades_json, jurisdictions_json, entity_kind, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '["ny/new-york-city"]', 'company', ?, ?)`)
  const updBiz = db.prepare(`UPDATE businesses SET primary_phone=COALESCE(primary_phone, ?), primary_email=COALESCE(primary_email, ?), hq_address=COALESCE(hq_address, ?), city=COALESCE(city, ?), zip=COALESCE(zip, ?), trades_json=?, jurisdictions_json=?, updated_at=? WHERE id=?`)
  const findContact = db.prepare(`SELECT id FROM contacts WHERE normalized_name = ? LIMIT 1`)
  const insContact = db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
  const upsertLink = db.prepare(`INSERT INTO contact_business_links (id, contact_id, business_id, role, active, first_seen_at, last_seen_at) VALUES (?, ?, ?, 'qualifying_party', 1, ?, ?) ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at=excluded.last_seen_at`)
  const updLic = db.prepare(`UPDATE licenses SET business_id = ?, contact_id = COALESCE(contact_id, ?) WHERE id = ?`)

  let moved = 0, enrichedExisting = 0, createdCompanies = 0
  const bizCache = new Map()

  db.exec('BEGIN')
  for (const row of exts) {
    let p
    try { p = JSON.parse(row.payload_json) } catch { continue }
    const licNum = p.license_number ? String(p.license_number).trim() : ''
    const bizName = p.business_name ? String(p.business_name).trim() : ''
    if (!licNum || !bizName || isPlaceholderName(bizName)) continue

    const personName = [p.first_name, p.last_name].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
    const normBiz = normalizeName(bizName)
    const normPerson = normalizeName(personName)
    if (!normBiz || (normPerson && normBiz === normPerson)) continue
    if (inferEntityKind(bizName, personName) !== 'company') continue

    const lic = findLic.get(normalizeLicense(licNum))
    if (!lic) continue

    const phone = normalizePhone(p.business_phone_number)
    const email = p.business_email ? String(p.business_email).trim().toLowerCase() : null
    const addr = [p.business_house_number, p.business_street_name].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || null
    const city = p.license_business_city ? String(p.license_business_city).trim() : null
    const state = (p.business_state ? String(p.business_state).trim().toUpperCase().slice(0, 2) : 'NY') || 'NY'
    const zip = p.business_zip_code ? String(p.business_zip_code).replace(/\D/g, '').slice(0, 5) || null : null
    const licTrades = JSON.parse(lic.trades_json || '[]')

    // Resolve or create the company
    let companyId = bizCache.get(`${normBiz}|${state}`)
    if (!companyId) {
      const ex = findBiz.get(normBiz, state)
      if (ex) {
        companyId = ex.id
        updBiz.run(phone, email, addr, city, zip, mergeJson(ex.trades_json, licTrades), mergeJson(ex.jurisdictions_json, ['ny/new-york-city']), now, companyId)
        enrichedExisting++
      } else {
        companyId = uuid()
        insBiz.run(companyId, bizName, normBiz, phone, email, addr, city || 'New York', state, zip, JSON.stringify(licTrades), now, now)
        createdCompanies++
      }
      bizCache.set(`${normBiz}|${state}`, companyId)
    }

    let contactId = lic.contact_id
    if (!contactId && personName && normPerson) {
      const exC = findContact.get(normPerson)
      contactId = exC ? exC.id : uuid()
      if (!exC) insContact.run(contactId, personName, normPerson, now, now)
    }
    if (contactId) upsertLink.run(uuid(), contactId, companyId, now, now)

    if (lic.business_id !== companyId) {
      updLic.run(companyId, contactId, lic.id)
      moved++
    }
  }
  db.exec('COMMIT')

  console.log(`Re-attributed ${moved.toLocaleString('en-US')} NYC DOB licenses from individuals -> companies (${createdCompanies.toLocaleString('en-US')} new companies, ${enrichedExisting.toLocaleString('en-US')} existing companies enriched with DOB phone/email/address).`)
  db.close()
}

run()
