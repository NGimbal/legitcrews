#!/usr/bin/env node
/**
 * 1. Re-classifies NYC DOB `construction-trades` licenses into specific trades
 *    (general, plumbing, electrical, fire-protection, hvac, elevator) and recomputes businesses.trades_json.
 * 2. Re-links unlicensed permit-holding businesses to licensed businesses in the same jurisdiction
 *    via (a) contact full_name match (e.g. Buffalo master plumbers/electricians) and
 *    (b) 20+ char normalized-name prefix match (e.g. NYC DOB 25-char truncated contractor names).
 */
import { openDb } from './db.mjs'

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

function run() {
  const { db } = openDb()

  // 1. Re-classify NYC DOB license trades_json
  const dobLics = db.prepare(`
    SELECT id, license_type, trades_json FROM licenses
    WHERE source_id = 'ny-new-york-city-construction-trade-licenses'
  `).all()
  const updLic = db.prepare(`UPDATE licenses SET trades_json = ? WHERE id = ?`)
  let licReclassified = 0

  db.exec('BEGIN')
  for (const r of dobLics) {
    const mapped = JSON.stringify(mapNycDobTrades(r.license_type))
    if (mapped !== r.trades_json) {
      updLic.run(mapped, r.id)
      licReclassified++
    }
  }
  db.exec('COMMIT')
  console.log(`Reclassified ${licReclassified.toLocaleString('en-US')} NYC DOB licenses into specific trades.`)

  // Recompute businesses.trades_json from all attached licenses for every business that has licenses
  const bizTrades = new Map()
  for (const r of db.prepare(`SELECT business_id, trades_json FROM licenses WHERE business_id IS NOT NULL`).all()) {
    let set = bizTrades.get(r.business_id)
    if (!set) { set = new Set(); bizTrades.set(r.business_id, set) }
    try {
      for (const t of JSON.parse(r.trades_json || '[]')) if (t) set.add(t)
    } catch {}
  }
  const updBizTrades = db.prepare(`UPDATE businesses SET trades_json = ? WHERE id = ?`)
  db.exec('BEGIN')
  for (const [bizId, set] of bizTrades) {
    updBizTrades.run(JSON.stringify([...set].sort()), bizId)
  }
  db.exec('COMMIT')
  console.log(`Recomputed businesses.trades_json for ${bizTrades.size.toLocaleString('en-US')} licensed businesses.`)

  // 2. Build lookup indexes of licensed businesses by jurisdiction:
  //    (a) contact normalized_name -> licensed business_id
  //    (b) licensed business normalized_name (for 20+ char prefix match against 25-char truncated NYC permit names)
  const contactToLicBiz = new Map()
  for (const r of db.prepare(`
    SELECT c.normalized_name, l.jurisdiction_path, l.business_id, l.id AS license_id
    FROM contacts c
    JOIN contact_business_links cbl ON cbl.contact_id = c.id
    JOIN licenses l ON l.business_id = cbl.business_id
    WHERE c.normalized_name IS NOT NULL AND l.business_id IS NOT NULL
  `).all()) {
    const k = `${r.jurisdiction_path}|${r.normalized_name}`
    if (!contactToLicBiz.has(k)) contactToLicBiz.set(k, { bizId: r.business_id, licId: r.license_id })
  }

  const licBizByJur = new Map()
  for (const r of db.prepare(`
    SELECT DISTINCT l.jurisdiction_path, b.id AS business_id, b.normalized_name, l.id AS license_id
    FROM licenses l
    JOIN businesses b ON b.id = l.business_id
    WHERE b.normalized_name IS NOT NULL AND LENGTH(b.normalized_name) >= 12
  `).all()) {
    let arr = licBizByJur.get(r.jurisdiction_path)
    if (!arr) { arr = []; licBizByJur.set(r.jurisdiction_path, arr) }
    arr.push(r)
  }

  // Find permits currently linked to businesses with 0 licenses
  const unlicPermitBiz = db.prepare(`
    SELECT DISTINCT p.business_id, p.jurisdiction_path, b.normalized_name
    FROM permits p
    JOIN businesses b ON b.id = p.business_id
    WHERE p.business_id IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM licenses l WHERE l.business_id = p.business_id)
  `).all()

  const relinkPermits = db.prepare(`UPDATE permits SET business_id = ?, license_id = COALESCE(license_id, ?) WHERE business_id = ? AND jurisdiction_path = ?`)
  const deleteOrphanBiz = db.prepare(`
    DELETE FROM businesses
    WHERE id = ?
      AND NOT EXISTS (SELECT 1 FROM licenses WHERE business_id = businesses.id)
      AND NOT EXISTS (SELECT 1 FROM permits WHERE business_id = businesses.id)
  `)
  const deleteOrphanLinks = db.prepare(`DELETE FROM contact_business_links WHERE business_id = ?`)

  let matchedByContact = 0, matchedByPrefix = 0
  db.exec('BEGIN')
  for (const row of unlicPermitBiz) {
    if (!row.normalized_name) continue
    let match = contactToLicBiz.get(`${row.jurisdiction_path}|${row.normalized_name}`)
    let how = 'contact'

    // Try "LAST FIRST" reversed contact name (e.g. Buffalo licenses sometimes store "MARKS MICHAEL")
    if (!match) {
      const parts = row.normalized_name.split(' ')
      if (parts.length === 2) {
        match = contactToLicBiz.get(`${row.jurisdiction_path}|${parts[1]} ${parts[0]}`)
      }
    }

    // Try 18+ char prefix match (handles NYC DOB 25-char truncated business_name like "flow right plbg htg cor")
    if (!match && row.normalized_name.length >= 18) {
      const candidates = licBizByJur.get(row.jurisdiction_path) || []
      const pref = row.normalized_name.slice(0, 18)
      const hit = candidates.find(c => c.normalized_name.startsWith(pref) || row.normalized_name.startsWith(c.normalized_name.slice(0, 18)))
      if (hit) {
        match = { bizId: hit.business_id, licId: hit.license_id }
        how = 'prefix'
      }
    }

    if (match && match.bizId !== row.business_id) {
      relinkPermits.run(match.bizId, match.licId, row.business_id, row.jurisdiction_path)
      deleteOrphanLinks.run(row.business_id)
      deleteOrphanBiz.run(row.business_id)
      if (how === 'contact') matchedByContact++
      else matchedByPrefix++
    }
  }
  db.exec('COMMIT')

  console.log(`Re-linked unlicensed permit businesses: ${matchedByContact} via contact name, ${matchedByPrefix} via 18-char prefix.`)
}

run()
