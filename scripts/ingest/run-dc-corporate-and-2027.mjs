#!/usr/bin/env node
/**
 * Comprehensive DC Corporate Registration & Trade Name Enrichment + 2027 Permit Catalog Promotion:
 * 1. Fetches all DC Trade Names (FeatureServer/1, ~63k rows, 4 fields) to map DBA TRADE_NAME <-> FILE_NUMBER.
 * 2. Matches against all DC businesses (including unlicensed active DC permit holders) by normalized name.
 * 3. Fetches matching DC Corporate Registrations (FeatureServer/0) by FILE_NUMBER and by exact uppercase BUSINESS_NAME
 *    for DC active permit holders and licensed companies.
 * 4. Enriches matched DC businesses with:
 *    - Verified DBA / Trade Names (dba_names_json)
 *    - Corporate HQ address (COALESCE)
 *    - Registered Agent contact (contacts + contact_business_links role='registered_agent')
 *    - Affiliate links (business_affiliates) when a Trade Name permit holder belongs to a licensed corporate parent.
 * 5. Updates source_candidates lifecycle statuses (promoted / duplicate).
 */
import { openDb, normalizeName, uuid, syncStateSources } from './db.mjs'
import { isPlaceholderName } from './pipeline.mjs'

const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'
const TRADE_URL = 'https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Business_Licensing_and_Grants_WebMercator/FeatureServer/1'
const CORP_URL = 'https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Business_Licensing_and_Grants_WebMercator/FeatureServer/0'

async function fetchJson(url, body = null) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const opts = body
        ? { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body }
        : { headers: { 'User-Agent': UA } }
      const res = await fetch(url, opts)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (data.error) throw new Error(data.error.message || 'ArcGIS error')
      return data
    } catch (err) {
      if (attempt === 3) throw err
      await new Promise(r => setTimeout(r, 1500 * (attempt + 1)))
    }
  }
}

async function fetchAllTradeNames() {
  const out = []
  let lastOid = 0
  while (true) {
    const params = new URLSearchParams({
      where: `OBJECTID > ${lastOid}`,
      outFields: 'OBJECTID,TRADE_NAME,FILE_NUMBER,INITIAL_FILENUMBER,TRADENAME_STATUS',
      orderByFields: 'OBJECTID ASC',
      resultRecordCount: '2000',
      returnGeometry: 'false',
      f: 'json',
    })
    const data = await fetchJson(`${TRADE_URL}/query`, params.toString())
    const feats = data.features || []
    if (!feats.length) break
    for (const ft of feats) {
      const a = ft.attributes || {}
      out.push(a)
      if (a.OBJECTID > lastOid) lastOid = a.OBJECTID
    }
    if (out.length % 20000 === 0) console.log(`  fetched ${out.length.toLocaleString('en-US')} DC trade names...`)
    if (feats.length < 2000) break
  }
  return out
}

async function fetchCorpsByField(field, values, batchSize = 40, upper = false) {
  const out = []
  const list = [...new Set(values.filter(Boolean))]
  const expr = upper ? `UPPER(${field})` : field
  for (let i = 0; i < list.length; i += batchSize) {
    const chunk = list.slice(i, i + batchSize)
    const inClause = chunk.map(v => `'${String(v).replace(/'/g, "''")}'`).join(',')
    const params = new URLSearchParams({
      where: `${expr} IN (${inClause})`,
      outFields: 'FILE_NUMBER,ENTITY_STATUS,BUSINESS_NAME,BUSNIESS_ADDRESS_LINE1,BUSINESS_CITY,BUSINESS_STATE,ZIPCODE,RA_NAME,EFFECTIVE_DATE',
      resultRecordCount: '2000',
      returnGeometry: 'false',
      f: 'json',
    })
    try {
      const data = await fetchJson(`${CORP_URL}/query`, params.toString())
      for (const ft of data.features || []) {
        if (ft.attributes) out.push(ft.attributes)
      }
    } catch (err) {
      console.error(`  batch ${field} [${i}] failed:`, err.message)
    }
  }
  return out
}

