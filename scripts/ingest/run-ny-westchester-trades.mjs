#!/usr/bin/env node
/**
 * Westchester County Trade Licenses Scraper (Master Electricians & Master Plumbers)
 * Source: https://tradelicenses.westchestercountyny.gov/TradeLicenses/
 * Sweeps A-Z by last name ("Starts With") for all 4 license types:
 *   E = Master Electrician License
 *   C = Countywide Master Plumber License
 *   R = Restricted Master Plumber License
 *   J = Journey Level Plumbing Certificate
 */
import { cleanDate, normalizeLicense, normalizeName, normalizePhone, openDb, sha256, storeObservationBlob, syncStateSources, uuid } from './db.mjs'

const URL = 'https://tradelicenses.westchestercountyny.gov/TradeLicenses/'
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'

const LICENSE_TYPES = [
  { code: 'E', label: 'Master Electrician License', trade: 'electrical' },
  { code: 'C', label: 'Countywide Master Plumber License', trade: 'plumbing' },
  { code: 'R', label: 'Restricted Master Plumber License', trade: 'plumbing' },
  { code: 'J', label: 'Journey Level Plumbing Certificate', trade: 'plumbing' },
]

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const decodeHtml = s => String(s || '')
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&nbsp;/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

function extractField(html, name) {
  const m = html.match(new RegExp(`name="${name}"[^>]*value="([^"]*)"`, 'i'))
    || html.match(new RegExp(`id="${name}"[^>]*value="([^"]*)"`, 'i'))
  return m ? m[1] : ''
}

function parseRows(html, fallbackType) {
  const records = []
  // ASP.NET GridView rows have 5 <td> cells:
  // [0] "Last First"  [1] "Company<br>Street<br>City, ST ZIP"  [2] Phone  [3] ExpDate  [4] "License Type, License#123"
  for (const m of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const tr = m[1]
    if (tr.includes('<th')) continue
    const rawCells = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => c[1])
    if (rawCells.length < 5) continue
    const licCell = decodeHtml(rawCells[4])
    const licMatch = licCell.match(/License#\s*([A-Za-z0-9-]+)/i)
    if (!licMatch) continue

    const personRaw = decodeHtml(rawCells[0])
    // Split company / address lines on <br>
    const compLines = rawCells[1].split(/<br\s*\/?>/i).map(decodeHtml).filter(Boolean)
    const company = compLines[0] || ''
    const phone = decodeHtml(rawCells[2])
    const expRaw = decodeHtml(rawCells[3])

    const licNumber = licMatch[1].trim()
    const licType = licCell.replace(/,?\s*License#.*$/i, '').trim() || fallbackType.label
    const trade = /electr/i.test(licType) ? 'electrical' : /plumb/i.test(licType) ? 'plumbing' : fallbackType.trade

    // Reverse "Last First" -> "First Last" when 2 tokens
    const pTokens = personRaw.split(/\s+/).filter(Boolean)
    const person = pTokens.length === 2 ? `${pTokens[1]} ${pTokens[0]}` : personRaw
    const businessName = company || person
    if (!businessName) continue

    let address = null, city = null, state = 'NY', zip = null
    if (compLines.length >= 2) {
      const lastLine = compLines[compLines.length - 1]
      const csz = lastLine.match(/^(.+?),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)?$/i)
      if (csz) {
        city = csz[1].trim()
        state = csz[2].toUpperCase()
        zip = csz[3] || null
        if (compLines.length >= 3) address = compLines.slice(1, -1).join(', ')
      } else {
        address = compLines.slice(1).join(', ')
      }
    }

    records.push({
      businessName,
      contactName: person || null,
      address,
      city,
      state,
      zip,
      phone: normalizePhone(phone),
      expiresOn: cleanDate(expRaw),
      licenseNumber: licNumber,
      licenseType: licType,
      trade,
    })
  }
  return records
}

