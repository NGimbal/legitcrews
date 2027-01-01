#!/usr/bin/env node
/**
 * Plan 12 Pilot Step 1 & 2 Backfill:
 * 1. Recovers NYC DOB job numbers, filing types, BIN/BBL, units, lat/lng, and trade/role from stored extractions.
 * 2. Recovers Buffalo SBL parcels, NY ORPTS property classifications, lat/lng, and trade from stored extractions.
 * 3. Explicitly tags DC description-derived parent references (`parent_ref_origin = 'description_regex'`).
 * 4. Materializes `properties`, official `projects` (NYC DOB job numbers), `project_permits`,
 *    DC description-reference candidates, `project_participants`, and `source_coverage` for NYC & Buffalo.
 *
 * Idempotent: safe to re-run without duplicating projects, properties, or confirmed memberships.
 */
import { cleanDate, openDb, uuid } from './db.mjs'
import { normalizeSiteKey, recordSourceCoverage } from './pipeline.mjs'

const NYC_JOB_RE = /^([MBQXRS]\d{8})(?:-([A-Z0-9]+))?/i

function mapNycTrade(workType) {
  const s = String(workType || '').toLowerCase()
  if (/plumb/.test(s)) return 'plumbing'
  if (/electr|solar/.test(s)) return 'electrical'
  if (/mechan|boiler|hvac|fuel/.test(s)) return 'hvac'
  if (/demolit/.test(s)) return 'demolition'
  if (/sprinkler|standpipe|fire/.test(s)) return 'fire-protection'
  if (/sign|scaffold|shed|fence|curb|earthwork|foundation|structural|general|alteration|new building|antenna|support/.test(s)) return 'general'
  return 'general'
}

function mapNycEventType(filingReason, permitStatus) {
  const fr = String(filingReason || '').toLowerCase()
  const st = String(permitStatus || '').toLowerCase()
  if (/cancel|void|revok|suspend|withdraw/.test(st)) return 'canceled'
  if (/not yet issued/.test(st)) return 'unissued'
  if (/renewal/.test(fr)) return 'renewal'
  if (/amend|re-issue|reissue/.test(fr)) return 'amendment'
  if (/signed-off|sign-off|completed/.test(st)) return 'completed'
  return 'issued'
}

function mapBuffaloPropertyType(code) {
  const n = Number(code)
  if (!Number.isFinite(n)) return null
  if (n === 210 || n === 215 || n === 240 || n === 250 || n === 260 || n === 270) return 'single_family'
  if (n === 220 || n === 230 || n === 280 || n === 281 || n === 283 || n === 411) return 'multi_family'
  if (n >= 481 && n <= 486) return 'mixed_use'
  if (n >= 400 && n <= 499) return 'commercial'
  if (n >= 700 && n <= 799) return 'industrial'
  if (n >= 600 && n <= 699) return 'institutional'
  return null
}

function mapBuffaloTrade(aptype, desc) {
  const t = String(aptype || '').toUpperCase()
  const d = String(desc || '').toLowerCase()
  if (t === 'PL' || /plumb/.test(d)) return 'plumbing'
  if (t === 'EL' || /electr|solar/.test(d)) return 'electrical'
  if (t === 'HT' || t === 'MC' || /heat|hvac|furnace|boiler|a\/c|air cond/.test(d)) return 'hvac'
  if (t === 'DM' || /demolit/.test(d)) return 'demolition'
  if (t === 'RF' || /\broof/.test(d)) return 'roofing'
  return 'general'
}

