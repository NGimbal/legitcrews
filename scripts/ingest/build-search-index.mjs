#!/usr/bin/env node
/**
 * Builds precomputed rollups on `businesses`, populates `business_service_areas`
 * (including NY ZIP/city -> county geographic mapping for statewide licensees),
 * and populates the `businesses_fts` FTS5 full-text search index.
 */
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { openDb } from './db.mjs'

const ROOT = resolve(import.meta.dirname, '../..')

// NY 3-digit ZIP prefix -> primary county/jurisdiction mapping for HQ geographic matching
const NY_ZIP3_TO_JURISDICTION = {
  '100': 'ny/new-york-city', '101': 'ny/new-york-city', '102': 'ny/new-york-city',
  '103': 'ny/new-york-city', '104': 'ny/new-york-city',
  '111': 'ny/new-york-city', '112': 'ny/new-york-city', '113': 'ny/new-york-city',
  '114': 'ny/new-york-city', '116': 'ny/new-york-city',
  '105': 'ny/westchester', '106': 'ny/westchester', '107': 'ny/westchester', '108': 'ny/westchester',
  '109': 'ny/rockland',
  '110': 'ny/nassau', '115': 'ny/nassau', '117': 'ny/suffolk', '118': 'ny/nassau', '119': 'ny/suffolk',
  '120': 'ny/albany', '121': 'ny/rensselaer', '122': 'ny/albany', '123': 'ny/schenectady',
  '124': 'ny/ulster', '125': 'ny/dutchess', '126': 'ny/dutchess', '127': 'ny/sullivan',
  '128': 'ny/saratoga', '129': 'ny/clinton', '130': 'ny/onondaga', '131': 'ny/onondaga',
  '132': 'ny/onondaga', '133': 'ny/oneida', '134': 'ny/oneida', '135': 'ny/oneida',
  '136': 'ny/jefferson', '137': 'ny/broome', '138': 'ny/broome', '139': 'ny/broome',
  '140': 'ny/erie', '141': 'ny/niagara', '142': 'ny/erie', '143': 'ny/niagara',
  '144': 'ny/monroe', '145': 'ny/monroe', '146': 'ny/monroe', '147': 'ny/chautauqua',
  '148': 'ny/tompkins', '149': 'ny/chemung',
}

