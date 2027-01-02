/**
 * Unified 4-Layer Provenance Ingestion Helper
 * Every license & permit adapter calls `ingestNormalizedRecords()` so ALL data flows through:
 *   observations -> extractions -> claims -> businesses, contacts, contact_business_links, licenses, permits
 *
 * Also classifies `entity_kind` ('company' vs 'individual') automatically and supports R2-ready blob URIs.
 */
import { normalizeLicense, normalizeName, normalizePhone, sha256, storeObservationBlob, uuid } from './db.mjs'

const COMPANY_HINT_RE = /\b(inc\.?|llc\.?|l\.l\.c\.?|corp\.?|corporation|ltd\.?|co\.?|company|lp|llp|pllc|pc|p\.c\.|enterprises?|group|services?|solutions?|contracting|contractors?|construction|mechanical|electrical|electric|plumbing|heating|cooling|hvac|roofing|siding|builders?|building|restoration|remodeling|renovation|improvements?|design|associates?|partners?|bros\.?|brothers|sons|family|systems?|tech|technologies|industries|industrial|commercial|supply|supplies|maintenance|management|properties|realty|development|holdings?|ventures?|works|ironworks|sheet metal|masonry|concrete|paving|asphalt|excavat|landscap|fence|fencing|solar|energy|power|fire|sprinkler|alarm|security|elevator|mold|environmental|abatement|insulation|drywall|painting|flooring|tile|glass|window|door|kitchen|bath|pool|drain|sewer|water|boiler|welding|rigging|scaffold|crane|demolition|trucking|hauling)\b|&/i

const PLACEHOLDER_BIZ_RE = /^(na(\s*na)*|n\s*\/\s*a|null(\s*null)*|none|unknown|tbd|test|same|self|owner|homeowner)$/i
export function isPlaceholderName(name) {
  return !name || PLACEHOLDER_BIZ_RE.test(String(name).trim())
}

export function inferEntityKind(legalName, contactName) {
  const name = String(legalName || '').trim()
  if (!name) return 'company'
  if (COMPANY_HINT_RE.test(name)) return 'company'
  const normBiz = normalizeName(name)
  const normContact = contactName ? normalizeName(contactName) : ''
  if (normContact && normBiz === normContact) return 'individual'
  // Two- or three-word personal name with no business indicator
  const tokens = normBiz.split(/\s+/).filter(Boolean)
  if (contactName && tokens.length >= 2 && tokens.length <= 3 && normContact.includes(tokens[tokens.length - 1])) {
    return 'individual'
  }
  return 'company'
}

function mergeJsonArray(existingJson, items) {
  const s = new Set(JSON.parse(existingJson || '[]'))
  for (const x of items) if (x) s.add(x)
  return JSON.stringify([...s].sort())
}

/**
 * Ingest an array of normalized license records through all 4 provenance layers.
 *
 * Each record: {
 *   businessName, dbaNames?, contactName?, contactRole?, licenseNumber, normalizedLicenseNumber?,
 *   licenseType, trades, status, issuedOn?, expiresOn?, phone?, email?, address?, city?, state?, zip?,
 *   jurisdictionPath?, workersComp?, discipline?, locator?
 * }
 */
