#!/usr/bin/env node
/**
 * Ingest high-impact NY Coverage Scorecard candidates:
 * 1. Buffalo Licensed Contractors (4 Socrata feeds: Home Improvement, General, Handyman, Light Commercial)
 * 2. NYSDOL Statewide Elevator Contractor Licenses (jrac-r9vc) & Temporary Elevator Mechanics (f2ea-9n3x)
 */
import { cleanDate, openDb, syncStateSources } from './db.mjs'
import { ingestNormalizedLicenses } from './pipeline.mjs'

const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'

const cleanPhone = raw => {
  const d = String(raw || '').replace(/\D+/g, '')
  if (d.length === 11 && d.startsWith('1')) return d.slice(1)
  return d.length === 10 ? d : null
}

async function fetchSocrata(url) {
  const out = []
  for (let offset = 0; offset < 50000; offset += 5000) {
    const res = await fetch(`${url}?$limit=5000&$offset=${offset}&$order=:id`, { headers: { 'User-Agent': UA } })
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
    const data = await res.json()
    if (!Array.isArray(data) || !data.length) break
    out.push(...data)
    if (data.length < 5000) break
  }
  return out
}

const BUFFALO_FEEDS = [
  {
    sourceId: 'ny-erie-buffalo-home-improvement-contractors',
    url: 'https://data.buffalony.gov/resource/82ax-y94t.json',
    prefix: 'BUF-HIC',
    trade: 'home-improvement',
    defaultType: 'Home Improvement Contractor',
  },
  {
    sourceId: 'ny-erie-buffalo-general-contractors',
    url: 'https://data.buffalony.gov/resource/xvzf-25bu.json',
    prefix: 'BUF-GC',
    trade: 'general',
    defaultType: 'General Contractor',
  },
  {
    sourceId: 'ny-erie-buffalo-handyman-contractors',
    url: 'https://data.buffalony.gov/resource/42hm-qgrm.json',
    prefix: 'BUF-HM',
    trade: 'home-improvement',
    defaultType: 'Handyman Contractor',
  },
  {
    sourceId: 'ny-erie-buffalo-light-commercial-contractors',
    url: 'https://data.buffalony.gov/resource/ix2a-ut7n.json',
    prefix: 'BUF-LC',
    trade: 'general',
    defaultType: 'Light Commercial Contractor',
  },
]