// High-precision NY city name -> county/city jurisdiction override
const NY_CITY_TO_JURISDICTION = {
  'new york': 'ny/new-york-city', 'manhattan': 'ny/new-york-city', 'brooklyn': 'ny/new-york-city',
  'bronx': 'ny/new-york-city', 'queens': 'ny/new-york-city', 'staten island': 'ny/new-york-city',
  'astoria': 'ny/new-york-city', 'flushing': 'ny/new-york-city', 'jamaica': 'ny/new-york-city',
  'long island city': 'ny/new-york-city', 'corona': 'ny/new-york-city', 'bayside': 'ny/new-york-city',
  'white plains': 'ny/westchester', 'yonkers': 'ny/westchester/yonkers', 'new rochelle': 'ny/westchester',
  'mount vernon': 'ny/westchester', 'scarsdale': 'ny/westchester', 'peekskill': 'ny/westchester',
  'rye': 'ny/westchester', 'tarrytown': 'ny/westchester', 'ossining': 'ny/westchester',
  'mamaroneck': 'ny/westchester', 'port chester': 'ny/westchester', 'mount kisco': 'ny/westchester',
  'carmel': 'ny/putnam', 'mahopac': 'ny/putnam', 'brewster': 'ny/putnam', 'cold spring': 'ny/putnam',
  'new city': 'ny/rockland', 'nyack': 'ny/rockland', 'spring valley': 'ny/rockland', 'nanuet': 'ny/rockland',
  'suffern': 'ny/rockland', 'haverstraw': 'ny/rockland', 'pearl river': 'ny/rockland',
  'kingston': 'ny/ulster/kingston', 'woodstock': 'ny/ulster', 'new paltz': 'ny/ulster', 'saugerties': 'ny/ulster',
  'highland': 'ny/ulster', 'ellenville': 'ny/ulster', 'hurley': 'ny/ulster', 'stone ridge': 'ny/ulster',
  'poughkeepsie': 'ny/dutchess/poughkeepsie', 'beacon': 'ny/dutchess/beacon', 'fishkill': 'ny/dutchess',
  'wappingers falls': 'ny/dutchess', 'rhinebeck': 'ny/dutchess', 'hyde park': 'ny/dutchess',
  'newburgh': 'ny/orange/newburgh', 'middletown': 'ny/orange/middletown', 'monroe': 'ny/orange',
  'goshen': 'ny/orange', 'port jervis': 'ny/orange/port-jervis', 'new windsor': 'ny/orange',
  'monticello': 'ny/sullivan', 'liberty': 'ny/sullivan', 'catskill': 'ny/greene',
  'albany': 'ny/albany/albany', 'troy': 'ny/rensselaer/troy', 'schenectady': 'ny/schenectady/schenectady',
  'syracuse': 'ny/onondaga/syracuse', 'utica': 'ny/oneida/utica', 'rome': 'ny/oneida/rome',
  'rochester': 'ny/monroe/rochester', 'buffalo': 'ny/erie/buffalo', 'amherst': 'ny/erie/amherst',
  'cheektowaga': 'ny/erie/cheektowaga', 'west seneca': 'ny/erie/west-seneca', 'tonawanda': 'ny/erie/tonawanda-city',
  'orchard park': 'ny/erie/orchard-park', 'lackawanna': 'ny/erie/lackawanna',
  'niagara falls': 'ny/niagara/niagara-falls', 'jamestown': 'ny/chautauqua/jamestown',
  'watertown': 'ny/jefferson/watertown', 'binghamton': 'ny/broome', 'ithaca': 'ny/tompkins',
  'long beach': 'ny/nassau/long-beach', 'hempstead': 'ny/nassau/hempstead', 'garden city': 'ny/nassau',
  'mineola': 'ny/nassau', 'great neck': 'ny/nassau', 'hicksville': 'ny/nassau', 'massapequa': 'ny/nassau',
  'huntington': 'ny/suffolk', 'babylon': 'ny/suffolk', 'islip': 'ny/suffolk', 'smithtown': 'ny/suffolk',
  'riverhead': 'ny/suffolk', 'patchogue': 'ny/suffolk', 'hauppauge': 'ny/suffolk', 'ronkonkoma': 'ny/suffolk',
}

const TRADE_SYNONYMS = {
  plumbing: 'plumbing plumber plumbers',
  electrical: 'electrical electrician electricians electric',
  hvac: 'hvac heating cooling air conditioning mechanical',
  'home-improvement': 'home improvement remodeling remodeler handyman renovation hic contractor',
  general: 'general contractor builder construction',
  'construction-trades': 'construction trades contractor',
  'public-work': 'public work commercial prevailing wage contractor',
  mold: 'mold remediation assessor environmental',
  roofing: 'roofing roofer roof',
  gas: 'gas piping fuel gas',
  'fire-protection': 'fire protection sprinkler alarm suppression',
  'low-voltage': 'low voltage alarm security data communications',
  landscaping: 'landscaping landscaper irrigation',
}

function parentPath(jp) {
  const parts = jp.split('/')
  return parts.length >= 3 ? `${parts[0]}/${parts[1]}` : null
}

function resolveHqJurisdiction(city, state, zip) {
  if (state && state.toUpperCase() !== 'NY') return null
  const c = (city || '').toLowerCase().trim()
  if (c && NY_CITY_TO_JURISDICTION[c]) return NY_CITY_TO_JURISDICTION[c]
  const z3 = (zip || '').replace(/\D/g, '').slice(0, 3)
  if (z3 && NY_ZIP3_TO_JURISDICTION[z3]) return NY_ZIP3_TO_JURISDICTION[z3]
  return null
}

