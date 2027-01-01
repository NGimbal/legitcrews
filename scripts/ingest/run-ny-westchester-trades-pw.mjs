#!/usr/bin/env node
/**
 * Westchester County Trade Licenses Full Playwright Scraper
 * Source: https://tradelicenses.westchestercountyny.gov/TradeLicenses/
 * Clicks through every pagination page for all 4 license types:
 *   E = Master Electrician License (6 pages)
 *   C = Countywide Master Plumber License (4 pages)
 *   R = Restricted Master Plumber License (1 page)
 *   J = Journey Level Plumbing Certificate (2 pages)
 */
import { chromium } from 'playwright-core'
import { cleanDate, normalizeLicense, normalizeName, normalizePhone, openDb, storeObservationBlob, syncStateSources, uuid } from './db.mjs'

const URL = 'https://tradelicenses.westchestercountyny.gov/TradeLicenses/'
const SOURCE_ID = 'ny-westchester-trade-licenses'
const JUR = 'ny/westchester'

const LICENSE_TYPES = [
  { code: 'E', label: 'Master Electrician License', trade: 'electrical' },
  { code: 'C', label: 'Countywide Master Plumber License', trade: 'plumbing' },
  { code: 'R', label: 'Restricted Master Plumber License', trade: 'plumbing' },
  { code: 'J', label: 'Journey Level Plumbing Certificate', trade: 'plumbing' },
]

