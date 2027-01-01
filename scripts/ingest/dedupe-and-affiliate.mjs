#!/usr/bin/env node
/**
 * 1. Two-signal Business Deduplication Pass:
 *    - Merges true duplicates (same 10-digit phone + high core-name overlap, OR DBA == legal_name)
 *    - Preserves every merged legal_name & DBA inside the winner's `dba_names_json` (business name synonyms)
 *    - Repoints licenses, permits, contacts, claims, websites, and profiles safely
 * 2. Affiliated Businesses Pass (Record, Do NOT Collapse):
 *    - Records distinct sister entities sharing a phone number (`shared_phone`) or qualifying contact (`shared_contact`)
 *      in `business_affiliations` so users can see affiliated companies without losing entity fidelity.
 */
import { normalizeName, openDb } from './db.mjs'

const GENERIC_TOKENS = new Set([
  'inc', 'llc', 'ltd', 'corp', 'corporation', 'co', 'company', 'enterprises', 'enterprise',
  'group', 'services', 'service', 'solutions', 'contracting', 'contractors', 'contractor',
  'construction', 'mechanical', 'electrical', 'electric', 'plumbing', 'heating', 'cooling',
  'hvac', 'home', 'improvement', 'builders', 'building', 'ny', 'nys', 'usa', 'of', 'the', 'and',
])

function coreTokens(normName) {
  const all = String(normName || '').split(/\s+/).filter(t => t.length >= 2)
  const core = all.filter(t => !GENERIC_TOKENS.has(t))
  return core.length ? core : all
}

function isTrueDuplicate(a, b) {
  if (a.normalized_name === b.normalized_name) return true
  const ta = coreTokens(a.normalized_name)
  const tb = coreTokens(b.normalized_name)
  if (!ta.length || !tb.length) return false

  // Distinct sister-entity guard: e.g. "rusk apartment" vs "rusk townhouse" -> same brand prefix, different unit/project word
  const setA = new Set(ta)
  const setB = new Set(tb)
  let inter = 0
  for (const t of setA) if (setB.has(t)) inter++
  const minSize = Math.min(setA.size, setB.size)
  const maxSize = Math.max(setA.size, setB.size)
  const jaccard = inter / (setA.size + setB.size - inter)

  // Exact core token match (e.g. "A.M. Rizzo Electrical Contractors" vs "Rizzo Electrical Contractors" -> core ["rizzo"] == ["rizzo"])
  if (jaccard >= 0.65) return true
  // Containment when smaller has >= 2 core tokens and all of them appear in larger (e.g. "T-Mark Plumbing" vs "T-Mark Plumbing Heating")
  if (minSize >= 2 && inter === minSize && maxSize <= minSize + 2) return true
  // Single distinctive core token (len >= 5) that is identical and neither has extra non-generic distinguishing words
  if (minSize === 1 && maxSize === 1 && inter === 1 && ta[0].length >= 5) return true
  return false
}

function scoreWinner(b) {
  return (b.permit_count || 0) * 100
    + (b.license_count || 0) * 20
    + (b.hq_address ? 5 : 0)
    + (b.primary_phone ? 3 : 0)
    + (b.primary_domain ? 10 : 0)
    + Math.min(b.legal_name.length, 40) * 0.05
}