export function ingestNormalizedLicenses(db, {
  sourceId,
  jurisdictionPath,
  url,
  contentType = 'application/json',
  rawBuffer,
  extractorName = 'generic-v1',
  extractorVersion = '1.0.0',
  authorityRank = 100,
  records = [],
}) {
  const now = new Date().toISOString()
  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`).run(runId, sourceId, now)

  if (!records.length) {
    db.prepare(`UPDATE ingest_runs SET finished_at=?, status='skipped_unchanged' WHERE id=?`).run(now, runId)
    return { inserted: 0, updated: 0, licenses: 0, extractions: 0, claims: 0 }
  }

  const buf = rawBuffer || Buffer.from(JSON.stringify(records), 'utf8')
  const ext = contentType.includes('csv') ? 'csv' : contentType.includes('html') ? 'html' : 'json'
  const blob = storeObservationBlob(buf, ext)
  const existingObs = db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`).get(sourceId, blob.hash)
  const obsId = existingObs ? existingObs.id : uuid()

  const stmts = {
    insObs: db.prepare(`INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at) VALUES (?, ?, ?, ?, 'license_source', ?, ?, 200, ?, ?, ?, ?, ?)`),
    insExt: db.prepare(`INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at) VALUES (?, ?, 'license_record', ?, ?, ?, ?, ?, 1.0, ?)`),
    insClaim: db.prepare(`INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1.0, ?, 'active')`),
    findBiz: db.prepare(`SELECT id, dba_names_json, trades_json, jurisdictions_json, entity_kind FROM businesses WHERE normalized_name=? AND state=? LIMIT 1`),
    insBiz: db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, dba_names_json, primary_phone, primary_email, hq_address, city, state, zip, trades_json, jurisdictions_json, entity_kind, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
    updBiz: db.prepare(`UPDATE businesses SET dba_names_json=?, primary_phone=COALESCE(primary_phone, ?), primary_email=COALESCE(primary_email, ?), hq_address=COALESCE(hq_address, ?), city=COALESCE(city, ?), zip=COALESCE(zip, ?), trades_json=?, jurisdictions_json=?, entity_kind=CASE WHEN entity_kind='company' THEN 'company' ELSE ? END, updated_at=? WHERE id=?`),
    findContact: db.prepare(`SELECT id FROM contacts WHERE normalized_name=? LIMIT 1`),
    insContact: db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, primary_phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`),
    upsertLink: db.prepare(`INSERT INTO contact_business_links (id, contact_id, business_id, role, active, supporting_claim_id, first_seen_at, last_seen_at) VALUES (?, ?, ?, ?, 1, ?, ?, ?) ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at=excluded.last_seen_at`),
    upsertLic: db.prepare(`
      INSERT INTO licenses (id, business_id, contact_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, issued_on, expires_on, workers_comp_status, discipline_flag, last_verified_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET
        business_id=COALESCE(excluded.business_id, licenses.business_id),
        contact_id=COALESCE(excluded.contact_id, licenses.contact_id),
        license_type=COALESCE(excluded.license_type, licenses.license_type),
        trades_json=excluded.trades_json,
        status=excluded.status,
        expires_on=COALESCE(excluded.expires_on, licenses.expires_on),
        last_verified_at=excluded.last_verified_at
    `),
    findLicId: db.prepare(`SELECT id FROM licenses WHERE jurisdiction_path=? AND source_id=? AND normalized_license_number=? LIMIT 1`),
  }

  let inserted = 0, updated = 0, licenses = 0, extractions = 0, claims = 0

  db.exec('BEGIN')
  try {
    if (!existingObs) {
      stmts.insObs.run(obsId, sourceId, runId, jurisdictionPath, url, url, contentType, blob.hash, blob.byteSize, blob.storageUri, now)
    }

    for (let i = 0; i < records.length; i++) {
      const r = records[i]
      const bizName = (r.businessName || r.legalName || '').trim()
      if (isPlaceholderName(bizName)) continue
      const normName = normalizeName(bizName)
      const normLic = r.normalizedLicenseNumber || normalizeLicense(r.licenseNumber)
      if (!normName || !normLic) continue

      const st = (r.state || jurisdictionPath.split('/')[0] || 'NY').toUpperCase().slice(0, 2)
      const jur = r.jurisdictionPath || jurisdictionPath
      const phone = r.phone ? normalizePhone(r.phone) : null
      const trades = Array.isArray(r.trades) ? r.trades.filter(Boolean) : []
      const rawDbas = Array.isArray(r.dbaNames) ? r.dbaNames : (r.dbaName ? [r.dbaName] : [])
      const dbas = rawDbas.filter(d => d && d.toLowerCase() !== bizName.toLowerCase())
      const entityKind = r.entityKind || inferEntityKind(bizName, r.contactName)

      // Compact extraction payload (keeps D1 lean; full raw snapshot lives in blob storage_uri)
      const compactPayload = JSON.stringify({
        name: bizName,
        lic: r.licenseNumber,
        type: r.licenseType || null,
        status: r.status || 'Active',
        city: r.city || null,
      })
      const extId = uuid()
      stmts.insExt.run(extId, obsId, extractorName, extractorVersion, JSON.stringify(r.locator || { row: i }), sha256(compactPayload), compactPayload, now)
      extractions++

      const addClaim = (subjectType, subjectId, predicate, valueText) => {
        if (!valueText) return null
        const cid = uuid()
        stmts.insClaim.run(cid, extId, obsId, subjectType, subjectId, predicate, String(valueText), authorityRank, now)
        claims++
        return cid
      }

      let biz = stmts.findBiz.get(normName, st)
      let bizId
      if (!biz) {
        bizId = uuid()
        stmts.insBiz.run(
          bizId, bizName, normName, JSON.stringify(dbas),
          phone, r.email || null, r.address || null, r.city || null, st, r.zip || null,
          JSON.stringify([...new Set(trades)].sort()), JSON.stringify([jur]), entityKind, now, now
        )
        inserted++
      } else {
        bizId = biz.id
        stmts.updBiz.run(
          mergeJsonArray(biz.dba_names_json, dbas),
          phone, r.email || null, r.address || null, r.city || null, r.zip || null,
          mergeJsonArray(biz.trades_json, trades),
          mergeJsonArray(biz.jurisdictions_json, [jur]),
          entityKind, now, bizId
        )
        updated++
      }
      addClaim('business', bizId, 'legal_name', bizName)
      if (phone) addClaim('business', bizId, 'phone', phone)

      let contactId = null
      if (r.contactName) {
        const nc = normalizeName(r.contactName)
        if (nc) {
          const ex = stmts.findContact.get(nc)
          contactId = ex ? ex.id : uuid()
          if (!ex) stmts.insContact.run(contactId, r.contactName.trim(), nc, phone, now, now)
          const cClaim = addClaim('contact', contactId, 'full_name', r.contactName.trim())
          stmts.upsertLink.run(uuid(), contactId, bizId, r.contactRole || 'master_tradesperson', cClaim, now, now)
        }
      }

      const licId = uuid()
      stmts.upsertLic.run(
        licId, bizId, contactId, jur, sourceId, String(r.licenseNumber).trim(), normLic,
        r.licenseType || null, JSON.stringify([...new Set(trades)].sort()), r.status || 'Active',
        r.issuedOn || null, r.expiresOn || null, r.workersComp || null, r.discipline || 0, now
      )
      const actualLicId = stmts.findLicId.get(jur, sourceId, normLic)?.id || licId
      addClaim('license', actualLicId, 'license_status', r.status || 'Active')
      if (r.expiresOn) addClaim('license', actualLicId, 'expires_on', r.expiresOn)
      licenses++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    db.prepare(`UPDATE ingest_runs SET finished_at=?, status='failed', error_message=? WHERE id=?`).run(new Date().toISOString(), err.message, runId)
    throw err
  }

  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=?, extractions_count=?, claims_count=? WHERE id=?`)
    .run(new Date().toISOString(), existingObs ? 0 : 1, extractions, claims, runId)
  return { inserted, updated, licenses, extractions, claims, obsId }
}

