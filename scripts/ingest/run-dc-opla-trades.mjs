#!/usr/bin/env node
/**
 * Washington, DC Board of Industrial Trades Ingestion (DLCP OPLA JSON API)
 * Ingests all Active Contractors and Master licensees across Electrical, Plumbing,
 * Gasfitting, Refrigeration/HVAC, and Elevator trades.
 * Independent government register (`register_origin_id = 'dc-dlcp-opla'`).
 */
import { cleanDate, openDb, syncStateSources } from './db.mjs'
import { ingestNormalizedLicenses, recordSourceCoverage } from './pipeline.mjs'

const OPLA_URL = 'https://govservices.dcra.dc.gov/oplaportal/Home/GetLicenseSearchDetailsByFilter'
const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'

const TARGET_TYPES = [
  ['Electrician Contractor', ['electrical'], 'company'],
  ['Electrician Contractor Specialist', ['electrical'], 'company'],
  ['Electrician Contractor Specialist - Low Voltage', ['electrical', 'low-voltage'], 'company'],
  ['Electrician Master', ['electrical'], 'individual'],
  ['Electrician Master Limited Low Voltage', ['electrical', 'low-voltage'], 'individual'],
  ['Electrician Master Specialist - Elevator', ['electrical', 'elevator'], 'individual'],
  ['Electrician Master Specialist - Maint & Rep', ['electrical'], 'individual'],
  ['Electrician Master Specialist - Sign', ['electrical'], 'individual'],
  ['Plumber Contractor', ['plumbing'], 'company'],
  ['Plumber/Gasfitter Contractor', ['plumbing', 'gas'], 'company'],
  ['Gasfitter Contractor', ['gas', 'plumbing'], 'company'],
  ['Plumber Master', ['plumbing'], 'individual'],
  ['Plumber/Gasfitter Master', ['plumbing', 'gas'], 'individual'],
  ['Gasfitter Master', ['gas', 'plumbing'], 'individual'],
  ['Refrig/Air Cond Contractor', ['hvac'], 'company'],
  ['Refrig/Air Cond Contractor LTD', ['hvac'], 'company'],
  ['Refrig/Air Cond Master Mechanic', ['hvac'], 'individual'],
  ['Refrig/Air Cond Master Mechanic LTD', ['hvac'], 'individual'],
  ['Elevator Contractor', ['elevator'], 'company'],
]

async function fetchTypeAll(licenseType) {
  const out = []
  const pageSize = 500
  for (let page = 1; page <= 40; page++) {
    const body = new URLSearchParams({
      licenseType,
      licenseNumber: '',
      licenseeName: '',
      licenseStatus: 'Active',
      searchBeginDate: '',
      searchEndDate: '',
      sortName: '',
      pageIndex: String(page),
      pageSize: String(pageSize),
      discipline: 'Industrial Trades',
    })
    let data
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(OPLA_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
          body,
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        data = await res.json()
        break
      } catch (err) {
        if (attempt === 2) throw err
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1)))
      }
    }
    const rows = data?.licenseSearchDetailsList || []
    if (!rows.length) break
    out.push(...rows)
    if (rows.length < pageSize || out.length >= Number(data?.recordCount || 0)) break
  }
  return out
}

function parseCityState(raw) {
  if (!raw) return { city: 'Washington', state: 'DC', zip: null }
  const s = String(raw).trim()
  const m = s.match(/^([^,]+),\s*([A-Z]{2})(?:\s+(\d{5}))?/i)
  if (m) return { city: m[1].trim(), state: m[2].toUpperCase(), zip: m[3] || null }
  return { city: s || 'Washington', state: 'DC', zip: null }
}

async function main() {
  const { db } = openDb()
  syncStateSources(db, 'dc')
  db.prepare(`UPDATE sources SET register_origin_id='dc-dlcp-opla', adapter_type='opla', lifecycle_status='active' WHERE id='dc-opla-industrial-trades'`).run()

  const records = []
  let totalFetched = 0
  for (const [licType, trades, defaultKind] of TARGET_TYPES) {
    const rows = await fetchTypeAll(licType)
    totalFetched += rows.length
    console.log(`  ${licType.padEnd(50)} -> ${rows.length} active`)
    for (const r of rows) {
      const name = String(r.licenseeName || '').replace(/\s+/g, ' ').trim()
      const num = String(r.licenseNumber || '').trim()
      if (!name || !num) continue
      const cs = parseCityState(r.cityState)
      const agency = String(r.affiliatedAgencyName || '').replace(/\s+/g, ' ').trim()
      records.push({
        businessName: defaultKind === 'company' ? name : (agency || name),
        contactName: defaultKind === 'individual' ? name : null,
        contactRole: defaultKind === 'individual' ? 'master_tradesperson' : null,
        address: r.stAddress ? String(r.stAddress).trim() : null,
        city: cs.city,
        state: cs.state,
        zip: cs.zip,
        licenseNumber: num,
        licenseType: String(r.licenseType || licType).trim(),
        trades,
        status: r.licenseStatus || 'Active',
        issuedOn: cleanDate(r.initialIssueDate || r.effectiveDate),
        expiresOn: cleanDate(r.licenseExpirationDate),
        entityKind: defaultKind === 'company' || agency ? 'company' : 'individual',
      })
    }
  }

  console.log(`\nIngesting ${records.length.toLocaleString('en-US')} active DC Industrial Trades licenses...`)
  const out = ingestNormalizedLicenses(db, {
    sourceId: 'dc-opla-industrial-trades',
    jurisdictionPath: 'dc',
    url: OPLA_URL,
    extractorName: 'dc-opla-trades-v1',
    records,
  })
  recordSourceCoverage(db, {
    sourceId: 'dc-opla-industrial-trades',
    jurisdictionPath: 'dc',
    records: 'licenses',
    sourceTotalRows: totalFetched,
    ingestedRows: out.licenses,
    isCompleteWindow: 1,
    knownGaps: 'Active Contractors and Master licensees from DC Board of Industrial Trades (Apprentices, Journeymen, and Steam/Operating Engineers excluded).',
  })
  console.log('DC OPLA Industrial Trades Result:', out)
  db.close()
}

main().catch(err => { console.error(err); process.exit(1) })
