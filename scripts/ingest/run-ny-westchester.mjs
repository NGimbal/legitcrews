#!/usr/bin/env node
/**
 * Westchester County Consumer Protection (Home Improvement Contractors) Ingestion Runner
 * Uses ASP.NET WebForms session cookie + manual redirect to fetch Westchester HIC records
 * into observations -> extractions -> claims -> businesses, contacts, contact_business_links, licenses.
 */
import { cleanDate, normalizeLicense, normalizeName, normalizePhone, openDb, sha256, storeObservationBlob, syncStateSources, uuid } from './db.mjs'

const PHONE_RE = /(?:\(?(\d{3})\)?[\s.-]*(\d{3})[\s.-]*(\d{4}))/
const DATE_RE = /\b(\d{1,2}\/\d{1,2}\/\d{4})\b/

function stripTags(s) {
  return s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim()
}

async function postAspNet(url, fields) {
  const g = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LegitCrews/1.0)' } })
  const cookies = (g.headers.getSetCookie?.() || []).map(c => c.split(';')[0]).join('; ')
  const html = await g.text()
  const h = n => (html.match(new RegExp(`name="${n}"[^>]*value="([^"]*)"`, 'i')) || [])[1] || ''
  const body = new URLSearchParams({
    __VIEWSTATE: h('__VIEWSTATE'),
    __VIEWSTATEGENERATOR: h('__VIEWSTATEGENERATOR'),
    __EVENTVALIDATION: h('__EVENTVALIDATION'),
    ...fields,
  }).toString()
  const p = await fetch(url, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0 (compatible; LegitCrews/1.0)', Cookie: cookies },
    body,
  })
  const loc = p.headers.get('location')
  const c2 = (p.headers.getSetCookie?.() || []).map(c => c.split(';')[0])
  const allCookies = [cookies, ...c2].filter(Boolean).join('; ')
  if (loc) {
    const nextUrl = new URL(loc, url).href
    const g2 = await fetch(nextUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LegitCrews/1.0)', Cookie: allCookies } })
    return { status: g2.status, url: nextUrl, html: await g2.text() }
  }
  return { status: p.status, url, html: await p.text() }
}

function parseWestchesterHtml(html) {
  const out = []
  // Rows in LicenseResult.aspx have Company Name, Expiration Date, Phone in primary row, or nested cells
  const trs = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)]
  for (let i = 0; i < trs.length; i++) {
    const cells = [...trs[i][1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => stripTags(c[1])).filter(Boolean)
    if (cells.length < 2) continue
    const line = cells.join(' | ')
    const dateM = line.match(DATE_RE)
    const phoneM = line.match(PHONE_RE)
    if (!dateM && !phoneM) continue
    const company = cells[0]
    if (!company || company.length < 3 || /^company\s+name/i.test(company) || /search\s+found/i.test(company) || /review\s+the\s+search/i.test(company)) continue
    const expiresOn = dateM ? cleanDate(dateM[1]) : null
    const phone = phoneM ? normalizePhone(phoneM[0]) : null
    const licM = line.match(/\b(WC-\d+(?:-H\d+)?)\b/i)
    const lic = licM ? licM[1].toUpperCase() : `WC-${sha256(`${company}|${phone || ''}`).slice(0, 10).toUpperCase()}`
    out.push({
      line: i + 1,
      raw: line,
      businessName: company,
      licenseNumber: lic,
      expiresOn,
      phone,
    })
  }
  return out
}

function mergeJsonArray(existingJson, items) {
  const set = new Set(JSON.parse(existingJson || '[]'))
  for (const item of items) if (item) set.add(item)
  return JSON.stringify([...set].sort())
}

