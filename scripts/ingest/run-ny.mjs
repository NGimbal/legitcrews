#!/usr/bin/env node
/**
 * New York State Tier 1 Full Socrata Ingestion Runner
 * Paginates ALL 9 enabled NY State, NYC, and Buffalo Socrata open-data feeds into:
 *   observations -> extractions -> claims -> businesses, contacts, contact_business_links, licenses, permits
 *
 * Usage:
 *   node scripts/ingest/run-ny.mjs                   # Full license datasets + 5,000 recent permits/source
 *   node scripts/ingest/run-ny.mjs --permit-limit 10000
 */
import { cleanDate, normalizeLicense, normalizeName, normalizePhone, openDb, sha256, storeObservationBlob, syncStateSources, uuid } from './db.mjs'

const getArg = (flag, fallback) => {
  const i = process.argv.indexOf(flag)
  return i !== -1 ? Number(process.argv[i + 1]) : fallback
}
const PAGE_SIZE = 5000
const PERMIT_LIMIT = getArg('--permit-limit', 5000)
const LICENSE_LIMIT = getArg('--license-limit', 50000)
const OWNER_RE = /\b(owner|homeowner|self|same as owner)\b/i

function mapNycDobTrades(licenseType) {
  const t = String(licenseType || '').toUpperCase()
  if (t.includes('ELECTRICAL')) return ['electrical']
  if (t.includes('PLUMB')) return ['plumbing']
  if (t.includes('GENERAL CONTRACTOR')) return ['general']
  if (t.includes('FIRE SUPPRESSION')) return ['fire-protection']
  if (t.includes('OIL BURNER')) return ['hvac']
  if (t.includes('ELEVATOR')) return ['elevator']
  return ['construction-trades']
}