async function selectLicenseType(session, typeCode) {
  const form = new URLSearchParams({
    __EVENTTARGET: 'selLicenseTypeD',
    __EVENTARGUMENT: '',
    __LASTFOCUS: '',
    __VIEWSTATE: session.viewState,
    __VIEWSTATEGENERATOR: session.viewStateGen,
    __EVENTVALIDATION: session.eventVal,
    txtLastName: '',
    rblLastNameSearchType: '1',
    txtFirstName: '',
    txtCompany: '',
    rblCompanySearchType: '0',
    selTownD: '',
    selLicenseTypeD: typeCode,
    txtLicenseNo: '',
  })
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded', Cookie: session.cookie },
    body: form.toString(),
  })
  const html = await res.text()
  return {
    cookie: session.cookie,
    viewState: extractField(html, '__VIEWSTATE') || session.viewState,
    viewStateGen: extractField(html, '__VIEWSTATEGENERATOR') || session.viewStateGen,
    eventVal: extractField(html, '__EVENTVALIDATION') || session.eventVal,
  }
}

async function fetchSession() {
  const res = await fetch(URL, { headers: { 'User-Agent': UA } })
  if (!res.ok) throw new Error(`HTTP ${res.status} loading Westchester Trade Licenses`)
  const cookie = (res.headers.getSetCookie?.() || []).map(c => c.split(';')[0]).join('; ')
  const html = await res.text()
  return {
    cookie,
    viewState: extractField(html, '__VIEWSTATE'),
    viewStateGen: extractField(html, '__VIEWSTATEGENERATOR'),
    eventVal: extractField(html, '__EVENTVALIDATION'),
  }
}