export function normalizeSiteKey(address, city, zip) {
  const a = String(address || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const z = String(zip || '').replace(/\D/g, '').slice(0, 5)
  const c = String(city || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  if (!a) return null
  return [a, z || c].filter(Boolean).join('|')
}

export function recordSourceCoverage(db, {
  sourceId,
  jurisdictionPath,
  records,
  sourceTotalRows = null,
  ingestedRows = 0,
  dateMin = null,
  dateMax = null,
  isCompleteWindow = 0,
  licenseMatchRate = null,
  knownGaps = null,
}) {
  const now = new Date().toISOString()
  db.prepare(`
    INSERT INTO source_coverage (
      source_id, jurisdiction_path, records, source_total_rows, ingested_rows,
      date_min, date_max, is_complete_window, license_match_rate, known_gaps, last_checked_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(source_id, jurisdiction_path) DO UPDATE SET
      source_total_rows = COALESCE(excluded.source_total_rows, source_coverage.source_total_rows),
      ingested_rows = excluded.ingested_rows,
      date_min = COALESCE(excluded.date_min, source_coverage.date_min),
      date_max = COALESCE(excluded.date_max, source_coverage.date_max),
      is_complete_window = excluded.is_complete_window,
      license_match_rate = COALESCE(excluded.license_match_rate, source_coverage.license_match_rate),
      known_gaps = COALESCE(excluded.known_gaps, source_coverage.known_gaps),
      last_checked_at = excluded.last_checked_at
  `).run(
    sourceId, jurisdictionPath, records, sourceTotalRows, ingestedRows,
    dateMin, dateMax, isCompleteWindow ? 1 : 0, licenseMatchRate, knownGaps, now
  )
}

/**
 * Ingest normalized permit records with Plan 09 event/project/site columns + source_coverage tracking.
 */
export function ingestNormalizedPermits(db, {
  sourceId,
  jurisdictionPath,
  url,
  contentType = 'application/json',
  rawBuffer,
  extractorName = 'generic-permit-v1',
  extractorVersion = '1.0.0',
  sourceTotalRows = null,
  isCompleteWindow = 0,
  knownGaps = null,
  records = [],
}) {
  const now = new Date().toISOString()
  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`).run(runId, sourceId, now)

  if (!records.length) {
    db.prepare(`UPDATE ingest_runs SET finished_at=?, status='skipped_unchanged' WHERE id=?`).run(now, runId)
    return { permits: 0, matchedLicensed: 0, claims: 0 }
  }

  const buf = rawBuffer || Buffer.from(JSON.stringify(records), 'utf8')
  const blob = storeObservationBlob(buf, contentType.includes('csv') ? 'csv' : 'json')
  const existingObs = db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`).get(sourceId, blob.hash)
  const obsId = existingObs ? existingObs.id : uuid()
  const OWNER_RE = /\b(owner|homeowner|self|same as owner)\b/i
  const stateCode = jurisdictionPath.split('/')[0].toUpperCase()

  const stmts = {
    insObs: db.prepare(`INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at) VALUES (?, ?, ?, ?, 'permit_source', ?, ?, 200, ?, ?, ?, ?, ?)`),
    insExt: db.prepare(`INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at) VALUES (?, ?, 'permit_record', ?, ?, ?, ?, ?, 1.0, ?)`),
    insClaim: db.prepare(`INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status) VALUES (?, ?, ?, 'permit', ?, 'permit_status', ?, 75, 1.0, ?, 'active')`),
    findLic: db.prepare(`SELECT l.id, l.business_id, l.contact_id, b.entity_kind FROM licenses l LEFT JOIN businesses b ON b.id = l.business_id WHERE l.normalized_license_number=? AND (l.jurisdiction_path=? OR l.jurisdiction_path=?) LIMIT 1`),
    findBiz: db.prepare(`SELECT id FROM businesses WHERE normalized_name=? AND (state=? OR jurisdictions_json LIKE ?) LIMIT 1`),
    insBiz: db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, city, state, trades_json, jurisdictions_json, entity_kind, created_at, updated_at) VALUES (?, ?, ?, ?, ?, '[]', ?, ?, ?, ?)`),
    findContact: db.prepare(`SELECT id FROM contacts WHERE normalized_name=? LIMIT 1`),
    insContact: db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`),
    upsertLink: db.prepare(`INSERT INTO contact_business_links (id, contact_id, business_id, role, active, first_seen_at, last_seen_at) VALUES (?, ?, ?, 'qualifying_party', 1, ?, ?) ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at=excluded.last_seen_at`),
    upsertPermit: db.prepare(`
      INSERT INTO permits (
        id, jurisdiction_path, source_id, permit_number, business_id, contact_id, license_id,
        is_owner_builder, permit_type, work_description, site_address, city, zip, valuation_usd,
        status, applied_on, issued_on, original_issued_on, expires_on, parent_job_number,
        parent_ref_origin, full_filing_number, event_type, contractor_role, trade_slug,
        match_method, site_key, parcel_id, building_id, unit_number, work_area, raw_address,
        geo_confidence, site_lat, site_lng, property_type, source_locator_json, observation_id, last_seen_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(jurisdiction_path, source_id, permit_number) DO UPDATE SET
        status = COALESCE(excluded.status, permits.status),
        is_owner_builder = excluded.is_owner_builder,
        business_id = COALESCE(excluded.business_id, permits.business_id),
        license_id = COALESCE(excluded.license_id, permits.license_id),
        original_issued_on = COALESCE(permits.original_issued_on, excluded.original_issued_on),
        parent_job_number = COALESCE(excluded.parent_job_number, permits.parent_job_number),
        parent_ref_origin = COALESCE(excluded.parent_ref_origin, permits.parent_ref_origin),
        full_filing_number = COALESCE(excluded.full_filing_number, permits.full_filing_number),
        event_type = COALESCE(excluded.event_type, permits.event_type),
        contractor_role = COALESCE(excluded.contractor_role, permits.contractor_role),
        trade_slug = COALESCE(excluded.trade_slug, permits.trade_slug),
        match_method = COALESCE(excluded.match_method, permits.match_method),
        site_key = COALESCE(excluded.site_key, permits.site_key),
        parcel_id = COALESCE(excluded.parcel_id, permits.parcel_id),
        building_id = COALESCE(excluded.building_id, permits.building_id),
        unit_number = COALESCE(excluded.unit_number, permits.unit_number),
        work_area = COALESCE(excluded.work_area, permits.work_area),
        raw_address = COALESCE(excluded.raw_address, permits.raw_address),
        geo_confidence = COALESCE(excluded.geo_confidence, permits.geo_confidence),
        site_lat = COALESCE(excluded.site_lat, permits.site_lat),
        site_lng = COALESCE(excluded.site_lng, permits.site_lng),
        property_type = COALESCE(excluded.property_type, permits.property_type),
        source_locator_json = COALESCE(excluded.source_locator_json, permits.source_locator_json),
        observation_id = COALESCE(excluded.observation_id, permits.observation_id),
        last_seen_at = excluded.last_seen_at
    `),
  }

  let permits = 0, matchedLicensed = 0, nonOwner = 0, claims = 0
  let dateMin = null, dateMax = null

  db.exec('BEGIN')
  try {
    if (!existingObs) {
      stmts.insObs.run(obsId, sourceId, runId, jurisdictionPath, url, url, contentType, blob.hash, blob.byteSize, blob.storageUri, now)
    }
    for (let i = 0; i < records.length; i++) {
      const r = records[i]
      if (!r.permitNumber) continue
      const isOwner = r.isOwnerBuilder ?? (r.contractorName ? OWNER_RE.test(r.contractorName) : true)
      let bizId = null, contactId = null, licId = null, matchMethod = isOwner ? 'owner_builder' : 'unmatched'

      if (!isOwner) {
        nonOwner++
        if (r.licenseNumber) {
          const nl = normalizeLicense(r.licenseNumber)
          const nlStripped = nl ? nl.replace(/^0+/, '') : ''
          let hit = nl ? stmts.findLic.get(nl, jurisdictionPath, jurisdictionPath.split('/')[0]) : null
          if (!hit && nlStripped && nlStripped !== nl) {
            hit = stmts.findLic.get(nlStripped, jurisdictionPath, jurisdictionPath.split('/')[0])
          }
          if (hit) {
            licId = hit.id
            contactId = hit.contact_id
            const hasDistinctCompany = Boolean(
              hit.entity_kind === 'individual'
              && r.contractorName
              && !isPlaceholderName(r.contractorName)
              && inferEntityKind(r.contractorName, r.contactName) === 'company'
            )
            if (!hasDistinctCompany) {
              bizId = hit.business_id
              matchMethod = 'exact_license'
              matchedLicensed++
            }
          }
        }
        if (!bizId && r.contractorName && !isPlaceholderName(r.contractorName)) {
          const nb = normalizeName(r.contractorName)
          if (nb) {
            const hit = stmts.findBiz.get(nb, stateCode, `%"${jurisdictionPath}"%`)
            if (hit) { bizId = hit.id; matchMethod = licId ? 'qualifier_license' : 'name_match'; matchedLicensed++ }
            else {
              bizId = uuid()
              matchMethod = licId ? 'qualifier_license' : 'new_from_permit'
              stmts.insBiz.run(bizId, r.contractorName.trim(), nb, r.city || null, stateCode, JSON.stringify([jurisdictionPath]), inferEntityKind(r.contractorName, r.contactName), now, now)
              if (licId) matchedLicensed++
            }
            if (licId && bizId) {
              if (!contactId && r.contactName) {
                const nc = normalizeName(r.contactName)
                if (nc) {
                  const exC = stmts.findContact.get(nc)
                  contactId = exC ? exC.id : uuid()
                  if (!exC) stmts.insContact.run(contactId, r.contactName.trim(), nc, now, now)
                }
              }
              if (contactId) stmts.upsertLink.run(uuid(), contactId, bizId, now, now)
            }
          }
        }
      }

      if (r.issuedOn) {
        if (!dateMin || r.issuedOn < dateMin) dateMin = r.issuedOn
        if (!dateMax || r.issuedOn > dateMax) dateMax = r.issuedOn
      }

      const siteKey = r.siteKey || r.buildingId || r.parcelId || normalizeSiteKey(r.siteAddress, r.city, r.zip)
      const geoConfidence = r.geoConfidence || (r.buildingId ? 'building' : r.parcelId ? 'parcel' : r.siteAddress ? 'address' : r.zip ? 'zip' : 'unknown')
      const locatorJson = JSON.stringify(r.locator || { row: i })
      const permitId = uuid()
      const compact = JSON.stringify({ num: r.permitNumber, job: r.parentJobNumber || null, type: r.permitType || null, issued: r.issuedOn || null })
      const extId = uuid()
      stmts.insExt.run(extId, obsId, extractorName, extractorVersion, locatorJson, sha256(compact), compact, now)
      stmts.upsertPermit.run(
        permitId, jurisdictionPath, sourceId, String(r.permitNumber).trim(), bizId, contactId, licId,
        isOwner ? 1 : 0, r.permitType || null, r.workDescription || null, r.siteAddress || null,
        r.city || null, r.zip || null, Number.isFinite(r.valuationUsd) ? r.valuationUsd : null,
        r.status || 'issued', r.appliedOn || null, r.issuedOn || null,
        r.originalIssuedOn || (r.eventType === 'renewal' ? null : r.issuedOn || null),
        r.expiresOn || null, r.parentJobNumber || null, r.parentRefOrigin || null,
        r.fullFilingNumber || null, r.eventType || 'issued',
        r.contractorRole || null, r.tradeSlug || null, r.matchMethod || matchMethod,
        siteKey, r.parcelId || null, r.buildingId || null, r.unitNumber || null,
        r.workArea || null, r.rawAddress || r.siteAddress || null, geoConfidence,
        Number.isFinite(r.siteLat) ? r.siteLat : null, Number.isFinite(r.siteLng) ? r.siteLng : null,
        r.propertyType || null, locatorJson, obsId, now
      )
      stmts.insClaim.run(uuid(), extId, obsId, permitId, r.status || 'issued', now)
      claims++
      permits++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    db.prepare(`UPDATE ingest_runs SET finished_at=?, status='failed', error_message=? WHERE id=?`).run(new Date().toISOString(), err.message, runId)
    throw err
  }

  const matchRate = nonOwner > 0 ? Number((matchedLicensed / nonOwner).toFixed(3)) : null
  recordSourceCoverage(db, {
    sourceId, jurisdictionPath, records: 'permits', sourceTotalRows,
    ingestedRows: permits, dateMin, dateMax, isCompleteWindow, licenseMatchRate: matchRate, knownGaps,
  })
  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=?, extractions_count=?, claims_count=? WHERE id=?`)
    .run(new Date().toISOString(), existingObs ? 0 : 1, permits, claims, runId)
  return { permits, matchedLicensed, licenseMatchRate: matchRate, dateMin, dateMax }
}
