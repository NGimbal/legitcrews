#!/usr/bin/env node
/**
 * Deepen NY Permits (NYC DOB NOW Full 2026):
 * 1. NYC DOB NOW Electrical Permits 2026 (dm9a-ab7w, ~51,812 rows)
 * 2. NYC DOB NOW Elevator Permits 2026 (kfp4-dz4h, ~4,882 rows)
 * 3. NYC DOB NOW Build Approved Permits Full 2026 (rbx6-tga4, ~176,872 rows, completing the 12-month window)
 *
 * Uses fast Socrata pagination (pageSize=5000) and populates ALL Plan 07-12 evidence fields directly.
 */
import { cleanDate, openDb, syncStateSources } from './db.mjs'
import { ingestNormalizedPermits } from './pipeline.mjs'

const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'
const NYC_JOB_RE = /^([MBQXRS]\d{8})/i

async function fetchSocrataAll(baseUrl, { select, where, order = ':id', pageSize = 5000, maxRows = 250000 }) {
  const out = []
  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const params = new URLSearchParams({
      $limit: String(Math.min(pageSize, maxRows - offset)),
      $offset: String(offset),
      $order: order,
    })
    if (select) params.set('$select', select)
    if (where) params.set('$where', where)
    let data
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const res = await fetch(`${baseUrl}?${params.toString()}`, { headers: { 'User-Agent': UA } })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        data = await res.json()
        break
      } catch (err) {
        if (attempt === 3) throw err
        await new Promise(r => setTimeout(r, 1500 * (attempt + 1)))
      }
    }
    if (!Array.isArray(data) || !data.length) break
    out.push(...data)
    if (offset % 25000 === 0 && offset > 0) console.log(`  fetched ${out.length.toLocaleString('en-US')} rows...`)
    if (data.length < pageSize) break
  }
  return out
}

function mapBuildingUse(raw) {
  const s = String(raw || '').toLowerCase()
  if (!s) return null
  if (/1[\s-]*family|one[\s-]*family|single[\s-]*family|r-3/.test(s)) return 'single_family'
  if (/2[\s-]*family|3[\s-]*family|multi|apartment|r-2|r-1|hotel|residential/.test(s)) return 'multi_family'
  if (/mixed/.test(s)) return 'mixed_use'
  if (/factory|industrial|warehouse|storage|f-1|f-2|s-1|s-2/.test(s)) return 'industrial'
  if (/business|mercantile|office|commercial|retail|assembly|b\b|m\b|a-/.test(s)) return 'commercial'
  return null
}

function mapBuildTrade(workType) {
  const s = String(workType || '').toLowerCase()
  if (/plumb/.test(s)) return 'plumbing'
  if (/electr|solar/.test(s)) return 'electrical'
  if (/mechan|boiler|hvac|fuel/.test(s)) return 'hvac'
  if (/demolit/.test(s)) return 'demolition'
  if (/sprinkler|standpipe|fire/.test(s)) return 'fire-protection'
  return 'general'
}

function mapBuildEvent(filingReason, permitStatus) {
  const fr = String(filingReason || '').toLowerCase()
  const st = String(permitStatus || '').toLowerCase()
  if (/cancel|void|revok|suspend|withdraw/.test(st)) return 'canceled'
  if (/not yet issued/.test(st)) return 'unissued'
  if (/renewal/.test(fr)) return 'renewal'
  if (/amend|re-issue|reissue/.test(fr)) return 'amendment'
  if (/signed-off|sign-off|completed/.test(st)) return 'completed'
  return 'issued'
}

