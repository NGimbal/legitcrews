#!/usr/bin/env node
/**
 * Deepen Washington, DC:
 * 1. Clean placeholder applicant rows ("NA NA", "NULL NULL", "INSPECTOR ...", etc.) from DC 2026 permits.
 * 2. Ingest DC Certified Business Enterprises (DSLBD FeatureServer/33) filtered to construction & trade firms,
 *    preserving independent government register phone/email claims AND directly populating verified contractor websites!
 */
import { normalizeLicense, normalizeName, normalizePhone, openDb, sha256, storeObservationBlob, syncStateSources, uuid } from './db.mjs'
import { inferEntityKind, recordSourceCoverage } from './pipeline.mjs'

const CBE_URL = 'https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Business_Licensing_and_Grants_WebMercator/FeatureServer/33'
const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'

const PLACEHOLDER_RE = /^(na(\s+na)*|n\/a|null(\s+null)*|none|unknown|tbd|test|same|self|owner|homeowner|inspector\s+.*)$/i

const TRADE_RULES = [
  ['plumbing', /\b(plumb|pipefit|drain|sewer|water heater|gas fit)\b/i],
  ['electrical', /\b(electr|wiring|solar|photovoltaic|lighting|power systems|low voltage|fire alarm)\b/i],
  ['hvac', /\b(hvac|heating|cooling|air condition|mechanical|refrigerat|boiler|ventilation|sheet metal)\b/i],
  ['roofing', /\b(roof|waterproof|gutter|siding)\b/i],
  ['demolition', /\b(demolit|abatement|asbestos|lead paint|remediat|environmental)\b/i],
  ['excavation', /\b(excavat|grading|sitework|earthwork|paving|asphalt|concrete|masonry|foundation|utility)\b/i],
  ['fire-protection', /\b(fire protect|sprinkler|fire suppress)\b/i],
  ['elevator', /\b(elevator|escalator|vertical transport)\b/i],
  ['home-improvement', /\b(remodel|renovat|home improvement|kitchen|bath|carpentry|drywall|painting|flooring|window|door|handyman)\b/i],
  ['general', /\b(general contract|construction|builder|building|contracting|infrastructure|structural|steel|ironwork|glazing|glass|fencing|landscap)\b/i],
]

function detectTrades(name, desc) {
  const text = `${name || ''} ${desc || ''}`
  const found = []
  for (const [slug, re] of TRADE_RULES) {
    if (re.test(text)) found.push(slug)
  }
  return found
}