function run() {
  const { db } = openDb()
  const now = new Date().toISOString()

  // Load all businesses
  const allBiz = db.prepare(`
    SELECT id, legal_name, normalized_name, dba_names_json, primary_phone, primary_email, primary_domain,
           hq_address, city, state, zip, trades_json, jurisdictions_json, license_count, permit_count
    FROM businesses
  `).all()
  const byId = new Map(allBiz.map(b => [b.id, b]))

  // Build phone groups (skip invalid/shared toll-free or huge agency phones > 12 businesses)
  const byPhone = new Map()
  for (const b of allBiz) {
    if (!b.primary_phone || b.primary_phone.length < 10) continue
    let arr = byPhone.get(b.primary_phone)
    if (!arr) { arr = []; byPhone.set(b.primary_phone, arr) }
    arr.push(b)
  }

  // Build merge map: loserId -> winnerId
  const mergeInto = new Map()
  const findRoot = id => {
    while (mergeInto.has(id)) id = mergeInto.get(id)
    return id
  }

  // 1a. Same-phone true duplicates
  for (const [phone, group] of byPhone) {
    if (group.length < 2 || group.length > 15) continue
    const sorted = [...group].sort((a, b) => scoreWinner(b) - scoreWinner(a))
    for (let i = 0; i < sorted.length; i++) {
      const wId = findRoot(sorted[i].id)
      const w = byId.get(wId)
      for (let j = i + 1; j < sorted.length; j++) {
        const lId = findRoot(sorted[j].id)
        if (lId === wId) continue
        const l = byId.get(lId)
        if (isTrueDuplicate(w, l)) {
          mergeInto.set(lId, wId)
        }
      }
    }
  }

  // 1b. DBA == legal_name in same state
  const byNormState = new Map()
  for (const b of allBiz) {
    const k = `${b.normalized_name}|${b.state || 'NY'}`
    if (!byNormState.has(k)) byNormState.set(k, b.id)
  }
  for (const b of allBiz) {
    let dbas = []
    try { dbas = JSON.parse(b.dba_names_json || '[]') } catch {}
    for (const dba of dbas) {
      const nd = normalizeName(dba)
      if (!nd || nd.length < 5) continue
      const matchId = byNormState.get(`${nd}|${b.state || 'NY'}`)
      if (matchId) {
        const rA = findRoot(b.id)
        const rB = findRoot(matchId)
        if (rA !== rB) {
          const [w, l] = scoreWinner(byId.get(rA)) >= scoreWinner(byId.get(rB)) ? [rA, rB] : [rB, rA]
          mergeInto.set(l, w)
        }
      }
    }
  }

  // Execute merges in a transaction, preserving merged names as synonyms in dba_names_json
  const updBiz = db.prepare(`
    UPDATE businesses
    SET dba_names_json = ?,
        primary_phone = COALESCE(primary_phone, ?),
        primary_email = COALESCE(primary_email, ?),
        primary_domain = COALESCE(primary_domain, ?),
        hq_address = COALESCE(hq_address, ?),
        city = COALESCE(city, ?),
        zip = COALESCE(zip, ?),
        trades_json = ?,
        jurisdictions_json = ?,
        updated_at = ?
    WHERE id = ?
  `)
  const repointLics = db.prepare(`UPDATE licenses SET business_id = ? WHERE business_id = ?`)
  const repointPermits = db.prepare(`UPDATE permits SET business_id = ? WHERE business_id = ?`)
  const getCbl = db.prepare(`SELECT id, contact_id, role, active, supporting_claim_id, first_seen_at, last_seen_at FROM contact_business_links WHERE business_id = ?`)
  const insCbl = db.prepare(`INSERT OR IGNORE INTO contact_business_links (id, contact_id, business_id, role, active, supporting_claim_id, first_seen_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
  const delCbl = db.prepare(`DELETE FROM contact_business_links WHERE business_id = ?`)
  const repointClaims = db.prepare(`UPDATE claims SET subject_id = ? WHERE subject_type = 'business' AND subject_id = ?`)
  const repointWebsites = db.prepare(`UPDATE websites SET business_id = ? WHERE business_id = ?`)
  const delBsa = db.prepare(`DELETE FROM business_service_areas WHERE business_id = ?`)
  const delBiz = db.prepare(`DELETE FROM businesses WHERE id = ?`)

  let mergedCount = 0
  db.exec('BEGIN')
  try {
    for (const [loserId] of mergeInto) {
      const winnerId = findRoot(loserId)
      if (winnerId === loserId) continue
      const w = byId.get(winnerId)
      const l = byId.get(loserId)
      if (!w || !l) continue

      // Merge synonyms (dba_names_json)
      const synSet = new Set([
        ...JSON.parse(w.dba_names_json || '[]'),
        ...JSON.parse(l.dba_names_json || '[]'),
      ])
      if (l.legal_name && l.legal_name.toLowerCase() !== w.legal_name.toLowerCase()) {
        synSet.add(l.legal_name)
      }
      const mergedDbas = JSON.stringify([...synSet].sort())
      const mergedTrades = JSON.stringify([...new Set([...JSON.parse(w.trades_json || '[]'), ...JSON.parse(l.trades_json || '[]')])].sort())
      const mergedJurs = JSON.stringify([...new Set([...JSON.parse(w.jurisdictions_json || '[]'), ...JSON.parse(l.jurisdictions_json || '[]')])].sort())

      w.dba_names_json = mergedDbas
      w.trades_json = mergedTrades
      w.jurisdictions_json = mergedJurs

      updBiz.run(mergedDbas, l.primary_phone, l.primary_email, l.primary_domain, l.hq_address, l.city, l.zip, mergedTrades, mergedJurs, now, winnerId)
      repointLics.run(winnerId, loserId)
      repointPermits.run(winnerId, loserId)
      for (const c of getCbl.all(loserId)) {
        insCbl.run(c.id, c.contact_id, winnerId, c.role, c.active, c.supporting_claim_id, c.first_seen_at, c.last_seen_at)
      }
      delCbl.run(loserId)
      repointClaims.run(winnerId, loserId)
      repointWebsites.run(winnerId, loserId)
      delBsa.run(loserId)
      delBiz.run(loserId)
      mergedCount++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
  console.log(`Merged ${mergedCount.toLocaleString('en-US')} true duplicate businesses (synonyms preserved in dba_names_json).`)

  // 2. Record Affiliated Businesses (DO NOT COLLAPSE)
  const insAffil = db.prepare(`
    INSERT OR IGNORE INTO business_affiliations (business_id_a, business_id_b, basis, evidence, created_at)
    VALUES (?, ?, ?, ?, ?)
  `)
  let phoneAffils = 0, contactAffils = 0

  db.exec('BEGIN')
  try {
    db.exec(`DELETE FROM business_affiliations`)

    // 2a. Remaining distinct businesses sharing a 10-digit phone (groups of 2..10)
    const livePhones = db.prepare(`
      SELECT primary_phone, GROUP_CONCAT(id, ',') AS ids, COUNT(*) AS cnt
      FROM businesses
      WHERE primary_phone IS NOT NULL AND LENGTH(primary_phone) >= 10
      GROUP BY primary_phone
      HAVING cnt BETWEEN 2 AND 10
    `).all()
    for (const row of livePhones) {
      const ids = row.ids.split(',').sort()
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          insAffil.run(ids[i], ids[j], 'shared_phone', row.primary_phone, now)
          phoneAffils++
        }
      }
    }

    // 2b. Distinct businesses sharing a linked contact (groups of 2..10)
    const sharedContacts = db.prepare(`
      SELECT c.id AS contact_id, c.full_name, GROUP_CONCAT(DISTINCT cbl.business_id) AS ids, COUNT(DISTINCT cbl.business_id) AS cnt
      FROM contact_business_links cbl
      JOIN contacts c ON c.id = cbl.contact_id
      GROUP BY c.id
      HAVING cnt BETWEEN 2 AND 10
    `).all()
    for (const row of sharedContacts) {
      const ids = row.ids.split(',').sort()
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          insAffil.run(ids[i], ids[j], 'shared_contact', row.full_name, now)
          contactAffils++
        }
      }
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  const totalAffil = db.prepare(`SELECT COUNT(*) AS n FROM business_affiliations`).get().n
  const withSyns = db.prepare(`SELECT COUNT(*) AS n FROM businesses WHERE dba_names_json != '[]'`).get().n
  console.log(`Recorded ${totalAffil.toLocaleString('en-US')} affiliated business links (${phoneAffils} shared_phone, ${contactAffils} shared_contact).`)
  console.log(`Businesses with recorded name synonyms / DBAs: ${withSyns.toLocaleString('en-US')}.`)
}

run()