const SOCRATA_ADAPTERS = {
  'ny-statewide-public-work-registry': {
    maxRows: LICENSE_LIMIT,
    apiUrl: (limit, offset) => `https://data.ny.gov/resource/i4jv-zkey.json?$limit=${limit}&$offset=${offset}&$order=:id`,
    mapLicense: r => ({
      businessName: r.business_name,
      licenseNumber: r.certificate_number,
      licenseType: r.business_type || 'Public Work Contractor',
      trades: ['public-work'],
      status: r.status,
      issuedOn: cleanDate(r.issued_date),
      expiresOn: cleanDate(r.expiration_date),
      phone: normalizePhone(r.phone),
      address: r.address,
      city: r.city,
      state: r.state || 'NY',
      zip: r.zip_code,
      workersComp: r.business_has_workers_compensation_insurance === 'Yes' ? 'insured' : (r.business_is_exempt_from_workers_compensation_insurance_ === 'Yes' ? 'exempt' : null),
      discipline: r.business_has_been_debarred === 'Yes' ? 1 : 0,
    }),
  },
  'ny-statewide-mold-contractors': {
    maxRows: LICENSE_LIMIT,
    apiUrl: (limit, offset) => `https://data.ny.gov/resource/ikqx-ispy.json?$limit=${limit}&$offset=${offset}&$order=:id`,
    mapLicense: r => ({
      businessName: r.business_name,
      licenseNumber: r.license_number,
      licenseType: r.license_type || 'Mold Contractor License',
      trades: ['mold'],
      status: r.license_status,
      issuedOn: cleanDate(r.issued_date),
      expiresOn: cleanDate(r.expiration_date),
      phone: normalizePhone(r.phone),
      address: [r.address, r.address_2].filter(Boolean).join(', '),
      city: r.city,
      state: r.state || 'NY',
      zip: r.zip_code,
    }),
  },
  'ny-new-york-city-construction-trade-licenses': {
    maxRows: LICENSE_LIMIT,
    apiUrl: (limit, offset) => `https://data.cityofnewyork.us/resource/t8hj-ruu2.json?$limit=${limit}&$offset=${offset}&license_status=ACTIVE&$order=:id`,
    mapLicense: r => {
      const person = [r.first_name, r.last_name].filter(Boolean).join(' ').trim()
      return {
        businessName: person || `NYC Licensee #${r.license_number}`,
        contactName: person || null,
        contactRole: 'master_tradesperson',
        licenseNumber: r.license_number || r.license_sl_no,
        licenseType: r.license_type,
        trades: mapNycDobTrades(r.license_type),
        status: r.license_status,
        state: 'NY',
        city: 'New York',
      }
    },
  },
  'ny-new-york-city-consumer-licenses': {
    maxRows: LICENSE_LIMIT,
    apiUrl: (limit, offset) => `https://data.cityofnewyork.us/resource/w7w3-xahh.json?$limit=${limit}&$offset=${offset}&$where=business_category=%27Home%20Improvement%20Contractor%27%20AND%20license_status%20in(%27Active%27,%27Ready%20for%20Renewal%27)&$order=:id`,
    mapLicense: r => ({
      businessName: r.business_name,
      licenseNumber: r.license_nbr,
      licenseType: r.business_category || 'Home Improvement Contractor',
      trades: ['home-improvement'],
      status: r.license_status,
      issuedOn: cleanDate(r.license_creation_date),
      expiresOn: cleanDate(r.lic_expir_dd),
      phone: normalizePhone(r.contact_phone),
      address: [r.address_building, r.address_street_name].filter(Boolean).join(' '),
      city: r.address_city || r.address_borough || 'New York',
      state: r.address_state || 'NY',
      zip: r.address_zip,
    }),
  },
  'ny-erie-buffalo-contractors': {
    maxRows: LICENSE_LIMIT,
    apiUrl: (limit, offset) => `https://data.buffalony.gov/resource/xu7s-vsr5.json?$limit=${limit}&$offset=${offset}&status=ACTIVE&$order=:id`,
    mapLicense: r => mapBuffaloLicense(r, ['home-improvement', 'general']),
  },
  'ny-erie-buffalo-electricians': {
    maxRows: LICENSE_LIMIT,
    apiUrl: (limit, offset) => `https://data.buffalony.gov/resource/h6v3-63kd.json?$limit=${limit}&$offset=${offset}&status=ACTIVE&$order=:id`,
    mapLicense: r => mapBuffaloLicense(r, ['electrical']),
  },
  'ny-erie-buffalo-plumbers': {
    maxRows: LICENSE_LIMIT,
    apiUrl: (limit, offset) => `https://data.buffalony.gov/resource/avrc-zchj.json?$limit=${limit}&$offset=${offset}&status=ACTIVE&$order=:id`,
    mapLicense: r => mapBuffaloLicense(r, ['plumbing']),
  },
  'ny-new-york-city-building-permits': {
    maxRows: PERMIT_LIMIT,
    apiUrl: (limit, offset) => `https://data.cityofnewyork.us/resource/rbx6-tga4.json?$limit=${limit}&$offset=${offset}&$order=issued_date%20DESC`,
    mapPermit: r => {
      const contact = [r.applicant_first_name, r.applicant_last_name].filter(Boolean).join(' ').trim()
      return {
        permitNumber: r.work_permit || r.job_filing_number,
        permitType: r.work_type || r.filing_reason,
        workDescription: r.job_description,
        siteAddress: [r.house_no, r.street_name].filter(Boolean).join(' '),
        city: r.borough || 'New York',
        zip: r.zip_code,
        valuationUsd: r.estimated_job_costs ? Number(r.estimated_job_costs) : null,
        status: r.permit_status,
        issuedOn: cleanDate(r.issued_date),
        expiresOn: cleanDate(r.expired_date),
        contractorName: r.applicant_business_name || contact,
        contactName: contact || null,
        licenseNumber: r.applicant_license || null,
      }
    },
  },
  'ny-erie-buffalo-building-permits': {
    maxRows: PERMIT_LIMIT,
    apiUrl: (limit, offset) => `https://data.buffalony.gov/resource/9p2d-f3yt.json?$limit=${limit}&$offset=${offset}&$order=issued%20DESC`,
    mapPermit: r => ({
      permitNumber: r.apno,
      permitType: r.aptype,
      workDescription: r.descofwork,
      siteAddress: r.stname,
      city: r.city || 'Buffalo',
      zip: r.zip,
      valuationUsd: r.value ? Number(r.value) : null,
      status: 'issued',
      issuedOn: cleanDate(r.issued),
      expiresOn: cleanDate(r.expdate),
      contractorName: r.applicant,
      contactName: null,
      licenseNumber: r.licno || null,
    }),
  },
}

