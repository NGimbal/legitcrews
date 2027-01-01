#!/usr/bin/env node
/**
 * 1. Classifies `businesses.entity_kind` ('company' vs 'individual') across all businesses.
 * 2. Backfills missing `extractions` and `claims` for any license whose source already has an `observation`
 *    (Nassau, Rockland, Westchester Trades, Schenectady OCR, NY DOS Home Inspectors, NY DOL Elevator, etc.)
 *    so 100% of NY licenses have full 4-layer provenance on /businesses/:id/.
 */
import { openDb, sha256, uuid } from './db.mjs'
import { inferEntityKind } from './pipeline.mjs'

function run() {
  const { db } = openDb()
  const now = new Date().toISOString()

  // 1. Classify entity_kind across all businesses
  const contactsByBiz = new Map()
  for (const r of db.prepare(`
    SELECT cbl.business_id, c.full_name
    FROM contact_business_links cbl
    JOIN contacts c ON c.id = cbl.contact_id
  `).all()) {
    if (!contactsByBiz.has(r.business_id)) contactsByBiz.set(r.business_id, r.full_name)
  }

  const allBiz = db.prepare(`SELECT id, legal_name FROM businesses`).all()
  const updKind = db.prepare(`UPDATE businesses SET entity_kind = ? WHERE id = ?`)
  let companyCount = 0, individualCount = 0

  db.exec('BEGIN')
  for (const b of allBiz) {
    const kind = inferEntityKind(b.legal_name, contactsByBiz.get(b.id) || null)
    updKind.run(kind, b.id)
    if (kind === 'individual') individualCount++
    else companyCount++
  }
  db.exec('COMMIT')
  console.log(`Classified entity_kind: ${companyCount.toLocaleString('en-US')} companies, ${individualCount.toLocaleString('en-US')} individual licensees.`)

  // 2. Backfill missing extractions + claims for licenses that don't yet have a license_status claim
  const latestObsBySource = new Map()
  for (const o of db.prepare(`SELECT source_id, id, observed_at FROM observations ORDER BY observed_at DESC`).all()) {
    if (!latestObsBySource.has(o.source_id)) latestObsBySource.set(o.source_id, o)
  }

  const missingLics = db.prepare(`
    SELECT l.id, l.business_id, l.source_id, l.license_number, l.license_type, l.status, l.expires_on, l.last_verified_at
    FROM licenses l
    WHERE NOT EXISTS (
      SELECT 1 FROM claims c WHERE c.subject_type = 'license' AND c.subject_id = l.id AND c.predicate = 'license_status'
    )
  `).all()

  console.log(`Found ${missingLics.length.toLocaleString('en-US')} licenses missing extraction/claim provenance; backfilling...`)
  if (!missingLics.length) return

  const insExt = db.prepare(`
    INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at)
    VALUES (?, ?, 'license_record', 'provenance-backfill-v1', '1.0.0', ?, ?, ?, 1.0, ?)
  `)
  const insClaim = db.prepare(`
    INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status)
    VALUES (?, ?, ?, 'license', ?, ?, ?, 100, 1.0, ?, 'active')
  `)

  let backfilled = 0, claimsAdded = 0, skippedNoObs = 0
  db.exec('BEGIN')
  try {
    for (const l of missingLics) {
      const obs = latestObsBySource.get(l.source_id)
      if (!obs) { skippedNoObs++; continue }
      const payload = JSON.stringify({ lic: l.license_number, type: l.license_type, status: l.status || 'Active' })
      const extId = uuid()
      const ts = l.last_verified_at || obs.observed_at || now
      insExt.run(extId, obs.id, JSON.stringify({ license_number: l.license_number }), sha256(payload), payload, ts)
      insClaim.run(uuid(), extId, obs.id, l.id, 'license_status', l.status || 'Active', ts)
      claimsAdded++
      if (l.expires_on) {
        insClaim.run(uuid(), extId, obs.id, l.id, 'expires_on', l.expires_on, ts)
        claimsAdded++
      }
      backfilled++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  console.log(`Backfilled provenance for ${backfilled.toLocaleString('en-US')} licenses (${claimsAdded.toLocaleString('en-US')} claims added; ${skippedNoObs} skipped without observation).`)
}

run()