async function main() {
  const { db } = openDb()
  syncStateSources(db, 'ny')
  db.prepare(`UPDATE sources SET register_origin_id='nyc-dob-now' WHERE id IN ('ny-new-york-city-building-permits','ny-nyc-dob-electrical-permits','ny-nyc-dob-elevator-permits')`).run()

  // 1. NYC DOB NOW Electrical Permits 2026
  console.log('\n=== 1/3: NYC DOB NOW Electrical Permits 2026 (dm9a-ab7w) ===')
  const elecRows = await fetchSocrataAll('https://data.cityofnewyork.us/resource/dm9a-ab7w.json', {
    select: 'job_filing_number,job_number,filing_type,filing_status,house_number,street_name,borough,zip_code,bin,gis_bbl,building_use_type,applicant_first_name,applicant_last_name,license_type,license_number,firm_name,job_description,permit_issued_date,gis_latitude,gis_longitude',
    where: "permit_issued_date >= '2026-01-01T00:00:00'",
    maxRows: 100000,
  })
  console.log(`  Fetched ${elecRows.length.toLocaleString('en-US')} NYC 2026 electrical permits`)
  const elecMapped = elecRows.map((r, i) => {
    const pnum = (r.job_filing_number || '').trim()
    if (!pnum) return null
    const jm = (r.job_number || pnum).match(NYC_JOB_RE)
    const parentJob = jm ? jm[1].toUpperCase() : null
    const rawAddr = [r.house_number, r.street_name, r.borough].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || null
    const bin = r.bin ? String(r.bin).trim() : null
    const bbl = r.gis_bbl ? String(r.gis_bbl).trim() : null
    const lat = Number(r.gis_latitude), lng = Number(r.gis_longitude)
    const contactName = [r.applicant_first_name, r.applicant_last_name].filter(Boolean).join(' ').trim() || null
    const contractorName = (r.firm_name || contactName || '').trim() || null
    const issued = cleanDate(r.permit_issued_date)
    return {
      permitNumber: pnum,
      fullFilingNumber: pnum,
      parentJobNumber: parentJob,
      parentRefOrigin: parentJob ? 'official_job_id' : null,
      licenseNumber: r.license_number ? String(r.license_number).trim() : null,
      contractorName,
      contactName,
      isOwnerBuilder: !contractorName,
      permitType: `Electrical - ${r.filing_type || 'Permit'}`,
      workDescription: r.job_description ? String(r.job_description).slice(0, 800) : null,
      siteAddress: rawAddr,
      rawAddress: rawAddr,
      city: r.borough || 'New York',
      zip: r.zip_code ? String(r.zip_code).slice(0, 5) : null,
      status: r.filing_status || 'issued',
      issuedOn: issued,
      originalIssuedOn: issued,
      eventType: /cancel|void|withdraw/i.test(r.filing_status || '') ? 'canceled' : /renewal/i.test(r.filing_type || '') ? 'renewal' : 'issued',
      contractorRole: r.license_type || 'Electrician',
      tradeSlug: 'electrical',
      parcelId: bbl,
      buildingId: bin,
      siteKey: bin ? `nyc-bin:${bin}` : (bbl ? `nyc-bbl:${bbl}` : null),
      geoConfidence: bin ? 'bin' : (bbl ? 'parcel' : (rawAddr ? 'address' : 'unknown')),
      siteLat: Number.isFinite(lat) && lat > 40 && lat < 41.5 ? lat : null,
      siteLng: Number.isFinite(lng) && lng > -74.5 && lng < -73.5 ? lng : null,
      propertyType: mapBuildingUse(r.building_use_type),
      locator: { row: i, id: pnum },
    }
  }).filter(Boolean)

  const elecOut = ingestNormalizedPermits(db, {
    sourceId: 'ny-nyc-dob-electrical-permits',
    jurisdictionPath: 'ny/new-york-city',
    url: 'https://data.cityofnewyork.us/resource/dm9a-ab7w.json',
    extractorName: 'nyc-dob-electrical-v1',
    sourceTotalRows: elecRows.length,
    isCompleteWindow: 1,
    records: elecMapped,
  })
  console.log('  NYC Electrical 2026 Result:', elecOut)

  // 2. NYC DOB NOW Elevator Permits 2026
  console.log('\n=== 2/3: NYC DOB NOW Elevator Permits 2026 (kfp4-dz4h) ===')
  const elevRows = await fetchSocrataAll('https://data.cityofnewyork.us/resource/kfp4-dz4h.json', {
    select: 'job_filing_number,job_number,filing_type,elevatordevicetype,filing_status,bin,bbl,house_number,street_name,zip,borough,building_type,permit_entire_date,applicant_firstname,applicant_lastname,applicant_businessname,applicant_license_number,descriptionofwork,estimated_cost,latitude,longitude',
    where: "permit_entire_date >= '2026-01-01T00:00:00'",
    maxRows: 30000,
  })
  console.log(`  Fetched ${elevRows.length.toLocaleString('en-US')} NYC 2026 elevator permits`)
  const elevMapped = elevRows.map((r, i) => {
    const pnum = (r.job_filing_number || '').trim()
    if (!pnum) return null
    const jm = (r.job_number || pnum).match(NYC_JOB_RE)
    const parentJob = jm ? jm[1].toUpperCase() : null
    const rawAddr = [r.house_number, r.street_name, r.borough].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || null
    const bin = r.bin ? String(r.bin).trim() : null
    const bbl = r.bbl ? String(r.bbl).trim() : null
    const lat = Number(r.latitude), lng = Number(r.longitude)
    const contactName = [r.applicant_firstname, r.applicant_lastname].filter(Boolean).join(' ').trim() || null
    const contractorName = (r.applicant_businessname || contactName || '').trim() || null
    const issued = cleanDate(r.permit_entire_date)
    const val = Number(r.estimated_cost)
    return {
      permitNumber: pnum,
      fullFilingNumber: pnum,
      parentJobNumber: parentJob,
      parentRefOrigin: parentJob ? 'official_job_id' : null,
      licenseNumber: r.applicant_license_number ? String(r.applicant_license_number).trim() : null,
      contractorName,
      contactName,
      isOwnerBuilder: !contractorName,
      permitType: `Elevator - ${r.elevatordevicetype || r.filing_type || 'Permit'}`,
      workDescription: r.descriptionofwork ? String(r.descriptionofwork).slice(0, 800) : null,
      siteAddress: rawAddr,
      rawAddress: rawAddr,
      city: r.borough || 'New York',
      zip: r.zip ? String(r.zip).slice(0, 5) : null,
      valuationUsd: Number.isFinite(val) && val > 0 ? val : null,
      status: r.filing_status || 'issued',
      issuedOn: issued,
      originalIssuedOn: issued,
      eventType: /cancel|void|withdraw/i.test(r.filing_status || '') ? 'canceled' : 'issued',
      contractorRole: 'Elevator Agency',
      tradeSlug: 'elevator',
      parcelId: bbl,
      buildingId: bin,
      siteKey: bin ? `nyc-bin:${bin}` : (bbl ? `nyc-bbl:${bbl}` : null),
      geoConfidence: bin ? 'bin' : (bbl ? 'parcel' : (rawAddr ? 'address' : 'unknown')),
      siteLat: Number.isFinite(lat) && lat > 40 && lat < 41.5 ? lat : null,
      siteLng: Number.isFinite(lng) && lng > -74.5 && lng < -73.5 ? lng : null,
      propertyType: mapBuildingUse(r.building_type),
      locator: { row: i, id: pnum },
    }
  }).filter(Boolean)

  const elevOut = ingestNormalizedPermits(db, {
    sourceId: 'ny-nyc-dob-elevator-permits',
    jurisdictionPath: 'ny/new-york-city',
    url: 'https://data.cityofnewyork.us/resource/kfp4-dz4h.json',
    extractorName: 'nyc-dob-elevator-v1',
    sourceTotalRows: elevRows.length,
    isCompleteWindow: 1,
    records: elevMapped,
  })
  console.log('  NYC Elevator 2026 Result:', elevOut)

  // 3. NYC DOB NOW Build Approved Permits Full 2026 (completing Jan 1 - Nov 16, 2026 gap)
  console.log('\n=== 3/3: NYC DOB NOW Build Approved Permits Full 2026 (rbx6-tga4) ===')
  const buildRows = await fetchSocrataAll('https://data.cityofnewyork.us/resource/rbx6-tga4.json', {
    select: 'job_filing_number,work_permit,tracking_number,filing_reason,house_no,street_name,borough,zip_code,bin,bbl,work_type,permittee_s_license_type,applicant_license,applicant_first_name,applicant_last_name,applicant_business_name,issued_date,approved_date,expired_date,job_description,estimated_job_costs,permit_status,latitude,longitude',
    where: "issued_date >= '2026-01-01T00:00:00' AND issued_date < '2026-11-17T00:00:00'",
    maxRows: 200000,
  })
  console.log(`  Fetched ${buildRows.length.toLocaleString('en-US')} NYC Jan–Nov 2026 Build permits`)
  const buildMapped = buildRows.map((r, i) => {
    const pnum = (r.work_permit && !/not yet issued/i.test(r.work_permit)) ? String(r.work_permit).trim() : (r.tracking_number ? String(r.tracking_number).trim() : null)
    if (!pnum) return null
    const jfn = (r.job_filing_number || '').trim()
    const jm = jfn.match(NYC_JOB_RE)
    const parentJob = jm ? jm[1].toUpperCase() : null
    const rawAddr = [r.house_no, r.street_name, r.borough].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || null
    const bin = r.bin ? String(r.bin).trim() : null
    const bbl = r.bbl ? String(r.bbl).trim() : null
    const lat = Number(r.latitude), lng = Number(r.longitude)
    const contactName = [r.applicant_first_name, r.applicant_last_name].filter(Boolean).join(' ').trim() || null
    const contractorName = (r.applicant_business_name || contactName || '').trim() || null
    const role = r.permittee_s_license_type ? String(r.permittee_s_license_type).trim() : null
    const isOwner = role === 'OB' || !contractorName
    const eventType = mapBuildEvent(r.filing_reason, r.permit_status)
    const issued = cleanDate(r.issued_date || r.approved_date)
    const val = Number(r.estimated_job_costs)
    return {
      permitNumber: pnum,
      fullFilingNumber: jm ? jfn : null,
      parentJobNumber: parentJob,
      parentRefOrigin: parentJob ? 'official_job_id' : null,
      licenseNumber: r.applicant_license ? String(r.applicant_license).trim() : null,
      contractorName,
      contactName,
      isOwnerBuilder: isOwner,
      permitType: r.work_type || 'General Construction',
      workDescription: r.job_description ? String(r.job_description).slice(0, 800) : null,
      siteAddress: rawAddr,
      rawAddress: rawAddr,
      city: r.borough || 'New York',
      zip: r.zip_code ? String(r.zip_code).slice(0, 5) : null,
      valuationUsd: Number.isFinite(val) && val > 0 ? val : null,
      status: r.permit_status || 'issued',
      issuedOn: issued,
      originalIssuedOn: eventType === 'renewal' ? null : issued,
      expiresOn: cleanDate(r.expired_date),
      eventType,
      contractorRole: role,
      tradeSlug: mapBuildTrade(r.work_type),
      parcelId: bbl,
      buildingId: bin,
      siteKey: bin ? `nyc-bin:${bin}` : (bbl ? `nyc-bbl:${bbl}` : null),
      geoConfidence: bin ? 'bin' : (bbl ? 'parcel' : (rawAddr ? 'address' : 'unknown')),
      siteLat: Number.isFinite(lat) && lat > 40 && lat < 41.5 ? lat : null,
      siteLng: Number.isFinite(lng) && lng > -74.5 && lng < -73.5 ? lng : null,
      locator: { row: i, id: pnum },
    }
  }).filter(Boolean)

  const buildOut = ingestNormalizedPermits(db, {
    sourceId: 'ny-new-york-city-building-permits',
    jurisdictionPath: 'ny/new-york-city',
    url: 'https://data.cityofnewyork.us/resource/rbx6-tga4.json',
    extractorName: 'nyc-dob-build-2026-v1',
    sourceTotalRows: buildRows.length + 16488,
    isCompleteWindow: 1,
    knownGaps: 'Complete 2026 NYC DOB NOW Build approved permits (Jan 1 – Dec 29, 2026).',
    records: buildMapped,
  })
  console.log('  NYC Build 2026 Backfill Result:', buildOut)

  // Update source_coverage date_min/date_max across the full NYC build table
  const fullBuild = db.prepare(`SELECT COUNT(*) c, MIN(issued_on) dmin, MAX(issued_on) dmax FROM permits WHERE source_id='ny-new-york-city-building-permits'`).get()
  db.prepare(`UPDATE source_coverage SET source_total_rows=?, ingested_rows=?, date_min=?, date_max=?, is_complete_window=1 WHERE source_id='ny-new-york-city-building-permits'`).run(fullBuild.c, fullBuild.c, fullBuild.dmin, fullBuild.dmax)
  console.log('  NYC Build total 2026 coverage:', fullBuild)
  db.close()
}

main().catch(err => { console.error(err); process.exit(1) })