async function run() {
  const { db } = openDb()
  const synced = syncStateSources(db, 'ny')
  const src = synced.find(s => s.id === 'ny-westchester-consumer-licenses')
  const url = 'https://consumerlicenseweb.westchestercountyny.gov/ConsumerLicenseWeb/'

  let allRecs = new Map()
  const terms = ['electric', 'plumb', 'heat', 'roof', 'build', 'construct', 'contract', 'remodel', 'home', 'paint', 'mason', 'landscap', 'hvac', 'carpentr', 'kitchen', 'floor', 'tile', 'window', 'fence', 'tree', 'paving', 'pool', 'solar', 'general', 'restor', 'waterproof', 'siding', 'gutter', 'concrete', 'wood', 'iron', 'glass', 'alarm', 'fire', 'clean', 'service']
  for (const q of terms) {
    try {
      const res = await postAspNet(url, { SearchBy: 'Company Name', namsrch: q, cmdSubmit: 'Submit' })
      for (const r of parseWestchesterHtml(res.html)) allRecs.set(r.businessName.toLowerCase(), r)
    } catch {}
  }
  console.log(`Westchester trade-term sweep: ${allRecs.size} unique contractors`)

  const records = [...allRecs.values()]
  if (!records.length) { console.log('No Westchester records found.'); return }

  const runId = uuid()
  const now = new Date().toISOString()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`).run(runId, src.id, now)
  const blob = storeObservationBlob(Buffer.from(JSON.stringify(records), 'utf8'), 'json')
  const obsId = uuid()

  const stmts = {
    insObs: db.prepare(`INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at) VALUES (?, ?, ?, ?, 'license_source', ?, ?, 200, 'application/json', ?, ?, ?, ?)`),
    insExt: db.prepare(`INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at) VALUES (?, ?, 'license_record', 'westchester-hic-v1', '1.0.0', ?, ?, ?, 0.92, ?)`),
    insClaim: db.prepare(`INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, 90, 0.92, ?, 'active')`),
    findBiz: db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name=? AND state='NY' LIMIT 1`),
    insBiz: db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, primary_phone, city, state, trades_json, jurisdictions_json, created_at, updated_at) VALUES (?, ?, ?, ?, 'White Plains', 'NY', '["home-improvement"]', '["ny/westchester"]', ?, ?)`),
    updBiz: db.prepare(`UPDATE businesses SET primary_phone=COALESCE(primary_phone, ?), trades_json=?, jurisdictions_json=?, updated_at=? WHERE id=?`),
    upsertLic: db.prepare(`INSERT INTO licenses (id, business_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, expires_on, last_verified_at) VALUES (?, ?, 'ny/westchester', ?, ?, ?, 'Home Improvement Contractor', '["home-improvement"]', 'Active', ?, ?) ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET expires_on=excluded.expires_on, last_verified_at=excluded.last_verified_at`),
  }

  let claims = 0
  db.exec('BEGIN')
  try {
    stmts.insObs.run(obsId, src.id, runId, 'ny/westchester', url, url, blob.hash, blob.byteSize, blob.storageUri, now)
    for (const r of records) {
      const normBiz = normalizeName(r.businessName)
      const normLic = normalizeLicense(r.licenseNumber)
      if (!normBiz || !normLic) continue
      const extId = uuid()
      const pJson = JSON.stringify(r)
      stmts.insExt.run(extId, obsId, JSON.stringify({ line: r.line }), sha256(pJson), pJson, now)

      const ex = stmts.findBiz.get(normBiz)
      let bizId
      if (ex) {
        bizId = ex.id
        stmts.updBiz.run(r.phone || null, mergeJsonArray(ex.trades_json, ['home-improvement']), mergeJsonArray(ex.jurisdictions_json, ['ny/westchester']), now, bizId)
      } else {
        bizId = uuid()
        stmts.insBiz.run(bizId, r.businessName, normBiz, r.phone || null, now, now)
      }
      stmts.insClaim.run(uuid(), extId, obsId, 'business', bizId, 'legal_name', r.businessName, now); claims++
      if (r.phone) { stmts.insClaim.run(uuid(), extId, obsId, 'business', bizId, 'phone', r.phone, now); claims++ }
      const licId = uuid()
      stmts.upsertLic.run(licId, bizId, src.id, r.licenseNumber, normLic, r.expiresOn || null, now)
      stmts.insClaim.run(uuid(), extId, obsId, 'license', licId, 'license_status', 'Active', now); claims++
    }
    db.exec('COMMIT')
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=1, extractions_count=?, claims_count=? WHERE id=?`).run(new Date().toISOString(), records.length, claims, runId)
  console.log(`[OK] Westchester HIC ingested: ${records.length} businesses -> ${claims} claims`)
}

await run()