async function main() {
  const { db } = openDb()
  syncStateSources(db, 'dc')
  const now = new Date().toISOString()

  // 1. Load all DC businesses (normalized_name -> list of business rows)
  const dcBizRows = db.prepare(`
    SELECT id, legal_name, normalized_name, dba_names_json, hq_address, city, state, zip, active_license_count, permit_count
    FROM businesses
    WHERE state = 'DC' OR jurisdictions_json LIKE '%"dc"%'
  `).all()
  const byNorm = new Map()
  for (const b of dcBizRows) {
    if (!b.normalized_name) continue
    let arr = byNorm.get(b.normalized_name)
    if (!arr) { arr = []; byNorm.set(b.normalized_name, arr) }
    arr.push(b)
  }
  console.log(`Loaded ${dcBizRows.length.toLocaleString('en-US')} DC businesses (${byNorm.size.toLocaleString('en-US')} unique normalized names)`)

  // 2. Fetch all DC Trade Names
  console.log('=== 1/3: Fetching DC Trade Names (FeatureServer/1) ===')
  const tradeNames = await fetchAllTradeNames()
  console.log(`  Fetched ${tradeNames.length.toLocaleString('en-US')} DC Trade Name rows`)

  const fileNumsToFetch = new Set()
  const tradeByFileNum = new Map() // FILE_NUMBER -> Set of trade names
  const matchedTradeBiz = [] // { biz, tradeName, fileNum }

  for (const t of tradeNames) {
    const tn = String(t.TRADE_NAME || '').trim()
    const fn = String(t.INITIAL_FILENUMBER || t.FILE_NUMBER || '').trim()
    if (!tn || !fn) continue
    if (!tradeByFileNum.has(fn)) tradeByFileNum.set(fn, new Set())
    tradeByFileNum.get(fn).add(tn)

    const norm = normalizeName(tn)
    const hits = norm ? byNorm.get(norm) : null
    if (hits) {
      fileNumsToFetch.add(fn)
      for (const b of hits) matchedTradeBiz.push({ biz: b, tradeName: tn, fileNum: fn })
    }
  }
  console.log(`  Matched ${matchedTradeBiz.length.toLocaleString('en-US')} DC businesses to ${fileNumsToFetch.size.toLocaleString('en-US')} Trade Name FILE_NUMBERs`)

  // 3. Fetch DC Corporate Registrations for:
  //    (a) all matched Trade Name FILE_NUMBERs
  //    (b) exact uppercase legal_name of DC active permit holders & licensed companies (top 4,000)
  console.log('=== 2/3: Fetching matching DC Corporate Registrations (FeatureServer/0) ===')
  const corpsByFile = await fetchCorpsByField('FILE_NUMBER', [...fileNumsToFetch], 50)
  console.log(`  Fetched ${corpsByFile.length.toLocaleString('en-US')} corporate records by FILE_NUMBER`)

  const priorityNames = dcBizRows
    .filter(b => (b.permit_count > 0 || b.active_license_count > 0) && b.legal_name && b.legal_name.length >= 4 && !/^\d+$/.test(b.legal_name))
    .sort((a, b) => (b.permit_count - a.permit_count) || (b.active_license_count - a.active_license_count))
    .slice(0, 1000)
    .map(b => b.legal_name.trim().toUpperCase())
  const corpsByName = await fetchCorpsByField('BUSINESS_NAME', priorityNames, 35, true)
  console.log(`  Fetched ${corpsByName.length.toLocaleString('en-US')} corporate records by BUSINESS_NAME`)

  const corpByFileMap = new Map()
  const corpByNormMap = new Map()
  for (const c of [...corpsByFile, ...corpsByName]) {
    const fn = String(c.FILE_NUMBER || '').trim()
    const bn = String(c.BUSINESS_NAME || '').trim()
    if (fn && (!corpByFileMap.has(fn) || c.ENTITY_STATUS === 'Active')) corpByFileMap.set(fn, c)
    const norm = normalizeName(bn)
    if (norm && (!corpByNormMap.has(norm) || c.ENTITY_STATUS === 'Active')) corpByNormMap.set(norm, c)
  }

  // 4. Enrich DC businesses (DBAs, HQ address, Registered Agent contacts, Trade Name -> Parent Corporate affiliate links)
  console.log('=== 3/3: Enriching DC businesses & linking Trade Name affiliates ===')
  const updBiz = db.prepare(`
    UPDATE businesses
    SET dba_names_json = ?,
        hq_address = COALESCE(hq_address, ?),
        city = COALESCE(city, ?),
        zip = COALESCE(zip, ?),
        updated_at = ?
    WHERE id = ?
  `)
  const findContact = db.prepare(`SELECT id FROM contacts WHERE normalized_name = ? LIMIT 1`)
  const insContact = db.prepare(`INSERT INTO contacts (id, full_name, normalized_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
  const upsertLink = db.prepare(`
    INSERT INTO contact_business_links (id, contact_id, business_id, role, active, first_seen_at, last_seen_at)
    VALUES (?, ?, ?, 'officer', 1, ?, ?)
    ON CONFLICT(contact_id, business_id, role) DO UPDATE SET last_seen_at = excluded.last_seen_at
  `)
  const upsertAff = db.prepare(`
    INSERT OR IGNORE INTO business_affiliations (business_id_a, business_id_b, basis, evidence, created_at)
    VALUES (?, ?, 'shared_contact', ?, ?)
  `)

  let enrichedBiz = 0, addedDbas = 0, linkedAgents = 0, linkedAffiliates = 0
  const touchedBiz = new Set()

  db.exec('BEGIN')
  try {
    // 4a. Direct corporate name matches
    for (const b of dcBizRows) {
      const corp = corpByNormMap.get(b.normalized_name)
      if (!corp) continue
      const fn = String(corp.FILE_NUMBER || '').trim()
      const dbas = new Set()
      try { for (const d of JSON.parse(b.dba_names_json || '[]')) dbas.add(d) } catch {}
      const beforeDba = dbas.size
      if (fn && tradeByFileNum.has(fn)) {
        for (const tn of tradeByFileNum.get(fn)) {
          if (normalizeName(tn) !== b.normalized_name) dbas.add(tn)
        }
      }
      const addr = corp.BUSNIESS_ADDRESS_LINE1 ? String(corp.BUSNIESS_ADDRESS_LINE1).trim() : null
      const city = corp.BUSINESS_CITY ? String(corp.BUSINESS_CITY).trim() : null
      const zip = corp.ZIPCODE ? String(corp.ZIPCODE).slice(0, 5) : null
      if (dbas.size > beforeDba || (addr && !b.hq_address)) {
        updBiz.run(JSON.stringify([...dbas].slice(0, 12)), addr, city, zip, now, b.id)
        enrichedBiz++
        addedDbas += (dbas.size - beforeDba)
        touchedBiz.add(b.id)
      }
      const ra = String(corp.RA_NAME || '').trim()
      if (ra && ra.length >= 4 && !isPlaceholderName(ra) && !/\b(INC|LLC|CORP|COMPANY|SERVICE|AGENTS|NATIONAL|CT CORPORATION|CSC|REGISTERED)\b/i.test(ra)) {
        const ran = normalizeName(ra)
        if (ran) {
          let cRow = findContact.get(ran)
          let cid = cRow?.id
          if (!cid) {
            cid = uuid()
            insContact.run(cid, ra, ran, now, now)
          }
          upsertLink.run(uuid(), cid, b.id, now, now)
          linkedAgents++
        }
      }
    }

    // 4b. Trade Name DBA -> Parent Corporate Entity affiliate linking
    for (const m of matchedTradeBiz) {
      const corp = corpByFileMap.get(m.fileNum)
      if (!corp || !corp.BUSINESS_NAME) continue
      const parentNorm = normalizeName(corp.BUSINESS_NAME)
      const parentHits = parentNorm ? byNorm.get(parentNorm) : null
      if (!parentHits) continue
      for (const parent of parentHits) {
        if (parent.id === m.biz.id) continue
        const [aId, bId] = m.biz.id < parent.id ? [m.biz.id, parent.id] : [parent.id, m.biz.id]
        const res = upsertAff.run(aId, bId, `DC Trade Name "${m.tradeName}" -> "${corp.BUSINESS_NAME}" (${m.fileNum})`, now)
        if (res.changes > 0) linkedAffiliates++
      }
    }

    // 5. Update source_candidates statuses cleanly
    db.prepare(`UPDATE source_candidates SET status='promoted', reviewed_at=?, notes='Enriched DC businesses with DBAs, addresses, agents, and affiliates' WHERE url IN (?, ?, ?)`)
      .run(now, CORP_URL, TRADE_URL, 'https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer/19')
    db.prepare(`UPDATE source_candidates SET status='duplicate', reviewed_at=?, notes='Subset of already-ingested dc-basic-business-licenses (FeatureServer/0)' WHERE url IN (?, ?)`)
      .run(now,
        'https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer/1',
        'https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer/13')

    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  console.log('DC Corporate & Trade Name Enrichment Complete:', {
    enrichedBiz,
    addedDbas,
    linkedAgents,
    linkedAffiliates,
  })
}

main().catch(err => { console.error(err); process.exit(1) })