function run() {
  const { db } = openDb()
  const now = new Date().toISOString()

  // =========================================================================
  // 1. Backfill NYC Permits from stored extractions
  // =========================================================================
  console.log('=== 1/4: Backfilling NYC permit evidence from extractions ===')
  const nycExts = db.prepare(`
    SELECT e.id, e.observation_id, e.payload_json, e.source_locator_json
    FROM extractions e
    JOIN observations o ON o.id = e.observation_id
    WHERE o.source_id = 'ny-new-york-city-building-permits' AND e.record_type = 'permit_record'
  `).all()

  const updNyc = db.prepare(`
    UPDATE permits SET
      parent_job_number = ?,
      parent_ref_origin = ?,
      full_filing_number = ?,
      event_type = ?,
      original_issued_on = ?,
      contractor_role = ?,
      trade_slug = ?,
      match_method = CASE
        WHEN is_owner_builder = 1 THEN 'owner_builder'
        WHEN license_id IS NOT NULL THEN 'exact_license'
        WHEN business_id IS NOT NULL THEN 'name_match'
        ELSE 'unmatched'
      END,
      building_id = ?,
      parcel_id = ?,
      unit_number = ?,
      raw_address = ?,
      site_key = ?,
      geo_confidence = ?,
      site_lat = ?,
      site_lng = ?,
      source_locator_json = ?,
      observation_id = ?
    WHERE jurisdiction_path = 'ny/new-york-city' AND source_id = 'ny-new-york-city-building-permits' AND permit_number = ?
  `)

  let nycUpdated = 0, nycOfficialJobs = 0, nycRenewals = 0
  db.exec('BEGIN')
  for (const e of nycExts) {
    let p
    try { p = JSON.parse(e.payload_json) } catch { continue }
    const permitNum = (p.work_permit && !/not yet issued/i.test(p.work_permit)) ? String(p.work_permit).trim() : (p.tracking_number ? String(p.tracking_number).trim() : null)
    if (!permitNum) continue

    const jfn = p.job_filing_number ? String(p.job_filing_number).trim() : ''
    const jm = jfn.match(NYC_JOB_RE)
    const parentJob = jm ? jm[1].toUpperCase() : null
    const parentOrigin = parentJob ? 'official_job_id' : null
    const fullFiling = jm ? jfn : null
    if (parentJob) nycOfficialJobs++

    const eventType = mapNycEventType(p.filing_reason, p.permit_status)
    if (eventType === 'renewal') nycRenewals++
    const issuedOn = cleanDate(p.issued_date || p.approved_date)
    const origIssued = eventType === 'renewal' ? null : issuedOn

    const bin = p.bin ? String(p.bin).trim() : null
    const bbl = p.bbl ? String(p.bbl).trim() : null
    const unit = p.apt_condo_no_s ? String(p.apt_condo_no_s).trim() : null
    const rawAddr = [p.house_no, p.street_name, p.borough].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || null
    const siteKey = bin ? `nyc-bin:${bin}` : (bbl ? `nyc-bbl:${bbl}` : normalizeSiteKey(rawAddr, p.borough, p.zip_code))
    const geoConf = bin ? 'bin' : (bbl ? 'parcel' : (rawAddr ? 'address' : 'unknown'))
    const lat = Number(p.latitude)
    const lng = Number(p.longitude)
    const trade = mapNycTrade(p.work_type)
    const role = p.permittee_s_license_type ? String(p.permittee_s_license_type).trim() : null

    const info = updNyc.run(
      parentJob, parentOrigin, fullFiling, eventType, origIssued, role, trade,
      bin, bbl, unit, rawAddr, siteKey, geoConf,
      Number.isFinite(lat) && lat > 40 && lat < 41.5 ? lat : null,
      Number.isFinite(lng) && lng > -74.5 && lng < -73.5 ? lng : null,
      e.source_locator_json || null, e.observation_id, permitNum
    )
    if (info.changes > 0) nycUpdated++
  }
  db.exec('COMMIT')
  console.log(`  NYC permits backfilled: ${nycUpdated} (official job IDs: ${nycOfficialJobs}, renewals flagged: ${nycRenewals})`)

  const nycCov = db.prepare(`
    SELECT COUNT(*) total, MIN(issued_on) dmin, MAX(issued_on) dmax,
      SUM(CASE WHEN is_owner_builder = 0 AND business_id IS NOT NULL THEN 1 ELSE 0 END) matched,
      SUM(CASE WHEN is_owner_builder = 0 THEN 1 ELSE 0 END) non_owner
    FROM permits WHERE source_id = 'ny-new-york-city-building-permits'
  `).get()
  recordSourceCoverage(db, {
    sourceId: 'ny-new-york-city-building-permits',
    jurisdictionPath: 'ny/new-york-city',
    records: 'permits',
    sourceTotalRows: nycCov.total,
    ingestedRows: nycCov.total,
    dateMin: nycCov.dmin,
    dateMax: nycCov.dmax,
    isCompleteWindow: 0,
    licenseMatchRate: nycCov.non_owner > 0 ? Number((nycCov.matched / nycCov.non_owner).toFixed(3)) : null,
    knownGaps: 'Initial 6-week DOB NOW slice (Nov 17 – Dec 29, 2026); backfill full 12-month / 5-year window before publishing Activity or Experience scores.',
  })

  // =========================================================================
  // 2. Backfill Buffalo Permits from stored extractions
  // =========================================================================
  console.log('=== 2/4: Backfilling Buffalo permit evidence from extractions ===')
  const bufExts = db.prepare(`
    SELECT e.id, e.observation_id, e.payload_json, e.source_locator_json
    FROM extractions e
    JOIN observations o ON o.id = e.observation_id
    WHERE o.source_id = 'ny-erie-buffalo-building-permits' AND e.record_type = 'permit_record'
  `).all()

  const updBuf = db.prepare(`
    UPDATE permits SET
      event_type = COALESCE(NULLIF(event_type, ''), 'issued'),
      original_issued_on = COALESCE(original_issued_on, issued_on),
      trade_slug = ?,
      match_method = CASE
        WHEN is_owner_builder = 1 THEN 'owner_builder'
        WHEN license_id IS NOT NULL THEN 'exact_license'
        WHEN business_id IS NOT NULL THEN 'name_match'
        ELSE 'unmatched'
      END,
      parcel_id = ?,
      property_type = ?,
      raw_address = ?,
      site_key = ?,
      geo_confidence = ?,
      site_lat = ?,
      site_lng = ?,
      source_locator_json = ?,
      observation_id = ?
    WHERE jurisdiction_path = 'ny/erie/buffalo' AND source_id = 'ny-erie-buffalo-building-permits' AND permit_number = ?
  `)

  let bufUpdated = 0, bufSbls = 0, bufPropTypes = 0
  db.exec('BEGIN')
  for (const e of bufExts) {
    let p
    try { p = JSON.parse(e.payload_json) } catch { continue }
    const permitNum = p.apno ? String(p.apno).trim() : null
    if (!permitNum) continue

    const sbl = p.sbl ? String(p.sbl).trim() : null
    if (sbl) bufSbls++
    const propType = mapBuffaloPropertyType(p.property_class_code)
    if (propType) bufPropTypes++
    const rawAddr = p.stname ? String(p.stname).trim() : null
    const siteKey = sbl ? `buf-sbl:${sbl}` : normalizeSiteKey(rawAddr, p.city || 'Buffalo', p.zip)
    const geoConf = sbl ? 'parcel' : (rawAddr ? 'address' : 'unknown')
    const lat = Number(p.latitude)
    const lng = Number(p.longitude)
    const trade = mapBuffaloTrade(p.aptype, p.descofwork)

    const info = updBuf.run(
      trade, sbl, propType, rawAddr, siteKey, geoConf,
      Number.isFinite(lat) && lat > 42 && lat < 43.5 ? lat : null,
      Number.isFinite(lng) && lng > -79.5 && lng < -78 ? lng : null,
      e.source_locator_json || null, e.observation_id, permitNum
    )
    if (info.changes > 0) bufUpdated++
  }
  db.exec('COMMIT')
  console.log(`  Buffalo permits backfilled: ${bufUpdated} (SBL parcels: ${bufSbls}, property types: ${bufPropTypes})`)

  const bufCov = db.prepare(`
    SELECT COUNT(*) total, MIN(issued_on) dmin, MAX(issued_on) dmax,
      SUM(CASE WHEN is_owner_builder = 0 AND business_id IS NOT NULL THEN 1 ELSE 0 END) matched,
      SUM(CASE WHEN is_owner_builder = 0 THEN 1 ELSE 0 END) non_owner
    FROM permits WHERE source_id = 'ny-erie-buffalo-building-permits'
  `).get()
  recordSourceCoverage(db, {
    sourceId: 'ny-erie-buffalo-building-permits',
    jurisdictionPath: 'ny/erie/buffalo',
    records: 'permits',
    sourceTotalRows: bufCov.total,
    ingestedRows: bufCov.total,
    dateMin: bufCov.dmin,
    dateMax: bufCov.dmax,
    isCompleteWindow: 1,
    licenseMatchRate: bufCov.non_owner > 0 ? Number((bufCov.matched / bufCov.non_owner).toFixed(3)) : null,
    knownGaps: 'Buffalo Socrata feed has no structured parent job ID; project grouping relies on SBL parcels and verified review.',
  })

  // =========================================================================
  // 3. Backfill DC Permits (tag description-derived parent references explicitly)
  // =========================================================================
  console.log('=== 3/4: Tagging DC description-derived parent references ===')
  const dcTagged = db.prepare(`
    UPDATE permits SET
      parent_ref_origin = CASE WHEN parent_job_number IS NOT NULL THEN 'description_regex' ELSE NULL END,
      original_issued_on = CASE WHEN event_type = 'renewal' THEN NULL ELSE COALESCE(original_issued_on, issued_on) END,
      raw_address = COALESCE(raw_address, site_address)
    WHERE source_id = 'dc-building-permits-2026'
  `).run()
  const dcDescRefs = db.prepare(`SELECT COUNT(*) c FROM permits WHERE source_id = 'dc-building-permits-2026' AND parent_ref_origin = 'description_regex'`).get().c
  console.log(`  DC permits updated: ${dcTagged.changes} (description-derived parent refs explicitly tagged: ${dcDescRefs})`)

  // =========================================================================
  // 4. Materialize Properties, Official Projects (NYC), DC Desc-Ref Candidates, & Participants
  // =========================================================================
  console.log('=== 4/4: Materializing properties, official projects, and participants ===')
  db.exec('BEGIN')

  // 4a. Upsert canonical properties for all permits with a site_key
  const upsertProp = db.prepare(`
    INSERT INTO properties (
      id, jurisdiction_path, parcel_id, building_id, normalized_address, raw_address_aliases_json,
      city, zip, property_type, geo_confidence, site_lat, site_lng, site_key,
      evidence_observation_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(jurisdiction_path, site_key) DO UPDATE SET
      parcel_id = COALESCE(properties.parcel_id, excluded.parcel_id),
      building_id = COALESCE(properties.building_id, excluded.building_id),
      property_type = COALESCE(properties.property_type, excluded.property_type),
      site_lat = COALESCE(properties.site_lat, excluded.site_lat),
      site_lng = COALESCE(properties.site_lng, excluded.site_lng),
      updated_at = excluded.updated_at
  `)
  const findPropId = db.prepare(`SELECT id FROM properties WHERE jurisdiction_path = ? AND site_key = ? LIMIT 1`)

  const propSeeds = db.prepare(`
    SELECT jurisdiction_path, site_key,
      MAX(parcel_id) AS parcel_id, MAX(building_id) AS building_id,
      MAX(site_address) AS site_address, MAX(raw_address) AS raw_address,
      MAX(city) AS city, MAX(zip) AS zip, MAX(property_type) AS property_type,
      MAX(geo_confidence) AS geo_confidence, MAX(site_lat) AS site_lat, MAX(site_lng) AS site_lng,
      MAX(observation_id) AS observation_id
    FROM permits
    WHERE site_key IS NOT NULL
    GROUP BY jurisdiction_path, site_key
  `).all()

  const propIdMap = new Map()
  for (const s of propSeeds) {
    const existing = findPropId.get(s.jurisdiction_path, s.site_key)
    const pid = existing ? existing.id : uuid()
    const aliases = s.raw_address ? JSON.stringify([s.raw_address]) : '[]'
    upsertProp.run(
      pid, s.jurisdiction_path, s.parcel_id, s.building_id, s.site_address, aliases,
      s.city, s.zip, s.property_type, s.geo_confidence || 'unknown', s.site_lat, s.site_lng,
      s.site_key, s.observation_id, now, now
    )
    propIdMap.set(`${s.jurisdiction_path}|${s.site_key}`, pid)
  }

  // 4b. Materialize Official Projects for NYC (`parent_ref_origin = 'official_job_id'`)
  const findOfficialProj = db.prepare(`
    SELECT id FROM projects WHERE jurisdiction_path = ? AND issuing_system = ? AND official_job_number = ? LIMIT 1
  `)
  const insProj = db.prepare(`
    INSERT INTO projects (
      id, jurisdiction_path, primary_property_id, issuing_system, official_job_number,
      scope_summary, first_event_on, last_event_on, status, grouping_method, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const updProjDates = db.prepare(`
    UPDATE projects SET
      first_event_on = CASE WHEN first_event_on IS NULL OR (? IS NOT NULL AND ? < first_event_on) THEN ? ELSE first_event_on END,
      last_event_on = CASE WHEN last_event_on IS NULL OR (? IS NOT NULL AND ? > last_event_on) THEN ? ELSE last_event_on END,
      updated_at = ?
    WHERE id = ?
  `)
  const insProjProp = db.prepare(`INSERT OR IGNORE INTO project_properties (project_id, property_id, is_primary) VALUES (?, ?, ?)`)
  const upsertProjPermit = db.prepare(`
    INSERT INTO project_permits (
      id, project_id, permit_id, full_filing_number, decision, method, evidence_tier,
      rule_version, supporting_extraction_ids_json, reasons_json, reviewed_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'v1', '[]', ?, ?, ?, ?)
    ON CONFLICT(project_id, permit_id) DO UPDATE SET
      full_filing_number = COALESCE(excluded.full_filing_number, project_permits.full_filing_number),
      updated_at = excluded.updated_at
  `)
  const upsertParticipant = db.prepare(`
    INSERT INTO project_participants (
      id, project_id, permit_id, business_id, role, trade_slug, first_issued_on, last_event_on,
      evidence_ids_json, match_method, verification_state, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(project_id, permit_id, business_id) DO UPDATE SET
      role = COALESCE(excluded.role, project_participants.role),
      trade_slug = COALESCE(excluded.trade_slug, project_participants.trade_slug),
      last_event_on = COALESCE(excluded.last_event_on, project_participants.last_event_on),
      updated_at = excluded.updated_at
  `)

  const nycPermits = db.prepare(`
    SELECT id, jurisdiction_path, permit_number, parent_job_number, full_filing_number,
      business_id, is_owner_builder, work_description, issued_on, original_issued_on,
      event_type, contractor_role, trade_slug, match_method, site_key, observation_id
    FROM permits
    WHERE parent_ref_origin = 'official_job_id'
      AND parent_job_number IS NOT NULL
      AND event_type NOT IN ('canceled', 'unissued')
  `).all()

  let projectsCreated = 0, confirmedLinks = 0, participantsAdded = 0
  for (const pm of nycPermits) {
    const issuingSystem = 'nyc-dob-now'
    const propId = pm.site_key ? propIdMap.get(`${pm.jurisdiction_path}|${pm.site_key}`) || null : null
    const existing = findOfficialProj.get(pm.jurisdiction_path, issuingSystem, pm.parent_job_number)
    let projId
    if (existing) {
      projId = existing.id
      updProjDates.run(pm.issued_on, pm.issued_on, pm.issued_on, pm.issued_on, pm.issued_on, pm.issued_on, now, projId)
    } else {
      projId = uuid()
      insProj.run(
        projId, pm.jurisdiction_path, propId, issuingSystem, pm.parent_job_number,
        pm.work_description ? pm.work_description.slice(0, 300) : null,
        pm.issued_on, pm.issued_on, 'active', 'official_job_id', now, now
      )
      projectsCreated++
    }
    if (propId) insProjProp.run(projId, propId, 1)

    upsertProjPermit.run(
      uuid(), projId, pm.id, pm.full_filing_number, 'confirmed', 'official_job_id', 'official',
      JSON.stringify(['validated_dob_job_number']), now, now, now
    )
    confirmedLinks++

    if (pm.business_id && !pm.is_owner_builder) {
      const verState = pm.match_method === 'exact_license' ? 'confirmed' : 'candidate'
      upsertParticipant.run(
        uuid(), projId, pm.id, pm.business_id, pm.contractor_role, pm.trade_slug,
        pm.original_issued_on || pm.issued_on, pm.issued_on,
        JSON.stringify(pm.observation_id ? [pm.observation_id] : []),
        pm.match_method, verState, now, now
      )
      participantsAdded++
    }
  }

  // 4c. Materialize DC description-reference CANDIDATE links (Plan 12 Pilot Step 1)
  const dcByNum = new Map()
  for (const r of db.prepare(`SELECT id, permit_number, parcel_id, site_key, issued_on, work_description FROM permits WHERE source_id = 'dc-building-permits-2026'`).all()) {
    dcByNum.set(r.permit_number.toUpperCase(), r)
  }
  const dcRefPermits = db.prepare(`
    SELECT id, permit_number, parent_job_number, parcel_id, site_key, issued_on, work_description
    FROM permits
    WHERE source_id = 'dc-building-permits-2026' AND parent_ref_origin = 'description_regex' AND parent_job_number IS NOT NULL
  `).all()

  let dcResolved = 0, dcSameParcel = 0
  for (const pm of dcRefPermits) {
    const target = dcByNum.get(pm.parent_job_number.toUpperCase())
    if (!target) continue
    dcResolved++
    const sameParcel = Boolean(pm.parcel_id && target.parcel_id && pm.parcel_id === target.parcel_id)
    if (sameParcel) dcSameParcel++

    const propId = target.site_key ? propIdMap.get(`dc|${target.site_key}`) || null : null
    const existing = findOfficialProj.get('dc', 'dc-dob', target.permit_number)
    let projId
    if (existing) {
      projId = existing.id
    } else {
      projId = uuid()
      insProj.run(
        projId, 'dc', propId, 'dc-dob', target.permit_number,
        target.work_description ? target.work_description.slice(0, 300) : null,
        target.issued_on, pm.issued_on || target.issued_on, 'active', 'description_reference', now, now
      )
      if (propId) insProjProp.run(projId, propId, 1)
      // Anchor target permit as candidate (never auto-confirmed without review)
      upsertProjPermit.run(
        uuid(), projId, target.id, target.permit_number, 'candidate', 'description_reference',
        sameParcel ? 'corroborated' : 'weak',
        JSON.stringify(['referenced_as_parent_in_description']), null, now, now
      )
    }
    upsertProjPermit.run(
      uuid(), projId, pm.id, pm.permit_number, 'candidate', 'description_reference',
      sameParcel ? 'corroborated' : 'weak',
      JSON.stringify(sameParcel ? ['description_quotes_permit_id', 'same_dc_ssl_parcel'] : ['description_quotes_permit_id', 'parcel_mismatch_or_missing']),
      null, now, now
    )
  }

  db.exec('COMMIT')
  console.log(`  Properties materialized: ${propSeeds.length.toLocaleString('en-US')}`)
  console.log(`  NYC official projects: ${projectsCreated.toLocaleString('en-US')} (${confirmedLinks.toLocaleString('en-US')} confirmed permit links, ${participantsAdded.toLocaleString('en-US')} participants)`)
  console.log(`  DC description-ref candidates: ${dcResolved} resolved in 2026 feed (${dcSameParcel} corroborated on same SSL parcel, ${dcRefPermits.length - dcResolved} pointing to prior years)`)
  db.close()
}

run()