async function searchBatch(session, typeCode, letter) {
  const form = new URLSearchParams({
    __EVENTTARGET: '',
    __EVENTARGUMENT: '',
    __LASTFOCUS: '',
    __VIEWSTATE: session.viewState,
    __VIEWSTATEGENERATOR: session.viewStateGen,
    __EVENTVALIDATION: session.eventVal,
    txtLastName: letter,
    rblLastNameSearchType: '1',
    txtFirstName: '',
    txtCompany: '',
    rblCompanySearchType: '0',
    selTownD: '',
    selLicenseTypeD: typeCode,
    txtLicenseNo: '',
    cmdSearch: 'Search',
  })
  const res = await fetch(URL, {
    method: 'POST',
    headers: {
      'User-Agent': UA,
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: session.cookie,
    },
    body: form.toString(),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${typeCode}/${letter}`)
  return res.text()
}

async function main() {
  const { db } = openDb()
  const sourceId = 'ny-westchester-trade-licenses'
  const jurisdiction = 'ny/westchester'
  const now = new Date().toISOString()

  syncStateSources(db, 'ny')
  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`).run(runId, sourceId, now)

  const session = await fetchSession()
  const dedup = new Map()

  for (const lt of LICENSE_TYPES) {
    let typeCount = 0
    const typeSession = await selectLicenseType(session, lt.code)
    for (const letter of LETTERS) {
      try {
        const html = await searchBatch(typeSession, lt.code, letter)
        const rows = parseRows(html, lt)
        for (const r of rows) {
          const key = `${r.trade}:${normalizeLicense(r.licenseNumber)}:${normalizeName(r.businessName)}`
          if (!dedup.has(key)) {
            dedup.set(key, r)
            typeCount++
          }
        }
      } catch (err) {
        console.warn(`  warn ${lt.code}/${letter}: ${err.message}`)
      }
    }
    console.log(`  [${lt.code}] ${lt.label}: ${typeCount} unique licenses`)
  }

  const allRecords = [...dedup.values()]
  console.log(`Total unique Westchester trade licenses scraped: ${allRecords.length}`)
  if (!allRecords.length) return

  const rawJson = JSON.stringify(allRecords)
  const blob = storeObservationBlob(Buffer.from(rawJson, 'utf8'), 'json')
  const obsId = uuid()

  const existingObs = db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`).get(sourceId, blob.hash)
  if (!existingObs) {
    db.prepare(`
      INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at)
      VALUES (?, ?, ?, ?, 'license_source', ?, ?, 200, 'application/json', ?, ?, ?, ?)
    `).run(obsId, sourceId, runId, jurisdiction, URL, URL, blob.hash, blob.byteSize, blob.storageUri, now)
  }

  const findBiz = db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name = ? LIMIT 1`)
  const insertBiz = db.prepare(`
    INSERT INTO businesses (id, legal_name, normalized_name, primary_phone, hq_address, city, state, zip, trades_json, jurisdictions_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const updateBiz = db.prepare(`
    UPDATE businesses
    SET primary_phone = COALESCE(primary_phone, ?),
        hq_address = COALESCE(hq_address, ?),
        city = COALESCE(city, ?),
        zip = COALESCE(zip, ?),
        trades_json = ?,
        jurisdictions_json = ?,
        updated_at = ?
    WHERE id = ?
  `)
  const findContact = db.prepare(`SELECT id FROM contacts WHERE normalized_name = ? LIMIT 1`)
  const insertContact = db.prepare(`
    INSERT INTO contacts (id, full_name, normalized_name, primary_phone, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  const linkContact = db.prepare(`
    INSERT INTO contact_business_links (id, contact_id, business_id, role, active, first_seen_at, last_seen_at)
    VALUES (?, ?, ?, 'master_tradesperson', 1, ?, ?)
    ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at = excluded.last_seen_at
  `)
  const upsertLic = db.prepare(`
    INSERT INTO licenses (id, business_id, contact_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, expires_on, last_verified_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?, ?)
    ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET
      business_id = COALESCE(excluded.business_id, licenses.business_id),
      license_type = excluded.license_type,
      trades_json = excluded.trades_json,
      expires_on = COALESCE(excluded.expires_on, licenses.expires_on),
      last_verified_at = excluded.last_verified_at
  `)

  let bizInserted = 0, bizUpdated = 0, licUpserted = 0
  db.exec('BEGIN')
  try {
    for (const r of allRecords) {
      const normName = normalizeName(r.businessName)
      const normLic = normalizeLicense(r.licenseNumber)
      if (!normName || !normLic) continue

      let biz = findBiz.get(normName)
      let bizId
      if (!biz) {
        bizId = uuid()
        insertBiz.run(
          bizId, r.businessName, normName, r.phone, r.address, r.city, r.state || 'NY', r.zip,
          JSON.stringify([r.trade]), JSON.stringify([jurisdiction]), now, now
        )
        bizInserted++
      } else {
        bizId = biz.id
        const trades = [...new Set([...JSON.parse(biz.trades_json || '[]'), r.trade])]
        const jurs = [...new Set([...JSON.parse(biz.jurisdictions_json || '[]'), jurisdiction])]
        updateBiz.run(r.phone, r.address, r.city, r.zip, JSON.stringify(trades), JSON.stringify(jurs), now, bizId)
        bizUpdated++
      }

      let contactId = null
      if (r.contactName) {
        const normPerson = normalizeName(r.contactName)
        if (normPerson) {
          const existing = findContact.get(normPerson)
          if (existing) contactId = existing.id
          else {
            contactId = uuid()
            insertContact.run(contactId, r.contactName, normPerson, r.phone, now, now)
          }
          linkContact.run(uuid(), contactId, bizId, now, now)
        }
      }

      upsertLic.run(
        uuid(), bizId, contactId, jurisdiction, sourceId, r.licenseNumber, normLic,
        r.licenseType, JSON.stringify([r.trade]), r.expiresOn, now
      )
      licUpserted++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  console.log(`Westchester Trades ingested: ${licUpserted} licenses (${bizInserted} new businesses, ${bizUpdated} enriched)`)
}

main().catch(err => { console.error(err); process.exit(1) })
