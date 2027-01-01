#!/usr/bin/env node
/**
 * Retroactive Qualifier-to-Company Permit Re-Attribution (NYC DOB NOW)
 * Reads saved local observation blobs for `ny-new-york-city-building-permits` (zero network calls!),
 * finds permits currently attributed to an `individual` license holder where the permit explicitly
 * names a company (`applicant_business_name` / `contractorName`), moves `permits.business_id` to the
 * company, preserves `permits.license_id` & `permits.contact_id`, links the individual qualifier via
 * `contact_business_links` (`role = 'licensed_qualifier'`), and updates `project_participants`.
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { normalizeName, openDb, uuid } from './db.mjs'
import { inferEntityKind, isPlaceholderName } from './pipeline.mjs'

const ROOT = resolve(import.meta.dirname, '../..')

function mergeJson(existing, items) {
  const s = new Set(JSON.parse(existing || '[]'))
  for (const x of items) if (x) s.add(x)
  return JSON.stringify([...s].sort())
}

function run() {
  const { db } = openDb()
  const now = new Date().toISOString()

  // 1. Build permit_number -> { companyName, contactName, address } map from saved NYC observation blobs
  const obsRows = db.prepare(`SELECT id, storage_uri FROM observations WHERE source_id = 'ny-new-york-city-building-permits' ORDER BY observed_at ASC`).all()
  const permitCompanyMap = new Map()
  for (const o of obsRows) {
    const rel = String(o.storage_uri || '').replace(/^file:\/\//, '')
    const abs = resolve(ROOT, rel)
    if (!existsSync(abs)) continue
    let arr
    try { arr = JSON.parse(readFileSync(abs, 'utf8')) } catch { continue }
    if (!Array.isArray(arr)) continue
    for (const r of arr) {
      // Handle both raw Socrata schema (work_permit, applicant_business_name) and normalized pipeline schema (permitNumber, contractorName)
      const pnum = (r.permitNumber || (r.work_permit && !/not yet issued/i.test(r.work_permit) ? r.work_permit : r.tracking_number) || '').trim()
      if (!pnum) continue
      const bizName = (r.contractorName || r.applicant_business_name || '').trim()
      const contactName = (r.contactName || [r.applicant_first_name, r.applicant_last_name].filter(Boolean).join(' ') || '').trim() || null
      if (!bizName || isPlaceholderName(bizName)) continue
      if (inferEntityKind(bizName, contactName) !== 'company') continue
      permitCompanyMap.set(pnum, { bizName, contactName, addr: r.applicant_business_address || null })
    }
  }
  console.log(`Loaded ${permitCompanyMap.size.toLocaleString('en-US')} company-named NYC permits from local observation blobs.`)

  // 2. Find all NYC permits currently sitting on an individual business
  const targets = db.prepare(`
    SELECT p.id, p.permit_number, p.business_id AS indiv_biz_id, p.contact_id, p.license_id, p.trade_slug,
           b.legal_name AS indiv_name
    FROM permits p
    JOIN businesses b ON b.id = p.business_id
    WHERE p.source_id = 'ny-new-york-city-building-permits'
      AND b.entity_kind = 'individual'
  `).all()
  console.log(`Found ${targets.length.toLocaleString('en-US')} NYC permits currently attributed to individual licensees.`)

  const findBiz = db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name = ? AND (state = 'NY' OR jurisdictions_json LIKE '%"ny/new-york-city"%') LIMIT 1`)
  const insBiz = db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, hq_address, city, state, trades_json, jurisdictions_json, entity_kind, created_at, updated_at) VALUES (?, ?, ?, ?, 'New York', 'NY', ?, '["ny/new-york-city"]', 'company', ?, ?)`)
  const updBiz = db.prepare(`UPDATE businesses SET trades_json = ?, jurisdictions_json = ?, updated_at = ? WHERE id = ?`)
  const findContact = db.prepare(`SELECT id FROM contacts WHERE normalized_name = ? LIMIT 1`)
  const insContact = db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
  const upsertLink = db.prepare(`INSERT INTO contact_business_links (id, contact_id, business_id, role, active, first_seen_at, last_seen_at) VALUES (?, ?, ?, 'qualifying_party', 1, ?, ?) ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at = excluded.last_seen_at`)
  const updPermit = db.prepare(`UPDATE permits SET business_id = ?, contact_id = COALESCE(contact_id, ?), match_method = 'qualifier_license' WHERE id = ?`)
  const updPart = db.prepare(`UPDATE OR IGNORE project_participants SET business_id = ?, match_method = 'qualifier_license' WHERE permit_id = ? AND business_id = ?`)

  let moved = 0, newCompanies = 0, linkedQualifiers = 0
  const bizCache = new Map()

  db.exec('BEGIN')
  for (const t of targets) {
    const info = permitCompanyMap.get(t.permit_number)
    if (!info) continue
    const normCompany = normalizeName(info.bizName)
    if (!normCompany || normCompany === normalizeName(t.indiv_name)) continue

    let companyId = bizCache.get(normCompany)
    if (!companyId) {
      const existing = findBiz.get(normCompany)
      if (existing) {
        companyId = existing.id
        updBiz.run(mergeJson(existing.trades_json, [t.trade_slug]), mergeJson(existing.jurisdictions_json, ['ny/new-york-city']), now, companyId)
      } else {
        companyId = uuid()
        insBiz.run(companyId, info.bizName, normCompany, info.addr, JSON.stringify(t.trade_slug ? [t.trade_slug] : []), now, now)
        newCompanies++
      }
      bizCache.set(normCompany, companyId)
    }

    let contactId = t.contact_id
    if (!contactId) {
      const cName = info.contactName || t.indiv_name
      const nc = normalizeName(cName)
      if (nc) {
        const exC = findContact.get(nc)
        contactId = exC ? exC.id : uuid()
        if (!exC) insContact.run(contactId, cName, nc, now, now)
      }
    }
    if (contactId) {
      const r = upsertLink.run(uuid(), contactId, companyId, now, now)
      if (r.changes > 0) linkedQualifiers++
    }

    updPermit.run(companyId, contactId, t.id)
    updPart.run(companyId, t.id, t.indiv_biz_id)
    moved++
  }
  db.exec('COMMIT')

  console.log(`Re-attributed ${moved.toLocaleString('en-US')} permits from individuals -> companies (${newCompanies.toLocaleString('en-US')} new companies created, ${linkedQualifiers.toLocaleString('en-US')} licensed_qualifier links upserted).`)
  db.close()
}

run()