async function extractTableRows(page, fallbackType) {
  return page.evaluate((fb) => {
    const out = []
    for (const tr of document.querySelectorAll('tr')) {
      const tds = [...tr.querySelectorAll(':scope > td')]
      if (tds.length < 5) continue
      const licCell = (tds[4]?.innerText || '').trim()
      const licMatch = licCell.match(/License#\s*([A-Za-z0-9-]+)/i)
      if (!licMatch) continue
      const personRaw = (tds[0]?.innerText || '').replace(/\s+/g, ' ').trim()
      const compLines = (tds[1]?.innerText || '').split(/\n+/).map(s => s.trim()).filter(Boolean)
      const phone = (tds[2]?.innerText || '').trim()
      const expRaw = (tds[3]?.innerText || '').trim()
      out.push({
        personRaw,
        compLines,
        phone,
        expRaw,
        licNumber: licMatch[1].trim(),
        licType: licCell.replace(/,?\s*License#.*$/i, '').trim() || fb.label,
        fallbackTrade: fb.trade,
      })
    }
    return out
  }, fallbackType)
}

function normalizeRow(raw) {
  const pTokens = raw.personRaw.split(/\s+/).filter(Boolean)
  const person = pTokens.length === 2 ? `${pTokens[1]} ${pTokens[0]}` : raw.personRaw
  const compClean = (raw.compLines[0] || '').replace(/^,\s*-\s*$/, '').trim()
  const businessName = compClean && compClean !== ',' && compClean !== '-' ? compClean : person
  if (!businessName) return null

  let address = null, city = null, state = 'NY', zip = null
  if (raw.compLines.length >= 2) {
    const lastLine = raw.compLines[raw.compLines.length - 1]
    const csz = lastLine.match(/^(.+?),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)?$/i)
    if (csz) {
      city = csz[1].trim()
      state = csz[2].toUpperCase()
      zip = csz[3] || null
      if (raw.compLines.length >= 3) address = raw.compLines.slice(1, -1).join(', ')
    } else if (lastLine !== ', -' && lastLine !== ',') {
      address = raw.compLines.slice(1).join(', ')
    }
  }

  const trade = /electr/i.test(raw.licType) ? 'electrical' : /plumb/i.test(raw.licType) ? 'plumbing' : raw.fallbackTrade
  return {
    businessName,
    contactName: person || null,
    address,
    city,
    state,
    zip,
    phone: normalizePhone(raw.phone),
    expiresOn: cleanDate(raw.expRaw),
    licenseNumber: raw.licNumber,
    licenseType: raw.licType,
    trade,
  }
}

async function main() {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  })
  const ctx = await browser.newContext()
  const page = await ctx.newPage()

  const dedup = new Map()
  for (const lt of LICENSE_TYPES) {
    await page.goto(URL, { waitUntil: 'networkidle', timeout: 30000 })
    await Promise.all([
      page.waitForLoadState('networkidle').catch(() => {}),
      page.selectOption('#selLicenseTypeD', lt.code),
    ])
    await page.waitForTimeout(400)
    await Promise.all([
      page.waitForLoadState('networkidle').catch(() => {}),
      page.click('#cmdSearch'),
    ])
    await page.waitForTimeout(400)

    let typeTotal = 0
    const collect = async () => {
      const rows = await extractTableRows(page, lt)
      for (const raw of rows) {
        const r = normalizeRow(raw)
        if (!r) continue
        const key = `${r.trade}:${normalizeLicense(r.licenseNumber)}:${normalizeName(r.businessName)}`
        if (!dedup.has(key)) {
          dedup.set(key, r)
          typeTotal++
        }
      }
      return rows.length
    }

    await collect()
    // Paginate through Pages: 2, 3, 4, ...
    for (let p = 2; p <= 20; p++) {
      const link = page.locator(`a[href*="__doPostBack"][href*="Page$${p}"]`).first()
      if ((await link.count()) === 0) break
      await Promise.all([
        page.waitForLoadState('networkidle').catch(() => {}),
        link.click(),
      ])
      await page.waitForTimeout(400)
      await collect()
    }
    console.log(`  [${lt.code}] ${lt.label}: ${typeTotal} unique licenses`)
  }
  await browser.close()

  const allRecords = [...dedup.values()]
  console.log(`Total unique Westchester Trade Licenses scraped: ${allRecords.length}`)
  if (!allRecords.length) return

  const { db } = openDb()
  syncStateSources(db, 'ny')
  const now = new Date().toISOString()
  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`).run(runId, SOURCE_ID, now)

  const rawJson = JSON.stringify(allRecords)
  const blob = storeObservationBlob(Buffer.from(rawJson, 'utf8'), 'json')
  if (!db.prepare(`SELECT id FROM observations WHERE source_id=? AND content_sha256=? LIMIT 1`).get(SOURCE_ID, blob.hash)) {
    db.prepare(`
      INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at)
      VALUES (?, ?, ?, ?, 'license_source', ?, ?, 200, 'application/json', ?, ?, ?, ?)
    `).run(uuid(), SOURCE_ID, runId, JUR, URL, URL, blob.hash, blob.byteSize, blob.storageUri, now)
  }

  const findBiz = db.prepare(`SELECT id, trades_json, jurisdictions_json FROM businesses WHERE normalized_name=? AND state=? LIMIT 1`)
  const insBiz = db.prepare(`INSERT INTO businesses (id, legal_name, normalized_name, primary_phone, hq_address, city, state, zip, trades_json, jurisdictions_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const updBiz = db.prepare(`UPDATE businesses SET primary_phone=COALESCE(primary_phone, ?), hq_address=COALESCE(hq_address, ?), city=COALESCE(city, ?), zip=COALESCE(zip, ?), trades_json=?, jurisdictions_json=?, updated_at=? WHERE id=?`)
  const findContact = db.prepare(`SELECT id FROM contacts WHERE normalized_name=? LIMIT 1`)
  const insContact = db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, primary_phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`)
  const linkContact = db.prepare(`INSERT INTO contact_business_links (id, contact_id, business_id, role, active, first_seen_at, last_seen_at) VALUES (?, ?, ?, 'master_tradesperson', 1, ?, ?) ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at=excluded.last_seen_at`)
  const upsertLic = db.prepare(`
    INSERT INTO licenses (id, business_id, contact_id, jurisdiction_path, source_id, license_number, normalized_license_number, license_type, trades_json, status, expires_on, last_verified_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?, ?)
    ON CONFLICT(jurisdiction_path, source_id, normalized_license_number) DO UPDATE SET
      business_id=COALESCE(excluded.business_id, licenses.business_id),
      license_type=excluded.license_type,
      trades_json=excluded.trades_json,
      expires_on=COALESCE(excluded.expires_on, licenses.expires_on),
      last_verified_at=excluded.last_verified_at
  `)

  let inserted = 0, updated = 0, lics = 0
  db.exec('BEGIN')
  try {
    for (const r of allRecords) {
      const normBiz = normalizeName(r.businessName)
      const normLic = normalizeLicense(`${r.trade === 'electrical' ? 'E' : 'P'}-${r.licenseNumber}`)
      if (!normBiz || !normLic) continue
      const st = r.state || 'NY'
      let biz = findBiz.get(normBiz, st)
      let bizId
      if (!biz) {
        bizId = uuid()
        insBiz.run(bizId, r.businessName, normBiz, r.phone, r.address, r.city, st, r.zip, JSON.stringify([r.trade]), JSON.stringify([JUR]), now, now)
        inserted++
      } else {
        bizId = biz.id
        const trades = [...new Set([...JSON.parse(biz.trades_json || '[]'), r.trade])].sort()
        const jurs = [...new Set([...JSON.parse(biz.jurisdictions_json || '[]'), JUR])].sort()
        updBiz.run(r.phone, r.address, r.city, r.zip, JSON.stringify(trades), JSON.stringify(jurs), now, bizId)
        updated++
      }
      let contactId = null
      if (r.contactName) {
        const nc = normalizeName(r.contactName)
        if (nc) {
          const ex = findContact.get(nc)
          contactId = ex ? ex.id : uuid()
          if (!ex) insContact.run(contactId, r.contactName, nc, r.phone, now, now)
          linkContact.run(uuid(), contactId, bizId, now, now)
        }
      }
      upsertLic.run(uuid(), bizId, contactId, JUR, SOURCE_ID, r.licenseNumber, normLic, r.licenseType, JSON.stringify([r.trade]), r.expiresOn, now)
      lics++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=1, extractions_count=? WHERE id=?`).run(new Date().toISOString(), lics, runId)
  console.log(`Westchester Trades ingested: ${lics} licenses (${inserted} new businesses, ${updated} enriched)`)
}

main().catch(err => { console.error(err); process.exit(1) })