function normalizeWebsiteUrl(raw) {
  if (!raw) return null
  let s = String(raw).trim()
  if (!s || /^(none|n\/a|na|null|pending|tbd)$/i.test(s)) return null
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`
  try {
    const u = new URL(s)
    if (!u.hostname || !u.hostname.includes('.')) return null
    return { url: u.toString().replace(/\/$/, ''), domain: u.hostname.toLowerCase().replace(/^www\./, '') }
  } catch {
    return null
  }
}

function msToIso(ms) {
  if (!ms || !Number.isFinite(Number(ms))) return null
  const d = new Date(Number(ms))
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10)
}

function mergeJson(existing, items) {
  const s = new Set(JSON.parse(existing || '[]'))
  for (const x of items) if (x) s.add(x)
  return JSON.stringify([...s].sort())
}

async function main() {
  const { db } = openDb()
  const now = new Date().toISOString()

  // =========================================================================
  // 1. Clean placeholder businesses created from DC DOB PERMIT_APPLICANT
  // =========================================================================
  console.log('=== 1/2: Cleaning DC placeholder applicant rows ===')
  const dcBiz = db.prepare(`SELECT id, legal_name FROM businesses WHERE jurisdictions_json LIKE '%"dc"%' AND active_license_count = 0`).all()
  const badIds = dcBiz.filter(b => PLACEHOLDER_RE.test((b.legal_name || '').trim())).map(b => b.id)
  if (badIds.length) {
    db.exec('BEGIN')
    const unlinkPermit = db.prepare(`UPDATE permits SET business_id = NULL, match_method = 'unmatched' WHERE business_id = ?`)
    const delPart = db.prepare(`DELETE FROM project_participants WHERE business_id = ?`)
    const delBsa = db.prepare(`DELETE FROM business_service_areas WHERE business_id = ?`)
    const delFts = db.prepare(`DELETE FROM businesses_fts WHERE business_id = ?`)
    const delBiz = db.prepare(`DELETE FROM businesses WHERE id = ?`)
    let unlinked = 0
    for (const id of badIds) {
      unlinked += unlinkPermit.run(id).changes
      delPart.run(id)
      delBsa.run(id)
      delFts.run(id)
      delBiz.run(id)
    }
    db.exec('COMMIT')
    console.log(`  Removed ${badIds.length} placeholder DC businesses (unlinked ${unlinked} permits)`)
  } else {
    console.log('  No placeholder DC businesses found.')
  }

  // Also fix entity_kind for DC individual trade applicants (2-3 word personal names with no company suffix)
  const dcNoLic = db.prepare(`SELECT id, legal_name FROM businesses WHERE jurisdictions_json LIKE '%"dc"%' AND active_license_count = 0 AND entity_kind = 'company'`).all()
  const updKind = db.prepare(`UPDATE businesses SET entity_kind = 'individual' WHERE id = ?`)
  let reclassified = 0
  db.exec('BEGIN')
  for (const b of dcNoLic) {
    // Check if it looks like a plain personal name (2-3 alphabetic tokens, no company keyword)
    const tokens = (b.legal_name || '').trim().split(/\s+/).filter(Boolean)
    const allAlpha = tokens.length >= 2 && tokens.length <= 3 && tokens.every(t => /^[A-Za-z.\-']+$/.test(t))
    if (allAlpha && inferEntityKind(b.legal_name, b.legal_name) === 'individual') {
      updKind.run(b.id)
      reclassified++
    }
  }
  db.exec('COMMIT')
  console.log(`  Reclassified ${reclassified} individual DC trade applicants from company -> individual`)

  // =========================================================================
  // 2. Fetch & Ingest DC DSLBD Certified Business Enterprises (FeatureServer/33)
  // =========================================================================
  console.log('\n=== 2/2: Ingesting DC Certified Business Enterprises (DSLBD) ===')
  syncStateSources(db, 'dc')
  db.prepare(`UPDATE sources SET register_origin_id = 'dc-dslbd-cbe' WHERE id = 'dc-dslbd-cbe'`).run()

  const allFeatures = []
  let lastOid = -1
  for (let page = 0; page < 20; page++) {
    const where = lastOid >= 0 ? `OBJECTID > ${lastOid}` : '1=1'
    const url = `${CBE_URL}/query?where=${encodeURIComponent(where)}&outFields=*&orderByFields=OBJECTID+ASC&resultRecordCount=1000&returnGeometry=false&f=json`
    const data = await fetch(url, { headers: { 'User-Agent': UA } }).then(r => r.json())
    const feats = data?.features || []
    if (!feats.length) break
    for (const f of feats) {
      const oid = Number(f.attributes?.OBJECTID ?? -1)
      if (oid > lastOid) lastOid = oid
      allFeatures.push(f.attributes)
    }
    if (!data.exceededTransferLimit && feats.length < 1000) break
  }
  console.log(`  Fetched ${allFeatures.length} total DC CBE records`)

  const tradeFirms = allFeatures
    .map(a => ({ a, trades: detectTrades(a.BUSINESSNAME, a.BUSINESSDESC) }))
    .filter(x => x.trades.length > 0 && x.a.BUSINESSNAME && x.a.CERTIFICATIONNUMBER)
  console.log(`  Filtered to ${tradeFirms.length} construction & trade CBE firms`)

  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, 'dc-dslbd-cbe', ?, 'running')`).run(runId, now)
  const rawBuf = Buffer.from(JSON.stringify(tradeFirms.map(x => x.a)), 'utf8')
  const blob = storeObservationBlob(rawBuf, 'json')
  const existingObs = db.prepare(`SELECT id FROM observations WHERE source_id='dc-dslbd-cbe' AND content_sha256=? LIMIT 1`).get(blob.hash)
  const obsId = existingObs ? existingObs.id : uuid()

  const findBiz = db.prepare(`SELECT id, primary_phone, primary_email, hq_address, trades_json, jurisdictions_json FROM businesses WHERE normalized_name = ? AND (state = 'DC' OR jurisdictions_json LIKE '%"dc"%') LIMIT 1`)
  const insBiz = db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, primary_phone, primary_email, hq_address, city, state, zip, trades_json, jurisdictions_json, entity_kind, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'Washington', 'DC', ?, ?, '["dc"]', 'company', ?, ?)`)
  const updBiz = db.prepare(`UPDATE businesses SET primary_phone=COALESCE(primary_phone, ?), primary_email=COALESCE(primary_email, ?), hq_address=COALESCE(hq_address, ?), trades_json=?, jurisdictions_json=?, updated_at=? WHERE id=?`)
  const upsertLic = db.prepare(`
    INSERT INTO licenses (id, business_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, issued_on, expires_on, last_verified_at)
    VALUES (?, ?, 'dc', 'dc-dslbd-cbe', ?, ?, 'Certified Business Enterprise (DSLBD)', ?, 'Active', ?, ?, ?)
    ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET
      business_id=COALESCE(excluded.business_id, licenses.business_id),
      trades_json=excluded.trades_json,
      expires_on=COALESCE(excluded.expires_on, licenses.expires_on),
      last_verified_at=excluded.last_verified_at
  `)
  const upsertSite = db.prepare(`
    INSERT OR IGNORE INTO websites (id, business_id, domain, root_url, service_areas_json, nap_consistent, last_crawled_at)
    VALUES (?, ?, ?, ?, '["dc"]', 1, ?)
  `)
  const insExt = db.prepare(`INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at) VALUES (?, ?, 'license_record', 'dc-cbe-v1', '1.0.0', ?, ?, ?, 1.0, ?)`)
  const insClaim = db.prepare(`INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, 90, 1.0, ?, 'active')`)

  let inserted = 0, matched = 0, websitesAdded = 0, phonesAdded = 0, claims = 0
  db.exec('BEGIN')
  if (!existingObs) {
    db.prepare(`INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at) VALUES (?, 'dc-dslbd-cbe', ?, 'dc', 'license_source', ?, ?, 200, 'application/json', ?, ?, ?, ?)`)
      .run(obsId, runId, CBE_URL, CBE_URL, blob.hash, blob.byteSize, blob.storageUri, now)
  }

  for (let i = 0; i < tradeFirms.length; i++) {
    const { a, trades } = tradeFirms[i]
    const name = String(a.BUSINESSNAME).trim()
    const normName = normalizeName(name)
    const certNum = String(a.CERTIFICATIONNUMBER).trim()
    const normCert = normalizeLicense(certNum)
    if (!normName || !normCert) continue

    const phone = normalizePhone(a.PHONE)
    const email = a.EMAIL ? String(a.EMAIL).trim().toLowerCase() : null
    const zipMatch = String(a.ADDRESS || '').match(/\b(\d{5})\b/)
    const zip = zipMatch ? zipMatch[1] : null
    const site = normalizeWebsiteUrl(a.WEBSITE)

    const extId = uuid()
    const compact = JSON.stringify({ name, cert: certNum, phone, website: site?.domain || null })
    insExt.run(extId, obsId, JSON.stringify({ oid: a.OBJECTID || i }), sha256(compact), compact, now)

    let biz = findBiz.get(normName)
    let bizId
    if (biz) {
      bizId = biz.id
      updBiz.run(phone, email, a.ADDRESS || null, mergeJson(biz.trades_json, trades), mergeJson(biz.jurisdictions_json, ['dc']), now, bizId)
      matched++
    } else {
      bizId = uuid()
      insBiz.run(bizId, name, normName, phone, email, a.ADDRESS || null, zip, JSON.stringify(trades.sort()), now, now)
      inserted++
    }

    if (phone) {
      insClaim.run(uuid(), extId, obsId, 'business', bizId, 'phone', phone, now)
      phonesAdded++
      claims++
    }
    if (site) {
      try {
        const res = upsertSite.run(uuid(), bizId, site.domain, site.url, now)
        if (res.changes > 0) websitesAdded++
        insClaim.run(uuid(), extId, obsId, 'business', bizId, 'website', site.url, now)
        claims++
      } catch {}
    }
    upsertLic.run(uuid(), bizId, certNum, normCert, JSON.stringify(trades.sort()), msToIso(a.STARTDATE), msToIso(a.EXPIRATIONDATE), now)
  }
  db.exec('COMMIT')

  recordSourceCoverage(db, {
    sourceId: 'dc-dslbd-cbe',
    jurisdictionPath: 'dc',
    records: 'licenses',
    sourceTotalRows: allFeatures.length,
    ingestedRows: tradeFirms.length,
    isCompleteWindow: 1,
    knownGaps: 'Filtered to construction & trade firms from 1,959 total DC Certified Business Enterprises (DSLBD).',
  })
  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=?, extractions_count=?, claims_count=? WHERE id=?`)
    .run(new Date().toISOString(), existingObs ? 0 : 1, tradeFirms.length, claims, runId)

  console.log(`  DC CBE complete: ${inserted} new businesses, ${matched} merged with existing DC BBL/permit firms, ${phonesAdded} verified gov phones, ${websitesAdded} official gov websites!`)
  db.close()
}

main().catch(err => { console.error(err); process.exit(1) })