async function main() {
  const { db } = openDb()
  syncStateSources(db, 'ny')

  // 1. Buffalo 4 contractor license feeds
  for (const feed of BUFFALO_FEEDS) {
    const rows = await fetchSocrata(feed.url)
    const records = rows.map((r, i) => {
      const businessName = (r.businessname || r.applicant || '').trim()
      if (!businessName) return null
      const contactName = r.applicant && r.applicant.trim().toLowerCase() !== businessName.toLowerCase() ? r.applicant.trim() : null
      const slug = businessName.toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 20)
      const exp = cleanDate(r.expdate)
      const rawStatus = String(r.status || 'active').toLowerCase()
      const status = /expir|revok|cancel|suspend|inactive/.test(rawStatus) ? 'expired' : 'active'
      return {
        licenseNumber: `${feed.prefix}-${slug}`,
        licenseType: (r.description || r.category || feed.defaultType).trim(),
        businessName,
        contactName,
        status,
        expiresOn: exp,
        trades: [feed.trade],
        phone: cleanPhone(r.dayphn),
        city: 'Buffalo',
        state: 'NY',
        locator: { row: i, businessname: businessName },
      }
    }).filter(Boolean)

    const out = ingestNormalizedLicenses(db, {
      sourceId: feed.sourceId,
      jurisdictionPath: 'ny/erie/buffalo',
      url: feed.url,
      extractorName: 'buffalo-socrata-contractors-v1',
      records,
    })
    console.log(`${feed.sourceId} (${rows.length} rows):`, out)
    db.prepare(`UPDATE source_candidates SET status='promoted', reviewed_at=? WHERE url=?`).run(new Date().toISOString(), feed.url)
  }

  // 2. NYSDOL Elevator Contractor Licenses (jrac-r9vc)
  const elevCRows = await fetchSocrata('https://data.ny.gov/resource/jrac-r9vc.json')
  const elevCRecs = elevCRows.map((r, i) => {
    const businessName = (r.business_name || '').trim()
    const licNum = (r.license_number || '').trim()
    if (!businessName || !licNum) return null
    const rawStatus = String(r.license_status || 'active').toLowerCase()
    const status = /expir|revok|cancel|suspend|inactive/.test(rawStatus) ? 'expired' : 'active'
    return {
      licenseNumber: licNum,
      licenseType: (r.license_type || 'Elevator Contractor').trim(),
      businessName,
      status,
      issuedOn: cleanDate(r.issued_date),
      expiresOn: cleanDate(r.expiration_date),
      trades: ['elevator'],
      phone: cleanPhone(r.phone),
      address: r.address ? String(r.address).trim() : null,
      city: r.city ? String(r.city).trim() : null,
      state: r.state ? String(r.state).trim().toUpperCase().slice(0, 2) : 'NY',
      zip: r.zip_code ? String(r.zip_code).slice(0, 5) : null,
      locator: { row: i, license_number: licNum },
    }
  }).filter(Boolean)
  const elevCOut = ingestNormalizedLicenses(db, {
    sourceId: 'ny-statewide-elevator-contractors',
    jurisdictionPath: 'ny',
    url: 'https://data.ny.gov/resource/jrac-r9vc.json',
    extractorName: 'nysdol-elevator-contractors-v1',
    records: elevCRecs,
  })
  console.log(`ny-statewide-elevator-contractors (${elevCRows.length} rows):`, elevCOut)
  db.prepare(`UPDATE source_candidates SET status='promoted', reviewed_at=? WHERE url=?`).run(new Date().toISOString(), 'https://data.ny.gov/resource/jrac-r9vc.json')

  // 3. NYSDOL Temporary Elevator Mechanics (f2ea-9n3x)
  const elevMRows = await fetchSocrata('https://data.ny.gov/resource/f2ea-9n3x.json')
  const elevMRecs = elevMRows.map((r, i) => {
    const fullName = [r.first_name, r.last_name].filter(Boolean).join(' ').trim()
    const licNum = (r.licence_number || r.license_number || '').trim()
    if (!fullName || !licNum) return null
    const rawStatus = String(r.status || 'active').toLowerCase()
    const status = /expir|revok|cancel|suspend|inactive/.test(rawStatus) ? 'expired' : 'active'
    return {
      licenseNumber: licNum,
      licenseType: (r.license_type || 'Temporary Elevator Mechanic').trim(),
      businessName: fullName,
      contactName: fullName,
      status,
      issuedOn: cleanDate(r.issued_date),
      expiresOn: cleanDate(r.expiration_date),
      trades: ['elevator'],
      state: 'NY',
      locator: { row: i, licence_number: licNum },
    }
  }).filter(Boolean)
  const elevMOut = ingestNormalizedLicenses(db, {
    sourceId: 'ny-statewide-temp-elevator-mechanics',
    jurisdictionPath: 'ny',
    url: 'https://data.ny.gov/resource/f2ea-9n3x.json',
    extractorName: 'nysdol-temp-elevator-mechanics-v1',
    records: elevMRecs,
  })
  console.log(`ny-statewide-temp-elevator-mechanics (${elevMRows.length} rows):`, elevMOut)
  db.prepare(`UPDATE source_candidates SET status='promoted', reviewed_at=? WHERE url=?`).run(new Date().toISOString(), 'https://data.ny.gov/resource/f2ea-9n3x.json')

  // Mark i4jv-zkey as duplicate of already-ingested ny-statewide-public-work-registry
  db.prepare(`UPDATE source_candidates SET status='duplicate', notes='Already ingested via ny-statewide-public-work-registry', reviewed_at=? WHERE url=?`)
    .run(new Date().toISOString(), 'https://data.ny.gov/resource/i4jv-zkey.json')
}

main().catch(err => { console.error(err); process.exit(1) })
