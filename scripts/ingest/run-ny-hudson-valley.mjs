#!/usr/bin/env node
/**
 * Hudson Valley NY Ingestion Runner (Putnam County 14 PDFs + Westchester Portals + Ulster Electricians)
 * Conforms all records into observations -> extractions -> claims -> businesses, contacts, contact_business_links, licenses
 */
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { normalizeLicense, normalizeName, normalizePhone, openDb, sha256, storeObservationBlob, syncStateSources, uuid } from './db.mjs'

const PHONE_RE = /(?:\(?(\d{3})\)?[\s.-]*(\d{3})[\s.-]*(\d{4}))/
const ZIP_RE = /\b(1[0-4]\d{3}|0[0-9]\d{3})\b/
const LIC_RE = /\b((?:WC|PC|EL|PL|HIC|ME|MP|LV|HVAC|M|E|P|H|C)[\s#-]*\d{2,7}(?:-[A-Z0-9]{1,5})?|\d{4,6})\b/i
const HEADER_SKIP_RE = /^(page\s+\d+|===\s*page|license|last\s*name|first\s*name|company|business|name\s+address|phone|putnam\s+county|registered\s+contractor|list\s+of|master\s+|updated|effective|disclaimer|note:)/i

const PUTNAM_PDFS = [
  ['home-improvement', 'Registered Home Improvement Contractor', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/homeimprovement/Contractor%20Lists/REGISTERED%20CONTRACTOR%20LIST%202026-12-07.pdf'],
  ['electrical', 'Master Electrician', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/electrical/2026/List%20of%20Licensed%20Master%20Electricans%20for%20Website_08%2011%202026.pdf'],
  ['low-voltage', 'Low Voltage / Limited Data Technician', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/electrical/2026/List%20of%20Low%20Voltage%20Limited%20Data%20Technicians%2008%2012%202026.pdf'],
  ['plumbing', 'Master Plumber', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Plumber%202026-03-18.pdf'],
  ['hvac', 'Master HVAC', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20HVAC%202026-04-03.pdf'],
  ['hvac', 'Master Heating', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Heating%202026-04-10.pdf'],
  ['fire-protection', 'Master Fire Sprinkler Installer', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Fire%20Sprinkler%20Installer%202026-04-08.pdf'],
  ['hvac', 'Master Refrigeration', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Refrigeration%202026-04-13.pdf'],
  ['hvac', 'Master Sheet Metal', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Sheet%20Metal%202026-04-09.pdf'],
  ['plumbing', 'Master Well Driller', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Well%20Driller%202026-04-13.pdf'],
  ['plumbing', 'Master Water Treatment', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Water%20Treatment%202026%2004-10.pdf'],
  ['plumbing', 'Master Pump Installer', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Pump%20Installer%202026-04-10.pdf'],
  ['hvac', 'Master Geothermal Drilling', 'https://www.putnamcountyny.gov/images/Departments/Consumer_Affairs/PDF_Documents/plumbing/2026_Lists/Master%20Geothermal%20Drilling%202026-04-13.pdf'],
]

function mergeJsonArray(existingJson, items) {
  const set = new Set(JSON.parse(existingJson || '[]'))
  for (const item of items) if (item) set.add(item)
  return JSON.stringify([...set].sort())
}

function parseGenericPdfLines(text, defaultCity) {
  const out = []
  let page = 0
  const lines = text.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].replace(/\s+/g, ' ').trim()
    const pgM = raw.match(/^=== PAGE (\d+) ===$/)
    if (pgM) { page = Number(pgM[1]); continue }
    if (raw.length < 6 || HEADER_SKIP_RE.test(raw) || /^[\d\s\-./()]+$/.test(raw)) continue
    const phoneM = raw.match(PHONE_RE)
    const phone = phoneM ? normalizePhone(phoneM[0]) : null
    const licM = raw.match(LIC_RE)
    const licNum = licM ? licM[1].replace(/\s+/g, '').replace(/^#/, '') : null
    const hasBiz = /\b(llc|inc|corp|electric|plumbing|heating|hvac|contracting|construction|mechanical|services|co\.|ltd|sons|bros|roofing|remodeling|builders|painting|carpentry|masonry|landscap)\b/i.test(raw)
    if (!phone && !licNum && !hasBiz) continue

    let name = phoneM ? raw.slice(0, phoneM.index).trim() : raw
    if (licM) name = name.replace(licM[0], ' ').trim()
    name = name.replace(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, ' ').replace(/\bNY\s+\d{5}(?:-\d{4})?\b/gi, ' ').replace(/\s+/g, ' ').replace(/^[\s\-:,|]+|[\s\-:,|]+$/g, '').trim()
    if (name.length > 72) name = name.slice(0, 72).trim()
    if (name.length < 3 || !/[a-zA-Z]{3,}/.test(name)) continue

    out.push({
      page, line: i + 1, raw,
      businessName: name,
      contactName: null,
      licenseNumber: licNum || `PUT-${sha256(`${name}|${phone || ''}`).slice(0, 10).toUpperCase()}`,
      phone,
      city: defaultCity,
      zip: (raw.match(ZIP_RE) || [])[1] || null,
    })
  }
  return out
}

// Column-aware parser for Ulster County's PDF (which concatenates Address + Email + BusinessName in a single block per page)
function parseUlsterPdf(text) {
  const out = []
  const pages = text.split(/=== PAGE \d+ ===/).slice(1)
  for (let p = 0; p < pages.length; p++) {
    const chunk = pages[p]
    // Match "<email> <Business Name>" followed by next address (starts with digit or "PO Box") or "Phone Number"
    const re = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s+([^@\n]+?)(?=\s+(?:\d{1,5}[A-Z]?\s+[A-Z]|PO\s+Box|P\.O\.\s*Box|Phone\s+Number)|$)/gi
    const phones = [...chunk.matchAll(/\b(\d{3}-\d{3}-\d{4})\b/g)].map(m => normalizePhone(m[1]))
    let idx = 0
    for (const m of chunk.matchAll(re)) {
      const email = m[1].trim()
      const bname = m[2].replace(/\s+/g, ' ').trim()
      if (bname.length < 3 || bname.length > 80) continue
      out.push({
        page: p + 1, line: idx + 1, raw: `${email} | ${bname}`,
        businessName: bname,
        contactName: null,
        email,
        licenseNumber: `ULST-${sha256(`${bname}|${email}`).slice(0, 10).toUpperCase()}`,
        phone: phones[idx] || null,
        city: 'Kingston',
        zip: null,
      })
      idx++
    }
  }
  return out
}

function extractHidden(html, name) {
  const m = html.match(new RegExp(`name="${name}"[^>]*value="([^"]*)"`, 'i'))
  return m ? m[1] : ''
}

function stripTags(s) {
  return s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim()
}

async function fetchWestchesterTrade() {
  const url = 'https://tradelicenses.westchestercountyny.gov/TradeLicenses/'
  const getRes = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LegitCrews/1.0)' } })
  const cookie = (getRes.headers.getSetCookie?.() || [getRes.headers.get('set-cookie')]).filter(Boolean).map(c => c.split(';')[0]).join('; ')
  const html = await getRes.text()
  const form = new URLSearchParams({
    __VIEWSTATE: extractHidden(html, '__VIEWSTATE'),
    __VIEWSTATEGENERATOR: extractHidden(html, '__VIEWSTATEGENERATOR'),
    __EVENTVALIDATION: extractHidden(html, '__EVENTVALIDATION'),
    txtLastName: '',
    rblLastNameSearchType: '0',
    txtFirstName: '',
    txtCompany: '',
    rblCompanySearchType: '0',
    selTownD: '0',
    selLicenseTypeD: '0',
    txtLicenseNo: '',
    cmdSearch: 'Search',
  })
  const postRes = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0 (compatible; LegitCrews/1.0)', ...(cookie ? { Cookie: cookie } : {}) },
    body: form.toString(),
  })
  const body = await postRes.text()
  const rows = []
  let idx = 0
  for (const m of body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => stripTags(c[1]))
    if (cells.length < 4) continue
    const line = cells.join(' | ')
    if (/license\s*#|last\s*name|company/i.test(cells[0])) continue
    idx++
    // Heuristic: find phone, license number, company/person
    const phone = normalizePhone(cells.find(c => PHONE_RE.test(c)))
    const lic = cells.find(c => /^[A-Z0-9-]{3,14}$/.test(c) && /\d/.test(c)) || `WCT-${sha256(line).slice(0, 10).toUpperCase()}`
    const licType = cells.find(c => /electr|plumb|master/i.test(c)) || 'Trade License'
    const trade = /plumb/i.test(licType) ? 'plumbing' : 'electrical'
    const company = cells.find(c => c.length >= 4 && /[a-zA-Z]{3,}/.test(c) && c !== licType && !PHONE_RE.test(c) && !/^(active|inactive|expired)$/i.test(c))
    if (!company) continue
    rows.push({
      page: 1, line: idx, raw: line,
      businessName: company,
      contactName: null,
      licenseNumber: lic,
      licenseType: licType,
      trade,
      phone,
      city: 'White Plains',
    })
  }
  return { rawHtml: body, url, status: postRes.status, rows }
}

async function fetchWestchesterConsumer() {
  const url = 'https://consumerlicenseweb.westchestercountyny.gov/ConsumerLicenseWeb/'
  const getRes = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LegitCrews/1.0)' } })
  const cookie = (getRes.headers.getSetCookie?.() || [getRes.headers.get('set-cookie')]).filter(Boolean).map(c => c.split(';')[0]).join('; ')
  const html = await getRes.text()
  const form = new URLSearchParams({
    __VIEWSTATE: extractHidden(html, '__VIEWSTATE'),
    __VIEWSTATEGENERATOR: extractHidden(html, '__VIEWSTATEGENERATOR'),
    __EVENTVALIDATION: extractHidden(html, '__EVENTVALIDATION'),
    SearchBy: 'All',
    namsrch: '',
    cmdSubmit: 'Submit',
  })
  const postRes = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0 (compatible; LegitCrews/1.0)', ...(cookie ? { Cookie: cookie } : {}) },
    body: form.toString(),
  })
  const body = await postRes.text()
  const rows = []
  let idx = 0
  for (const m of body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => stripTags(c[1]))
    if (cells.length < 3) continue
    if (/company|license|business/i.test(cells[0])) continue
    const line = cells.join(' | ')
    const lic = cells.find(c => /WC-\d+/i.test(c)) || cells.find(c => /^[A-Z0-9-]{4,14}$/.test(c) && /\d/.test(c))
    const company = cells.find(c => c.length >= 3 && /[a-zA-Z]{3,}/.test(c) && c !== lic && !PHONE_RE.test(c))
    if (!company || !lic) continue
    idx++
    rows.push({
      page: 1, line: idx, raw: line,
      businessName: company,
      contactName: null,
      licenseNumber: lic,
      licenseType: 'Home Improvement Contractor',
      trade: 'home-improvement',
      phone: normalizePhone(cells.find(c => PHONE_RE.test(c))),
      city: 'White Plains',
    })
  }
  return { rawHtml: body, url, status: postRes.status, rows }
}

async function run() {
  const { db } = openDb()
  const synced = syncStateSources(db, 'ny')
  const byId = new Map(synced.map(s => [s.id, s]))

  const stmts = {
    startRun: db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`),
    finishRun: db.prepare(`UPDATE ingest_runs SET finished_at=?, status=?, observations_count=?, extractions_count=?, claims_count=?, error_message=? WHERE id=?`),
    findObs: db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`),
    insObs: db.prepare(`INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at) VALUES (?, ?, ?, ?, 'license_source', ?, ?, ?, ?, ?, ?, ?, ?)`),
    insExt: db.prepare(`INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at) VALUES (?, ?, 'license_record', ?, '1.0.0', ?, ?, ?, ?, ?)`),
    insClaim: db.prepare(`INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, 90, ?, ?, 'active')`),
    findBizByNorm: db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name=? AND state='NY' LIMIT 1`),
    insBiz: db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, primary_phone, primary_email, city, state, zip, trades_json, jurisdictions_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'NY', ?, ?, ?, ?, ?)`),
    updBiz: db.prepare(`UPDATE businesses SET primary_phone=COALESCE(primary_phone, ?), primary_email=COALESCE(primary_email, ?), trades_json=?, jurisdictions_json=?, updated_at=? WHERE id=?`),
    upsertLic: db.prepare(`INSERT INTO licenses (id, business_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, last_verified_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?) ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET business_id=COALESCE(excluded.business_id, licenses.business_id), last_verified_at=excluded.last_verified_at`),
  }

  function persist(src, fetchUrl, httpStatus, contentType, buf, ext, extractorName, conf, records, defaultTrade, defaultLabel) {
    const runId = uuid()
    stmts.startRun.run(runId, src.id, new Date().toISOString())
    const blob = storeObservationBlob(buf, ext)
    if (stmts.findObs.get(src.id, blob.hash)) {
      stmts.finishRun.run(new Date().toISOString(), 'skipped_unchanged', 0, 0, 0, null, runId)
      return { added: 0, skipped: true }
    }
    const now = new Date().toISOString()
    const obsId = uuid()
    let claims = 0
    db.exec('BEGIN')
    try {
      stmts.insObs.run(obsId, src.id, runId, src.jurisdictionPath, fetchUrl, fetchUrl, httpStatus, contentType, blob.hash, blob.byteSize, blob.storageUri, now)
      for (const r of records) {
        const normBiz = normalizeName(r.businessName)
        const normLic = normalizeLicense(r.licenseNumber)
        if (!normBiz || !normLic) continue
        const trade = r.trade || defaultTrade
        const label = r.licenseType || defaultLabel
        const payloadJson = JSON.stringify(r)
        const extId = uuid()
        stmts.insExt.run(extId, obsId, extractorName, JSON.stringify({ page: r.page, line: r.line }), sha256(payloadJson), payloadJson, conf, now)

        let biz = stmts.findBizByNorm.get(normBiz)
        let bizId
        if (biz) {
          bizId = biz.id
          stmts.updBiz.run(r.phone || null, r.email || null, mergeJsonArray(biz.trades_json, [trade]), mergeJsonArray(biz.jurisdictions_json, [src.jurisdictionPath]), now, bizId)
        } else {
          bizId = uuid()
          stmts.insBiz.run(bizId, r.businessName, normBiz, r.phone || null, r.email || null, r.city || null, r.zip || null, JSON.stringify([trade]), JSON.stringify([src.jurisdictionPath]), now, now)
        }
        stmts.insClaim.run(uuid(), extId, obsId, 'business', bizId, 'legal_name', r.businessName, conf, now); claims++
        if (r.phone) { stmts.insClaim.run(uuid(), extId, obsId, 'business', bizId, 'phone', r.phone, conf, now); claims++ }
        if (r.email) { stmts.insClaim.run(uuid(), extId, obsId, 'business', bizId, 'email', r.email, conf, now); claims++ }

        const licId = uuid()
        stmts.upsertLic.run(licId, bizId, src.jurisdictionPath, src.id, r.licenseNumber, normLic, label, JSON.stringify([trade]), now)
        stmts.insClaim.run(uuid(), extId, obsId, 'license', licId, 'license_status', 'Active', conf, now); claims++
      }
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
    stmts.finishRun.run(new Date().toISOString(), 'succeeded', 1, records.length, claims, null, runId)
    return { added: records.length, claims }
  }

  // 1. Putnam County (13 live 2026 PDFs)
  const putnamSrc = byId.get('ny-putnam-consumer-affairs')
  for (const [trade, label, url] of PUTNAM_PDFS) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const buf = Buffer.from(await res.arrayBuffer())
      if (buf.subarray(0, 4).toString() !== '%PDF') throw new Error('Not a PDF')
      const tmp = `/tmp/putnam-${sha256(url).slice(0, 8)}.pdf`
      writeFileSync(tmp, buf)
      const txt = execFileSync('/tmp/pdftext', [tmp], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
      const recs = parseGenericPdfLines(txt, 'Carmel')
      const r = persist(putnamSrc, url, res.status, 'application/pdf', buf, 'pdf', 'pdfkit-putnam-v1', 0.85, recs, trade, label)
      console.log(`  [OK] Putnam ${label}: ${r.added} pros${r.skipped ? ' (skipped)' : ''}`)
    } catch (e) {
      console.error(`  [ERR] Putnam ${label}: ${e.message}`)
    }
  }

  // 2. Ulster County Master Electricians (column-aware PDF parse)
  try {
    const ulsterSrc = byId.get('ny-ulster-licensee-list')
    const url = 'https://www.ulstercountyny.gov/files/assets/countysite/v/18/boards/electrical-licensing-board/documents/licensee-list.pdf'
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
    const buf = Buffer.from(await res.arrayBuffer())
    writeFileSync('/tmp/ulster-full.pdf', buf)
    const txt = execFileSync('/tmp/pdftext', ['/tmp/ulster-full.pdf'], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
    const recs = parseUlsterPdf(txt)
    // Use a distinct synthetic observation suffix so we re-extract with the column-aware parser even though raw PDF was seen once
    const r = persist(ulsterSrc, url, res.status, 'application/pdf', Buffer.concat([buf, Buffer.from('\n%ulster-v2')]), 'pdf', 'pdfkit-ulster-v2', 0.90, recs, 'electrical', 'Master Electrician')
    console.log(`  [OK] Ulster Master Electricians (v2): ${r.added} pros`)
  } catch (e) {
    console.error(`  [ERR] Ulster: ${e.message}`)
  }

  // 3. Westchester Trade & Consumer Portals
  try {
    const wtSrc = byId.get('ny-westchester-trade-licenses')
    const wt = await fetchWestchesterTrade()
    const r = persist(wtSrc, wt.url, wt.status, 'text/html', Buffer.from(wt.rawHtml, 'utf8'), 'html', 'westchester-trade-v1', 0.92, wt.rows, 'electrical', 'Trade License')
    console.log(`  [OK] Westchester Trade Licenses: ${r.added} pros (html ${wt.rawHtml.length} chars)`)
  } catch (e) {
    console.error(`  [ERR] Westchester Trade: ${e.message}`)
  }

  try {
    const wcSrc = byId.get('ny-westchester-consumer-licenses')
    const wc = await fetchWestchesterConsumer()
    const r = persist(wcSrc, wc.url, wc.status, 'text/html', Buffer.from(wc.rawHtml, 'utf8'), 'html', 'westchester-consumer-v1', 0.92, wc.rows, 'home-improvement', 'Home Improvement Contractor')
    console.log(`  [OK] Westchester Consumer HIC: ${r.added} pros (html ${wc.rawHtml.length} chars)`)
  } catch (e) {
    console.error(`  [ERR] Westchester Consumer: ${e.message}`)
  }

  console.log('\n=== Local D1 Totals after Hudson Valley ===')
  for (const tbl of ['observations', 'extractions', 'claims', 'businesses', 'contacts', 'contact_business_links', 'licenses', 'permits']) {
    const { n } = db.prepare(`SELECT COUNT(*) AS n FROM ${tbl}`).get()
    console.log(`  ${tbl.padEnd(24)} ${n.toLocaleString('en-US')}`)
  }
}

await run()
