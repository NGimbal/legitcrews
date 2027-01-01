#!/usr/bin/env node
/**
 * New York State Tier 2 & 3 Roster Ingestion Runner (PDF, XLSX, and HTML lists)
 * Ingests all live NY county & municipal contractor PDFs, Excel files, and HTML tables
 * into the 4-layer D1 schema:
 *   observations -> extractions -> claims -> businesses, contacts, contact_business_links, licenses
 */
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'
import { cleanDate, normalizeLicense, normalizeName, normalizePhone, openDb, sha256, storeObservationBlob, syncStateSources, uuid } from './db.mjs'

const PHONE_RE = /(?:\(?(\d{3})\)?[\s.-]*(\d{3})[\s.-]*(\d{4}))/
const ZIP_RE = /\b(1[0-4]\d{3}|0[0-9]\d{3})\b/
const LIC_RE = /\b((?:ELEC|PLMB|PLUM|HVAC|HIC|GC|ME|MP|EL|PL|M|C|E|P|L|LIC)[\s#-]*\d{2,7}(?:-\d{1,5})?|\d{4}-\d{2,4})\b/i
const HEADER_SKIP_RE = /^(page\s+\d+|===\s*page|license\s*(holder|number|#|type|date)|last\s*name|first\s*name|company|business|name\s+address|phone|city\s*,?\s*state|active\s+master|licensed\s+(electrician|plumber|contractor)|class\s+[a-z0-9]|all\s+electrical|note:|updated|effective|disclaimer|copyright|town\s+of|city\s+of|county\s+of|\d{1,2}\/\d{1,2}\/\d{2,4}\s+copy)/i

// Explicit direct PDF/XLSX/HTML fetch targets mapped to each NY source ID
const ROSTER_TARGETS = [
  // Direct PDFs
  { id: 'ny-albany-albany-electricians', kind: 'pdf', city: 'Albany', trade: 'electrical', label: 'Class A Electrician' },
  { id: 'ny-albany-albany-plumbers', kind: 'pdf', city: 'Albany', trade: 'plumbing', label: 'Master Plumber' },
  { id: 'ny-chautauqua-jamestown-electricians-class-i', kind: 'pdf', city: 'Jamestown', trade: 'electrical', label: 'Class I Electrician' },
  { id: 'ny-chautauqua-jamestown-electricians-class-ii', kind: 'pdf', city: 'Jamestown', trade: 'electrical', label: 'Class II Electrician' },
  { id: 'ny-dutchess-poughkeepsie-electricians', kind: 'pdf', city: 'Poughkeepsie', trade: 'electrical', label: 'Licensed Electrician' },
  { id: 'ny-erie-cheektowaga-plumbers', kind: 'pdf', city: 'Cheektowaga', trade: 'plumbing', label: 'Master Plumber' },
  { id: 'ny-erie-lackawanna-electricians', kind: 'pdf', city: 'Lackawanna', trade: 'electrical', label: 'Master Electrician' },
  { id: 'ny-erie-lackawanna-plumbers', kind: 'pdf', city: 'Lackawanna', trade: 'plumbing', label: 'Master Plumber' },
  { id: 'ny-erie-orchard-park-electricians', kind: 'pdf', city: 'Orchard Park', trade: 'electrical', label: 'Licensed Electrician' },
  { id: 'ny-erie-tonawanda-city-plumbers', kind: 'pdf', city: 'Tonawanda', trade: 'plumbing', label: 'Licensed Plumber' },
  { id: 'ny-erie-west-seneca-plumbers', kind: 'pdf', city: 'West Seneca', trade: 'plumbing', label: 'Licensed Plumber' },
  { id: 'ny-fulton-gloversville-plumbers', kind: 'pdf', city: 'Gloversville', trade: 'plumbing', label: 'Master Plumber' },
  { id: 'ny-greene-master-electricians', kind: 'pdf', city: 'Catskill', trade: 'electrical', label: 'Master Electrician' },
  { id: 'ny-jefferson-watertown-plumbers', kind: 'pdf', city: 'Watertown', trade: 'plumbing', label: 'Master Plumber' },
  { id: 'ny-onondaga-syracuse-electricians', kind: 'pdf', city: 'Syracuse', trade: 'electrical', label: 'Electrical Contractor' },
  { id: 'ny-onondaga-syracuse-heating-and-cooling', kind: 'pdf', city: 'Syracuse', trade: 'hvac', label: 'HVAC Contractor' },
  { id: 'ny-orange-middletown-plumbers', kind: 'pdf', city: 'Middletown', trade: 'plumbing', label: 'Licensed Plumber' },
  { id: 'ny-orange-newburgh-plumbers', kind: 'pdf', city: 'Newburgh', trade: 'plumbing', label: 'Licensed Plumber' },
  { id: 'ny-orange-port-jervis-electricians-plumbers', kind: 'pdf', city: 'Port Jervis', trade: 'construction-trades', label: 'Licensed Electrician / Plumber' },
  { id: 'ny-rensselaer-troy-electricians', kind: 'pdf', city: 'Troy', trade: 'electrical', label: 'Licensed Electrician' },
  { id: 'ny-rensselaer-troy-plumbers', kind: 'pdf', city: 'Troy', trade: 'plumbing', label: 'Licensed Plumber' },
  { id: 'ny-schenectady-schenectady-plumbers', kind: 'pdf', city: 'Schenectady', trade: 'plumbing', label: 'Master Plumber' },
  { id: 'ny-sullivan-master-electricians', kind: 'pdf', city: 'Monticello', trade: 'electrical', label: 'Master Electrician' },
  // Direct XLSX (labeled pdf in YAML)
  { id: 'ny-schenectady-schenectady-electricians', kind: 'xlsx', city: 'Schenectady', trade: 'electrical', label: 'Licensed Electrician' },
  // Resolved child PDFs from parent pages
  { id: 'ny-ulster-licensee-list', kind: 'pdf', urlOverride: 'https://www.ulstercountyny.gov/files/assets/countysite/v/18/boards/electrical-licensing-board/documents/licensee-list.pdf', city: 'Kingston', trade: 'electrical', label: 'Master Electrician' },
  { id: 'ny-oneida-rome-plumbers', kind: 'pdf', urlOverride: 'https://romeny.gov/wp-content/uploads/2026/12/2026-Master-Plumbers-List-002.pdf', city: 'Rome', trade: 'plumbing', label: 'Master Plumber' },
  { id: 'ny-nassau-long-beach-contractor-lists', kind: 'pdf', urlOverride: 'https://www.longbeachny.gov/vertical/sites/%7BC3C1054A-3D3A-41B3-8896-814D00B86D2A%7D/uploads/LB_GC_2026-27.pdf', city: 'Long Beach', trade: 'general', label: 'General Contractor' },
  { id: 'ny-nassau-long-beach-contractor-lists', kind: 'pdf', urlOverride: 'https://www.longbeachny.gov/vertical/sites/%7BC3C1054A-3D3A-41B3-8896-814D00B86D2A%7D/uploads/LB_Plumbers_2026-27.pdf', city: 'Long Beach', trade: 'plumbing', label: 'Licensed Plumber' },
  { id: 'ny-nassau-long-beach-contractor-lists', kind: 'pdf', urlOverride: 'https://www.longbeachny.gov/vertical/sites/%7BC3C1054A-3D3A-41B3-8896-814D00B86D2A%7D/uploads/Electricans_2026-27.pdf', city: 'Long Beach', trade: 'electrical', label: 'Licensed Electrician' },
  { id: 'ny-ulster-kingston-plumbing-heating-gas', kind: 'pdf', urlOverride: 'https://kingston-ny.gov/filestorage/8463/10432/60164/2024_HEAT_CONTRACTORS.pdf', city: 'Kingston', trade: 'hvac', label: 'Heating Contractor' },
  { id: 'ny-ulster-kingston-plumbing-heating-gas', kind: 'pdf', urlOverride: 'https://kingston-ny.gov/filestorage/8463/10432/60164/2025_LICENSED_GAS_CONTRACTORS.pdf', city: 'Kingston', trade: 'gas', label: 'Licensed Gas Contractor' },
  // HTML tables
  { id: 'ny-onondaga-plumber-list', kind: 'html-onondaga', city: 'Syracuse', trade: 'plumbing', label: 'Licensed Master Plumber' },
  { id: 'ny-oneida-utica-electricians', kind: 'html-utica', city: 'Utica', trade: 'electrical', label: 'Master Electrician' },
]

function parseXlsxRows(buf) {
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  }
  if (eocd === -1) return []
  const cdCount = buf.readUInt16LE(eocd + 10)
  let offset = buf.readUInt32LE(eocd + 16)
  const entries = new Map()
  for (let i = 0; i < cdCount; i++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) break
    const method = buf.readUInt16LE(offset + 10)
    const compSize = buf.readUInt32LE(offset + 20)
    const nameLen = buf.readUInt16LE(offset + 28)
    const extraLen = buf.readUInt16LE(offset + 30)
    const commentLen = buf.readUInt16LE(offset + 32)
    const localOff = buf.readUInt32LE(offset + 42)
    const name = buf.subarray(offset + 46, offset + 46 + nameLen).toString('utf8')
    offset += 46 + nameLen + extraLen + commentLen
    const lNameLen = buf.readUInt16LE(localOff + 26)
    const lExtraLen = buf.readUInt16LE(localOff + 28)
    const dataStart = localOff + 30 + lNameLen + lExtraLen
    const raw = buf.subarray(dataStart, dataStart + compSize)
    if (name === 'xl/sharedStrings.xml' || name === 'xl/worksheets/sheet1.xml') {
      entries.set(name, method === 8 ? inflateRawSync(raw).toString('utf8') : raw.toString('utf8'))
    }
  }
  const ssXml = entries.get('xl/sharedStrings.xml') ?? ''
  const shared = [...ssXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m =>
    [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t => t[1]).join(''),
  )
  const sheetXml = entries.get('xl/worksheets/sheet1.xml') ?? ''
  const rows = []
  for (const rowMatch of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const vals = []
    for (const cMatch of rowMatch[1].matchAll(/<c\b([^>]*)>(?:[\s\S]*?<v>([^<]*)<\/v>)?[\s\S]*?<\/c>/g)) {
      const attrs = cMatch[1]
      const rawVal = cMatch[2]
      if (rawVal === undefined) continue
      const val = /t="s"/.test(attrs) ? shared[Number(rawVal)] : rawVal
      if (val && val.trim()) vals.push(val.trim())
    }
    if (vals.length >= 2) rows.push(vals)
  }
  return rows
}

function parsePdfLines(text, defaultCity) {
  const records = []
  let page = 0
  const lines = text.split(/\r?\n/)
  for (let idx = 0; idx < lines.length; idx++) {
    const raw = lines[idx].replace(/\s+/g, ' ').trim()
    const pgM = raw.match(/^=== PAGE (\d+) ===$/)
    if (pgM) { page = Number(pgM[1]); continue }
    if (raw.length < 6 || HEADER_SKIP_RE.test(raw)) continue
    if (/^[\d\s\-./()]+$/.test(raw)) continue

    const phoneM = raw.match(PHONE_RE)
    const phone = phoneM ? normalizePhone(phoneM[0]) : null
    const licM = raw.match(LIC_RE)
    const licNum = licM ? licM[1].replace(/\s+/g, '').replace(/^#/, '') : null
    const zipM = raw.match(ZIP_RE)
    const zip = zipM ? zipM[1] : null

    // Only accept lines that look like real licensee entries (have a phone OR license # OR "Last, First" pattern OR business suffix)
    const hasBizSuffix = /\b(llc|inc|corp|electric|plumbing|heating|hvac|contracting|construction|mechanical|services|co\.|ltd|sons|bros)\b/i.test(raw)
    const hasPersonComma = /^[A-Z][a-zA-Z'-]+,\s+[A-Z][a-zA-Z.' -]{1,25}/.test(raw)
    if (!phone && !licNum && !hasBizSuffix && !hasPersonComma) continue

    // Extract clean business / contact name
    let nameCandidate = raw
    if (phoneM) {
      const afterPhone = raw.slice(phoneM.index + phoneM[0].length).replace(/^\s*[-|/,]?\s*/, '').trim()
      const beforePhone = raw.slice(0, phoneM.index).trim()
      // If a company name sits right after phone (like Albany), prefer it!
      if (afterPhone.length >= 4 && !/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(afterPhone) && /[a-zA-Z]{3,}/.test(afterPhone)) {
        nameCandidate = afterPhone.replace(/\s+\d{1,2}\/\d{1,2}\/\d{2,4}.*$/, '').trim()
      } else {
        nameCandidate = beforePhone
      }
    }
    if (licM) nameCandidate = nameCandidate.replace(licM[0], ' ').trim()
    nameCandidate = nameCandidate.replace(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, ' ').replace(/\bNY\s+\d{5}(?:-\d{4})?\b/gi, ' ').replace(/\s+/g, ' ').replace(/^[\s\-:,|]+|[\s\-:,|]+$/g, '').trim()
    // Trim street addresses from the tail if very long
    if (nameCandidate.length > 72) nameCandidate = nameCandidate.slice(0, 72).trim()
    if (nameCandidate.length < 3 || !/[a-zA-Z]{2,}/.test(nameCandidate)) continue

    let contactName = null
    if (hasPersonComma) {
      const m = raw.match(/^([A-Z][a-zA-Z'-]+,\s+[A-Z][a-zA-Z.' -]{1,25})/)
      if (m && m[1].trim() !== nameCandidate) contactName = m[1].trim()
    }

    records.push({
      page,
      line: idx + 1,
      raw,
      businessName: nameCandidate,
      contactName,
      licenseNumber: licNum || `PDF-${sha256(`${nameCandidate}|${phone || ''}`).slice(0, 10).toUpperCase()}`,
      phone,
      city: defaultCity,
      zip,
    })
  }
  return records
}

function parseOnondagaHtml(html) {
  const out = []
  let rowIdx = 0
  for (const m of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    rowIdx++
    const cells = [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => c[1].replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#038;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean)
    if (cells.length < 2) continue
    const name = cells[0]
    const phone = normalizePhone(cells.find(c => PHONE_RE.test(c)))
    if (!name || name.length < 3 || HEADER_SKIP_RE.test(name)) continue
    out.push({
      page: 1,
      line: rowIdx,
      raw: cells.join(' | '),
      businessName: name,
      contactName: null,
      licenseNumber: `ONON-${sha256(`${name}|${phone || ''}`).slice(0, 10).toUpperCase()}`,
      phone,
      city: 'Syracuse',
      zip: null,
    })
  }
  return out
}

function parseUticaHtml(html) {
  const out = []
  let idx = 0
  for (const m of html.matchAll(/([A-Z][A-Z.' -]{3,45})\s*\(Lic\s*#\s*([0-9A-Z-]+)\)/gi)) {
    idx++
    const name = m[1].replace(/\s+/g, ' ').trim()
    const lic = m[2].trim()
    if (name.length < 4) continue
    out.push({
      page: 1,
      line: idx,
      raw: m[0],
      businessName: name,
      contactName: name,
      licenseNumber: lic,
      phone: null,
      city: 'Utica',
      zip: null,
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
  const { db, dbPath } = openDb()
  console.log(`Using D1/SQLite database: ${dbPath}`)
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
    insBiz: db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, primary_phone, city, state, zip, trades_json, jurisdictions_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'NY', ?, ?, ?, ?, ?)`),
    updBiz: db.prepare(`UPDATE businesses SET primary_phone=COALESCE(primary_phone, ?), trades_json=?, jurisdictions_json=?, updated_at=? WHERE id=?`),
    findContact: db.prepare(`SELECT id FROM contacts WHERE normalized_name=? LIMIT 1`),
    insContact: db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, primary_phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`),
    upsertLink: db.prepare(`INSERT INTO contact_business_links (id, contact_id, business_id, role, active, supporting_claim_id, first_seen_at, last_seen_at) VALUES (?, ?, ?, 'master_tradesperson', 1, ?, ?, ?) ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at=excluded.last_seen_at`),
    upsertLic: db.prepare(`INSERT INTO licenses (id, business_id, contact_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, last_verified_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?) ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET business_id=COALESCE(excluded.business_id, licenses.business_id), last_verified_at=excluded.last_verified_at`),
  }

  let totalAdded = 0
  for (const target of ROSTER_TARGETS) {
    const src = byId.get(target.id)
    if (!src) { console.warn(`Missing source ${target.id}`); continue }
    const fetchUrl = target.urlOverride || src.url
    const runId = uuid()
    stmts.startRun.run(runId, src.id, new Date().toISOString())

    try {
      const res = await fetch(fetchUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LegitCrews/1.0)' }, signal: AbortSignal.timeout(20000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const buf = Buffer.from(await res.arrayBuffer())
      const ext = target.kind === 'pdf' ? 'pdf' : target.kind === 'xlsx' ? 'xlsx' : 'html'
      const blob = storeObservationBlob(buf, ext)

      if (stmts.findObs.get(src.id, blob.hash)) {
        stmts.finishRun.run(new Date().toISOString(), 'skipped_unchanged', 0, 0, 0, null, runId)
        console.log(`  [SKIP] ${src.id} (unchanged)`)
        continue
      }

      let records = []
      let extractorName = 'pdfkit-ny-v1'
      let conf = 0.85

      if (target.kind === 'pdf') {
        if (buf.subarray(0, 4).toString() !== '%PDF') throw new Error('Response is not a PDF')
        const tmp = `/tmp/ny-${blob.hash.slice(0, 12)}.pdf`
        writeFileSync(tmp, buf)
        const text = execFileSync('/tmp/pdftext', [tmp], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
        records = parsePdfLines(text, target.city)
      } else if (target.kind === 'xlsx') {
        extractorName = 'xlsx-ny-v1'
        conf = 0.92
        const rows = parseXlsxRows(buf)
        records = rows.slice(1).map((vals, i) => {
          const line = vals.join(' ')
          const phoneM = line.match(PHONE_RE)
          const licM = line.match(LIC_RE)
          const bname = vals.find(v => /[a-zA-Z]{3,}/.test(v) && !PHONE_RE.test(v)) || vals[0]
          return {
            page: 1,
            line: i + 2,
            raw: line,
            businessName: bname.slice(0, 72),
            contactName: null,
            licenseNumber: licM ? licM[1].replace(/\s+/g, '') : `XLSX-${sha256(line).slice(0, 10).toUpperCase()}`,
            phone: phoneM ? normalizePhone(phoneM[0]) : null,
            city: target.city,
            zip: (line.match(ZIP_RE) || [])[1] || null,
          }
        }).filter(r => r.businessName && !HEADER_SKIP_RE.test(r.businessName))
      } else if (target.kind === 'html-onondaga') {
        extractorName = 'html-onondaga-v1'
        conf = 0.95
        records = parseOnondagaHtml(buf.toString('utf8'))
      } else if (target.kind === 'html-utica') {
        extractorName = 'html-utica-v1'
        conf = 0.95
        records = parseUticaHtml(buf.toString('utf8'))
      }

      const now = new Date().toISOString()
      const obsId = uuid()
      let claimCount = 0

      db.exec('BEGIN')
      try {
        stmts.insObs.run(obsId, src.id, runId, src.jurisdictionPath, fetchUrl, res.url, res.status, res.headers.get('content-type') || '', blob.hash, blob.byteSize, blob.storageUri, now)

        for (const r of records) {
          const normBiz = normalizeName(r.businessName)
          const normLic = normalizeLicense(r.licenseNumber)
          if (!normBiz || !normLic) continue

          const payloadJson = JSON.stringify(r)
          const extId = uuid()
          stmts.insExt.run(extId, obsId, extractorName, JSON.stringify({ page: r.page, line: r.line }), sha256(payloadJson), payloadJson, conf, now)

          let biz = stmts.findBizByNorm.get(normBiz)
          let bizId
          if (biz) {
            bizId = biz.id
            stmts.updBiz.run(r.phone || null, mergeJsonArray(biz.trades_json, [target.trade]), mergeJsonArray(biz.jurisdictions_json, [src.jurisdictionPath]), now, bizId)
          } else {
            bizId = uuid()
            stmts.insBiz.run(bizId, r.businessName, normBiz, r.phone || null, r.city, r.zip || null, JSON.stringify([target.trade]), JSON.stringify([src.jurisdictionPath]), now, now)
          }
          stmts.insClaim.run(uuid(), extId, obsId, 'business', bizId, 'legal_name', r.businessName, conf, now); claimCount++
          if (r.phone) { stmts.insClaim.run(uuid(), extId, obsId, 'business', bizId, 'phone', r.phone, conf, now); claimCount++ }

          let contactId = null
          if (r.contactName) {
            const normC = normalizeName(r.contactName)
            if (normC) {
              const exC = stmts.findContact.get(normC)
              contactId = exC ? exC.id : uuid()
              if (!exC) stmts.insContact.run(contactId, r.contactName, normC, r.phone || null, now, now)
              const cClaim = uuid()
              stmts.insClaim.run(cClaim, extId, obsId, 'contact', contactId, 'full_name', r.contactName, conf, now); claimCount++
              stmts.upsertLink.run(uuid(), contactId, bizId, cClaim, now, now)
            }
          }

          const licId = uuid()
          stmts.upsertLic.run(licId, bizId, contactId, src.jurisdictionPath, src.id, r.licenseNumber, normLic, target.label, JSON.stringify([target.trade]), now)
          stmts.insClaim.run(uuid(), extId, obsId, 'license', licId, 'license_status', 'Active', conf, now); claimCount++
        }
        db.exec('COMMIT')
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }

      stmts.finishRun.run(new Date().toISOString(), 'succeeded', 1, records.length, claimCount, null, runId)
      totalAdded += records.length
      console.log(`  [OK] ${src.id} (${target.label}): ${records.length} pros -> ${claimCount} claims`)
    } catch (err) {
      stmts.finishRun.run(new Date().toISOString(), 'failed', 0, 0, 0, err.message, runId)
      console.error(`  [ERR] ${src.id}: ${err.message}`)
    }
  }

  console.log(`\nTotal NY PDF/XLSX/HTML roster records ingested: ${totalAdded.toLocaleString('en-US')}`)
  console.log('\n=== Local D1 Totals after Tier 2/3 ===')
  for (const tbl of ['observations', 'extractions', 'claims', 'businesses', 'contacts', 'contact_business_links', 'licenses', 'permits']) {
    const { n } = db.prepare(`SELECT COUNT(*) AS n FROM ${tbl}`).get()
    console.log(`  ${tbl.padEnd(24)} ${n.toLocaleString('en-US')}`)
  }
}

await run()