function run() {
  const { db, dbPath } = openDb()
  console.log(`Building search & service-area indexes in ${dbPath}...`)

  // Apply migration 0002 safely (ignore duplicate column errors if already applied)
  const migSql = readFileSync(join(ROOT, 'migrations/0002_search_and_service_areas.sql'), 'utf8')
  for (const stmt of migSql.split(';').map(s => s.trim()).filter(Boolean)) {
    try { db.exec(stmt + ';') } catch (e) {
      if (!/duplicate column/i.test(e.message)) throw e
    }
  }

  // Build readable jurisdiction label map from dist/search-places.json if available
  const placeLabels = new Map()
  try {
    const idx = JSON.parse(readFileSync(join(ROOT, 'dist/search-places.json'), 'utf8'))
    for (const p of idx) placeLabels.set(p.path, p.label)
  } catch {}

  db.exec('BEGIN')
  try {
    // 1. Update precomputed counts on businesses
    db.exec(`
      UPDATE businesses SET
        license_count = (SELECT COUNT(*) FROM licenses l WHERE l.business_id = businesses.id),
        active_license_count = (SELECT COUNT(*) FROM licenses l WHERE l.business_id = businesses.id AND LOWER(COALESCE(l.status,'')) IN ('active','issued','current','valid','approved','registered')),
        permit_count = (SELECT COUNT(*) FROM permits p WHERE p.business_id = businesses.id);
    `)

    // 2. Rebuild business_service_areas from licenses, permits, and HQ geography
    db.exec(`DELETE FROM business_service_areas;`)
    const insBsa = db.prepare(`
      INSERT INTO business_service_areas (business_id, jurisdiction_path, basis, permit_count_in_area, last_verified_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(business_id, jurisdiction_path, basis) DO UPDATE SET
        permit_count_in_area = MAX(business_service_areas.permit_count_in_area, excluded.permit_count_in_area),
        last_verified_at = MAX(business_service_areas.last_verified_at, excluded.last_verified_at)
    `)

    // 2a. From licenses
    const licRows = db.prepare(`SELECT business_id, jurisdiction_path, MAX(last_verified_at) AS ts FROM licenses WHERE business_id IS NOT NULL GROUP BY business_id, jurisdiction_path`).all()
    for (const r of licRows) {
      const isState = !r.jurisdiction_path.includes('/')
      const basis = isState ? 'state_license' : 'local_license'
      insBsa.run(r.business_id, r.jurisdiction_path, basis, 0, r.ts)
      const parent = parentPath(r.jurisdiction_path)
      if (parent) insBsa.run(r.business_id, parent, 'local_license', 0, r.ts)
    }

    // 2b. From permits
    const permRows = db.prepare(`SELECT business_id, jurisdiction_path, COUNT(*) AS cnt, MAX(last_seen_at) AS ts FROM permits WHERE business_id IS NOT NULL GROUP BY business_id, jurisdiction_path`).all()
    for (const r of permRows) {
      insBsa.run(r.business_id, r.jurisdiction_path, 'permit_activity', r.cnt, r.ts)
      const parent = parentPath(r.jurisdiction_path)
      if (parent) insBsa.run(r.business_id, parent, 'permit_activity', r.cnt, r.ts)
    }

    // 2c. From HQ city/ZIP geography (maps statewide licensees to their actual NY county/city!)
    const bizRows = db.prepare(`SELECT id, legal_name, dba_names_json, city, state, zip, trades_json, updated_at FROM businesses`).all()
    let hqMapped = 0
    for (const b of bizRows) {
      const hqPath = resolveHqJurisdiction(b.city, b.state, b.zip)
      if (hqPath) {
        insBsa.run(b.id, hqPath, 'hq_location', 0, b.updated_at)
        const parent = parentPath(hqPath)
        if (parent) insBsa.run(b.id, parent, 'hq_location', 0, b.updated_at)
        hqMapped++
      }
    }

    // 2d. From verified contractor websites (service_areas_json -> basis='website_claim')
    for (const w of db.prepare(`SELECT business_id, service_areas_json, last_crawled_at FROM websites WHERE business_id IS NOT NULL`).all()) {
      let areas = []
      try { areas = JSON.parse(w.service_areas_json || '[]') } catch {}
      for (const a of areas) {
        if (!a) continue
        insBsa.run(w.business_id, a, 'website_claim', 0, w.last_crawled_at || new Date().toISOString())
        const parent = parentPath(a)
        if (parent) insBsa.run(w.business_id, parent, 'website_claim', 0, w.last_crawled_at || new Date().toISOString())
      }
    }

    // 3. Rebuild businesses_fts virtual table
    db.exec(`DELETE FROM businesses_fts;`)

    // Preload license numbers/types, contacts, and service areas per business in memory for blazing speed
    const licByBiz = new Map()
    for (const r of db.prepare(`SELECT business_id, license_number, normalized_license_number, license_type FROM licenses WHERE business_id IS NOT NULL`).all()) {
      let arr = licByBiz.get(r.business_id)
      if (!arr) { arr = []; licByBiz.set(r.business_id, arr) }
      arr.push(`${r.license_number} ${r.normalized_license_number} ${r.license_type || ''}`)
    }
    const contactByBiz = new Map()
    for (const r of db.prepare(`SELECT cbl.business_id, c.full_name FROM contact_business_links cbl JOIN contacts c ON c.id = cbl.contact_id`).all()) {
      let arr = contactByBiz.get(r.business_id)
      if (!arr) { arr = []; contactByBiz.set(r.business_id, arr) }
      arr.push(r.full_name)
    }
    const areaByBiz = new Map()
    for (const r of db.prepare(`SELECT business_id, jurisdiction_path FROM business_service_areas`).all()) {
      let arr = areaByBiz.get(r.business_id)
      if (!arr) { arr = []; areaByBiz.set(r.business_id, arr) }
      const lbl = placeLabels.get(r.jurisdiction_path) || r.jurisdiction_path.replace(/\//g, ' ').replace(/-/g, ' ')
      arr.push(lbl)
    }

    const insFts = db.prepare(`INSERT INTO businesses_fts (business_id, legal_name, trades, location, license_numbers, contacts) VALUES (?, ?, ?, ?, ?, ?)`)
    for (const b of bizRows) {
      let tradesArr = []
      try { tradesArr = JSON.parse(b.trades_json || '[]') } catch {}
      const tradeText = tradesArr.map(t => TRADE_SYNONYMS[t] || t.replace(/-/g, ' ')).join(' ')
      const areas = [...new Set(areaByBiz.get(b.id) || [])].join(' ')
      const locationText = [b.city, b.state, b.zip, areas].filter(Boolean).join(' ')
      const licText = (licByBiz.get(b.id) || []).join(' ')
      const contactText = (contactByBiz.get(b.id) || []).join(' ')
      let syns = []
      try { syns = JSON.parse(b.dba_names_json || '[]') } catch {}
      const nameText = [b.legal_name, ...syns].filter(Boolean).join(' ')
      insFts.run(b.id, nameText, tradeText, locationText, licText, contactText)
    }

    db.exec('COMMIT')

    const bsaCount = db.prepare(`SELECT COUNT(*) AS n FROM business_service_areas`).get().n
    const ftsCount = db.prepare(`SELECT COUNT(*) AS n FROM businesses_fts`).get().n
    console.log(`Done! HQ-mapped: ${hqMapped.toLocaleString('en-US')} | business_service_areas: ${bsaCount.toLocaleString('en-US')} | businesses_fts: ${ftsCount.toLocaleString('en-US')}`)

    // Quick local benchmark of FTS5 queries
    for (const testQ of ['plumb* AND buffalo*', 'electr* AND westchester*', 'j AND sass*', 'mazone*']) {
      const t0 = performance.now()
      const hit = db.prepare(`SELECT COUNT(*) AS n FROM businesses_fts WHERE businesses_fts MATCH ?`).get(testQ)
      console.log(`  Local FTS5 "${testQ}" -> ${hit.n} hits in ${(performance.now() - t0).toFixed(2)}ms`)
    }
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

run()