function mapBuffaloLicense(r, trades) {
  const bname = r.businessname || r.applicant
  return {
    businessName: bname,
    contactName: r.applicant && r.applicant !== bname ? r.applicant : null,
    contactRole: 'qualifying_party',
    licenseNumber: `${r.category || 'LIC'}-${sha256(`${bname}|${r.applicant || ''}|${r.description || ''}`).slice(0, 10).toUpperCase()}`,
    licenseType: r.description || r.category,
    trades,
    status: r.status,
    expiresOn: cleanDate(r.expdate),
    phone: normalizePhone(r.dayphn),
    city: 'Buffalo',
    state: 'NY',
  }
}

function mergeJsonArray(existingJson, items) {
  const set = new Set(JSON.parse(existingJson || '[]'))
  for (const item of items) if (item) set.add(item)
  return JSON.stringify([...set].sort())
}

async function run() {
  const { db, dbPath } = openDb()
  console.log(`Using D1/SQLite database: ${dbPath}`)

  const synced = syncStateSources(db, 'ny')
  const enabled = synced.filter(s => s.enabled && SOCRATA_ADAPTERS[s.id])
  enabled.sort((a, b) => (a.records === 'licenses' ? 0 : 1) - (b.records === 'licenses' ? 0 : 1))
  console.log(`Synced ${synced.length} NY sources; running ${enabled.length} Tier 1 Socrata sources...\n`)

  const stmts = {
    startRun: db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`),
    finishRun: db.prepare(`UPDATE ingest_runs SET finished_at=?, status=?, observations_count=?, extractions_count=?, claims_count=?, error_message=? WHERE id=?`),
    findObs: db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`),
    insObs: db.prepare(`INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
    insExt: db.prepare(`INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
    insClaim: db.prepare(`INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`),
    findBizByNorm: db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name=? AND state=? LIMIT 1`),
    insBiz: db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, primary_phone, hq_address, city, state, zip, trades_json, jurisdictions_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
    updBiz: db.prepare(`UPDATE businesses SET primary_phone=COALESCE(primary_phone, ?), hq_address=COALESCE(hq_address, ?), trades_json=?, jurisdictions_json=?, updated_at=? WHERE id=?`),
    findContact: db.prepare(`SELECT id FROM contacts WHERE normalized_name=? LIMIT 1`),
    insContact: db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, primary_phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`),
    upsertLink: db.prepare(`INSERT INTO contact_business_links (id, contact_id, business_id, role, active, supporting_claim_id, first_seen_at, last_seen_at) VALUES (?, ?, ?, ?, 1, ?, ?, ?) ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at=excluded.last_seen_at`),
    upsertLic: db.prepare(`INSERT INTO licenses (id, business_id, contact_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, issued_on, expires_on, workers_comp_status, discipline_flag, last_verified_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET business_id=COALESCE(excluded.business_id, licenses.business_id), status=excluded.status, expires_on=excluded.expires_on, workers_comp_status=COALESCE(excluded.workers_comp_status, licenses.workers_comp_status), discipline_flag=excluded.discipline_flag, last_verified_at=excluded.last_verified_at`),
    findLicByNum: db.prepare(`SELECT id, business_id, contact_id FROM licenses WHERE normalized_license_number=? AND (jurisdiction_path=? OR jurisdiction_path='ny') LIMIT 1`),
    upsertPermit: db.prepare(`INSERT INTO permits (id, jurisdiction_path, source_id, permit_number, business_id, contact_id, license_id, is_owner_builder, permit_type, work_description, site_address, city, zip, valuation_usd, status, issued_on, expires_on, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(jurisdiction_path, source_id, permit_number) DO UPDATE SET status=excluded.status, business_id=COALESCE(excluded.business_id, permits.business_id), license_id=COALESCE(excluded.license_id, permits.license_id), last_seen_at=excluded.last_seen_at`),
  }

  for (const src of enabled) {
    const adapter = SOCRATA_ADAPTERS[src.id]
    const runId = uuid()
    stmts.startRun.run(runId, src.id, new Date().toISOString())
    let totalObs = 0, totalExt = 0, totalClaims = 0

    try {
      for (let offset = 0; offset < adapter.maxRows; offset += PAGE_SIZE) {
        const pageLimit = Math.min(PAGE_SIZE, adapter.maxRows - offset)
        const fetchUrl = adapter.apiUrl(pageLimit, offset)
        const res = await fetch(fetchUrl, { headers: { 'User-Agent': 'LegitCrewsIngest/1.0 (hello@legitcrews.com)' } })
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${fetchUrl}`)
        const rawText = await res.text()
        const rows = JSON.parse(rawText)
        if (!Array.isArray(rows) || rows.length === 0) break

        const blob = storeObservationBlob(Buffer.from(rawText, 'utf8'), 'json')
        const existingObs = stmts.findObs.get(src.id, blob.hash)
        if (existingObs) {
          if (rows.length < pageLimit) break
          continue
        }

        const now = new Date().toISOString()
        const obsId = uuid()
        const sourceKind = src.records === 'permits' ? 'permit_source' : 'license_source'

        db.exec('BEGIN')
        try {
          stmts.insObs.run(obsId, src.id, runId, src.jurisdictionPath, sourceKind, fetchUrl, res.url, res.status, res.headers.get('content-type') || 'application/json', blob.hash, blob.byteSize, blob.storageUri, now)
          totalObs++

          for (let i = 0; i < rows.length; i++) {
            const raw = rows[i]
            const payloadJson = JSON.stringify(raw)
            const extId = uuid()
            const recType = src.records === 'permits' ? 'permit_record' : 'license_record'
            stmts.insExt.run(extId, obsId, recType, 'socrata-ny-v2', '2.0.0', JSON.stringify({ offset, row: i }), sha256(payloadJson), payloadJson, 1.0, now)
            totalExt++

            const addClaim = (subjectType, subjectId, predicate, valueText, rank) => {
              if (!valueText) return null
              const cid = uuid()
              stmts.insClaim.run(cid, extId, obsId, subjectType, subjectId, predicate, String(valueText), rank, 1.0, now)
              totalClaims++
              return cid
            }

            if (src.records === 'licenses') {
              const m = adapter.mapLicense(raw)
              if (!m.businessName || !m.licenseNumber) continue
              const normBiz = normalizeName(m.businessName)
              const normLic = normalizeLicense(m.licenseNumber)
              if (!normBiz || !normLic) continue

              let biz = stmts.findBizByNorm.get(normBiz, m.state || 'NY')
              let bizId
              if (biz) {
                bizId = biz.id
                stmts.updBiz.run(m.phone || null, m.address || null, mergeJsonArray(biz.trades_json, m.trades), mergeJsonArray(biz.jurisdictions_json, [src.jurisdictionPath]), now, bizId)
              } else {
                bizId = uuid()
                stmts.insBiz.run(bizId, m.businessName.trim(), normBiz, m.phone || null, m.address || null, m.city || null, m.state || 'NY', m.zip || null, JSON.stringify(m.trades || []), JSON.stringify([src.jurisdictionPath]), now, now)
              }
              addClaim('business', bizId, 'legal_name', m.businessName.trim(), 100)
              if (m.phone) addClaim('business', bizId, 'phone', m.phone, 100)

              let contactId = null
              if (m.contactName) {
                const normC = normalizeName(m.contactName)
                if (normC) {
                  const existingC = stmts.findContact.get(normC)
                  contactId = existingC ? existingC.id : uuid()
                  if (!existingC) stmts.insContact.run(contactId, m.contactName.trim(), normC, m.phone || null, now, now)
                  const cClaimId = addClaim('contact', contactId, 'full_name', m.contactName.trim(), 100)
                  stmts.upsertLink.run(uuid(), contactId, bizId, m.contactRole || 'qualifying_party', cClaimId, now, now)
                }
              }

              const licId = uuid()
              stmts.upsertLic.run(licId, bizId, contactId, src.jurisdictionPath, src.id, String(m.licenseNumber).trim(), normLic, m.licenseType || null, JSON.stringify(m.trades || []), m.status || null, m.issuedOn || null, m.expiresOn || null, m.workersComp || null, m.discipline || 0, now)
              addClaim('license', licId, 'license_status', m.status || 'unknown', 100)
              if (m.expiresOn) addClaim('license', licId, 'expires_on', m.expiresOn, 100)
            } else {
              const m = adapter.mapPermit(raw)
              if (!m.permitNumber) continue
              const isOwner = m.contractorName ? OWNER_RE.test(m.contractorName) : true
              let bizId = null, contactId = null, licId = null

              if (!isOwner) {
                if (m.licenseNumber) {
                  const normLic = normalizeLicense(m.licenseNumber)
                  const hit = normLic ? stmts.findLicByNum.get(normLic, src.jurisdictionPath) : null
                  if (hit) { licId = hit.id; bizId = hit.business_id; contactId = hit.contact_id }
                }
                if (!bizId && m.contractorName) {
                  const normBiz = normalizeName(m.contractorName)
                  if (normBiz) {
                    const hit = stmts.findBizByNorm.get(normBiz, 'NY')
                    if (hit) bizId = hit.id
                    else {
                      bizId = uuid()
                      stmts.insBiz.run(bizId, m.contractorName.trim(), normBiz, null, null, m.city || null, 'NY', null, '[]', JSON.stringify([src.jurisdictionPath]), now, now)
                    }
                  }
                }
                if (!contactId && m.contactName && bizId) {
                  const normC = normalizeName(m.contactName)
                  if (normC) {
                    const existingC = stmts.findContact.get(normC)
                    contactId = existingC ? existingC.id : uuid()
                    if (!existingC) stmts.insContact.run(contactId, m.contactName.trim(), normC, null, now, now)
                    const cClaimId = addClaim('contact', contactId, 'full_name', m.contactName.trim(), 75)
                    stmts.upsertLink.run(uuid(), contactId, bizId, 'permit_applicant', cClaimId, now, now)
                  }
                }
              }

              const permitId = uuid()
              stmts.upsertPermit.run(permitId, src.jurisdictionPath, src.id, String(m.permitNumber).trim(), bizId, contactId, licId, isOwner ? 1 : 0, m.permitType || null, m.workDescription || null, m.siteAddress || null, m.city || null, m.zip || null, Number.isFinite(m.valuationUsd) ? m.valuationUsd : null, m.status || null, m.issuedOn || null, m.expiresOn || null, now)
              addClaim('permit', permitId, 'permit_status', m.status || 'issued', 75)
            }
          }
          db.exec('COMMIT')
        } catch (err) {
          db.exec('ROLLBACK')
          throw err
        }

        if (rows.length < pageLimit) break
      }

      stmts.finishRun.run(new Date().toISOString(), totalObs ? 'succeeded' : 'skipped_unchanged', totalObs, totalExt, totalClaims, null, runId)
      console.log(`  [OK] ${src.id}: ${totalObs} obs -> ${totalExt.toLocaleString('en-US')} extractions -> ${totalClaims.toLocaleString('en-US')} claims`)
    } catch (err) {
      stmts.finishRun.run(new Date().toISOString(), 'failed', totalObs, totalExt, totalClaims, err.message, runId)
      console.error(`  [ERR] ${src.id}: ${err.message}`)
    }
  }

  console.log('\n=== Local D1 Totals after Tier 1 ===')
  for (const tbl of ['observations', 'extractions', 'claims', 'businesses', 'contacts', 'contact_business_links', 'licenses', 'permits']) {
    const { n } = db.prepare(`SELECT COUNT(*) AS n FROM ${tbl}`).get()
    console.log(`  ${tbl.padEnd(24)} ${n.toLocaleString('en-US')}`)
  }
}

await run()
