#!/usr/bin/env node
/**
 * Firecrawl Website Observation & Outbound Profile Ingestor
 * Reads Firecrawl scrape JSON artifacts, runs multi-signal ownership verification (anti-false-positive gate >= 50),
 * stores immutable observations -> extractions -> claims (authority_rank = 50) -> websites + business_profiles + website_claim service areas.
 */
import { readFileSync } from 'node:fs'
import { normalizePhone, openDb, sha256, storeObservationBlob, uuid } from './db.mjs'

const PLATFORM_PATTERNS = [
  ['yelp', /(?:\/\/|\.)yelp\.com\/biz\//i],
  ['thumbtack', /(?:\/\/|\.)thumbtack\.com\//i],
  ['angi', /(?:\/\/|\.)(angi|angieslist)\.com\//i],
  ['buildzoom', /(?:\/\/|\.)buildzoom\.com\/contractor\//i],
  ['google_business', /(?:google\.com\/maps\/place|g\.page\/|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|search\.google\.com\/local\/writereview)/i],
  ['trustpilot', /(?:\/\/|\.)trustpilot\.com\/review\//i],
  ['instagram', /(?:\/\/|\.)instagram\.com\/[a-z0-9._-]+/i],
  ['facebook', /(?:\/\/|\.)facebook\.com\/(?!sharer|share\.php|tr\?)[a-z0-9._-]+/i],
  ['linkedin', /(?:\/\/|\.)linkedin\.com\/(company|in)\/[a-z0-9._-]+/i],
  ['bbb', /(?:\/\/|\.)bbb\.org\/us\/.*\/profile\//i],
  ['houzz', /(?:\/\/|\.)houzz\.com\/(pro|professionals)\//i],
  ['nextdoor', /(?:\/\/|\.)nextdoor\.com\/pages\//i],
  ['youtube', /(?:\/\/|\.)youtube\.com\/(@|channel\/|c\/|user\/)/i],
  ['x', /(?:\/\/|\.)(twitter|x)\.com\/(?!intent|share)[a-z0-9_]+/i],
]

const NY_PLACE_PATTERNS = [
  ['ny/erie/buffalo', /\bbuffalo\b/i],
  ['ny/erie/amherst', /\bamherst\b/i],
  ['ny/erie/clarence', /\bclarence\b/i],
  ['ny/erie/cheektowaga', /\bcheektowaga\b/i],
  ['ny/erie/west-seneca', /\bwest seneca\b/i],
  ['ny/erie/orchard-park', /\borchard park\b/i],
  ['ny/erie/tonawanda-town', /\btonawanda\b/i],
  ['ny/erie/depew', /\bdepew\b/i],
  ['ny/erie/kenmore', /\bkenmore\b/i],
  ['ny/erie/williamsville', /\bwilliamsville\b/i],
  ['ny/erie/grand-island', /\bgrand island\b/i],
  ['ny/erie/lackawanna', /\blackawanna\b/i],
  ['ny/erie/akron', /\bakron\b/i],
  ['ny/erie/alden', /\balden\b/i],
  ['ny/erie/blasdell', /\bblasdell\b/i],
  ['ny/erie/elma', /\belma\b/i],
  ['ny/erie/evans', /\bevans\b/i],
  ['ny/erie', /\berie county\b|\bwestern new york\b|\bwny\b/i],
  ['ny/niagara', /\bniagara\b/i],
  ['ny/niagara/niagara-falls', /\bniagara falls\b/i],
  ['ny/niagara/north-tonawanda', /\bnorth tonawanda\b/i],
  ['ny/niagara/lockport', /\blockport\b/i],
  ['ny/westchester', /\bwestchester\b/i],
  ['ny/nassau', /\bnassau\b/i],
  ['ny/suffolk', /\bsuffolk\b/i],
  ['ny/rockland', /\brockland\b/i],
  ['ny/new-york-city', /\bnew york city\b|\bnyc\b|\bmanhattan\b|\bbrooklyn\b|\bqueens\b|\bbronx\b/i],
]

function extractDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./i, '').toLowerCase()
  } catch {
    return null
  }
}

function classifyProfileUrl(rawUrl) {
  if (!rawUrl || !rawUrl.startsWith('http')) return null
  const clean = rawUrl.split('#')[0].replace(/\/$/, '')
  if (/sharer|intent\/tweet|privacy|policy|terms|login|signup/i.test(clean)) return null
  for (const [platform, re] of PLATFORM_PATTERNS) {
    if (re.test(clean)) return { platform, url: clean }
  }
  return null
}

function verifyOwnership(biz, licenses, contacts, scrape) {
  const md = String(scrape.markdown || '')
  const title = String(scrape.metadata?.title || '')
  const desc = String(scrape.metadata?.description || '')
  const combined = `${title}\n${desc}\n${md}`
  const url = scrape.metadata?.canonicalUrl || scrape.metadata?.url || scrape.metadata?.sourceURL || ''
  const domain = extractDomain(url) || ''

  const phones = new Set((scrape.phoneNumbers || []).map(normalizePhone).filter(Boolean))
  for (const m of combined.matchAll(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g)) {
    const p = normalizePhone(m[0])
    if (p) phones.add(p)
  }

  let score = 0
  const signals = []
  let napConsistent = 0
  let licenseVerified = 0

  // 1. Exact phone match (+50)
  if (biz.primary_phone && phones.has(biz.primary_phone)) {
    score += 50
    napConsistent = 1
    signals.push(`phone:${biz.primary_phone}`)
  }

  // 2. License number match (+50)
  const mdClean = combined.toUpperCase().replace(/[^A-Z0-9]/g, '')
  for (const lic of licenses) {
    if (lic.normalized_license_number && lic.normalized_license_number.length >= 5 && mdClean.includes(lic.normalized_license_number)) {
      score += 50
      licenseVerified = 1
      signals.push(`license:${lic.license_number}`)
      break
    }
  }

  // 3. Street number + ZIP match (+30)
  if (biz.zip && combined.includes(String(biz.zip).slice(0, 5))) {
    score += 20
    signals.push(`zip:${biz.zip}`)
  }
  if (biz.hq_address) {
    const stNum = String(biz.hq_address).match(/^\d+/)?.[0]
    if (stNum && stNum.length >= 2 && new RegExp(`\\b${stNum}\\b`).test(combined)) {
      score += 15
      signals.push(`street:${stNum}`)
    }
  }

  // 4. Contact name match (+25)
  for (const c of contacts) {
    const parts = c.full_name.trim().split(/\s+/)
    if (parts.length >= 2 && combined.toLowerCase().includes(parts[parts.length - 1].toLowerCase())) {
      score += 25
      signals.push(`contact:${c.full_name}`)
      break
    }
  }

  // 5. Domain + Brand + City/Region match (+35)
  const coreWords = biz.normalized_name
    .split(/\s+/)
    .filter(w => w.length >= 3 && !['inc', 'llc', 'corp', 'services', 'service', 'plumbing', 'electric', 'electrical', 'heating', 'cooling', 'commercial', 'home'].includes(w))
  const domainClean = domain.replace(/[^a-z0-9]/g, '')
  const brandInDomain = coreWords.length > 0 && coreWords.some(w => domainClean.includes(w))
  const cityMatch = biz.city && new RegExp(`\\b${biz.city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(combined)
  const tradeWords = JSON.parse(biz.trades_json || '[]').map(t => t.split('-')[0])
  const tradeMatch = tradeWords.some(t => t.length >= 4 && new RegExp(t.slice(0, 5), 'i').test(combined))
  if (brandInDomain && cityMatch && tradeMatch) {
    score += 50
    signals.push(`domain+city+trade:${domain}`)
  } else if (brandInDomain && cityMatch) {
    score += 35
    signals.push(`domain+city:${domain}`)
  }

  return { score, signals, napConsistent, licenseVerified, domain, rootUrl: url, phones: [...phones] }
}

function main() {
  const manifestPath = process.argv[2]
  if (!manifestPath) {
    console.error('Usage: node scripts/ingest/ingest-website-observations.mjs <manifest.json>')
    process.exit(1)
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const { db } = openDb()
  const now = new Date().toISOString()

  // Ensure firecrawl-web source exists
  db.prepare(`
    INSERT OR IGNORE INTO sources (id, jurisdiction_path, name, records, trades_json, url, format, schedule, access, checked, enabled, synced_at)
    VALUES ('firecrawl-web', 'ny', 'Contractor Website Crawl (Firecrawl)', 'licenses', '[]', 'https://firecrawl.dev', 'web-page', 'monthly', 'open', 'opened', 1, ?)
  `).run(now)

  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, 'firecrawl-web', ?, 'running')`).run(runId, now)

  const getBiz = db.prepare(`SELECT * FROM businesses WHERE id = ? LIMIT 1`)
  const getLics = db.prepare(`SELECT license_number, normalized_license_number FROM licenses WHERE business_id = ?`)
  const getContacts = db.prepare(`SELECT c.full_name FROM contacts c JOIN contact_business_links cbl ON cbl.contact_id = c.id WHERE cbl.business_id = ?`)
  const insObs = db.prepare(`
    INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at)
    VALUES (?, 'firecrawl-web', ?, 'ny', 'website_page', ?, ?, 200, 'text/markdown', ?, ?, ?, ?)
  `)
  const insExt = db.prepare(`
    INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at)
    VALUES (?, ?, 'website_profile', 'firecrawl-web-v1', '1.0.0', ?, ?, ?, ?, ?)
  `)
  const insClaim = db.prepare(`
    INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 50, ?, ?, 'active')
  `)
  const upsertWebsite = db.prepare(`
    INSERT INTO websites (id, business_id, domain, root_url, claimed_licenses_json, claimed_trades_json, service_areas_json, nap_consistent, license_verified, last_crawled_at)
    VALUES (?, ?, ?, ?, '[]', ?, ?, ?, ?, ?)
    ON CONFLICT(domain) DO UPDATE SET
      business_id = excluded.business_id,
      root_url = excluded.root_url,
      claimed_trades_json = excluded.claimed_trades_json,
      service_areas_json = excluded.service_areas_json,
      nap_consistent = excluded.nap_consistent,
      license_verified = excluded.license_verified,
      last_crawled_at = excluded.last_crawled_at
  `)
  const updBiz = db.prepare(`
    UPDATE businesses
    SET primary_domain = ?,
        primary_email = COALESCE(primary_email, ?),
        updated_at = ?
    WHERE id = ?
  `)
  const upsertProfile = db.prepare(`
    INSERT OR IGNORE INTO business_profiles (id, business_id, platform, url, source_kind, observation_id, verified, discovered_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const upsertServiceArea = db.prepare(`
    INSERT OR IGNORE INTO business_service_areas (business_id, jurisdiction_path, basis, permit_count_in_area, last_verified_at)
    VALUES (?, ?, 'website_claim', 0, ?)
  `)

  let verifiedSites = 0, rejectedSites = 0, totalProfiles = 0, totalAreas = 0

  for (const item of manifest) {
    const biz = getBiz.get(item.businessId)
    if (!biz) { console.warn('Missing business:', item.businessId); continue }
    const scrape = item.scrapeFile ? JSON.parse(readFileSync(item.scrapeFile, 'utf8')) : item.scrapeData
    const lics = getLics.all(biz.id)
    const contacts = getContacts.all(biz.id)

    const v = verifyOwnership(biz, lics, contacts, scrape)
    if (v.score < 50 || !v.domain) {
      console.log(`  [REJECT score=${v.score}] ${biz.legal_name} -> ${v.domain} (${v.signals.join(', ')})`)
      rejectedSites++
      continue
    }

    // Extract outbound profiles from links + markdown + optional searchProfiles
    const profileMap = new Map()
    for (const rawLink of scrape.links || []) {
      const p = classifyProfileUrl(rawLink)
      if (p) profileMap.set(`${p.platform}|${p.url}`, { ...p, sourceKind: 'website_outbound', verified: 1 })
    }
    for (const extraUrl of item.searchProfiles || []) {
      const p = classifyProfileUrl(extraUrl)
      if (p && !profileMap.has(`${p.platform}|${p.url}`)) {
        profileMap.set(`${p.platform}|${p.url}`, { ...p, sourceKind: 'web_search', verified: 1 })
      }
    }

    // Extract NY service areas mentioned on the website
    const mdText = `${scrape.metadata?.title || ''}\n${scrape.metadata?.description || ''}\n${scrape.markdown || ''}`
    const areas = []
    for (const [path, re] of NY_PLACE_PATTERNS) {
      if (re.test(mdText)) areas.push(path)
    }

    const email = (scrape.emails || []).find(e => !/example\.com|sentry\.io|wixpress/i.test(e)) || null
    const rawBlob = JSON.stringify({ url: v.rootUrl, metadata: scrape.metadata, links: scrape.links, emails: scrape.emails, phoneNumbers: scrape.phoneNumbers, markdown: scrape.markdown })
    const blob = storeObservationBlob(Buffer.from(rawBlob, 'utf8'), 'json')
    const obsId = uuid()
    const extId = uuid()
    const conf = Math.min(1.0, Number((v.score / 100).toFixed(2)))
    const payload = JSON.stringify({ domain: v.domain, email, phones: v.phones, areas, profiles: [...profileMap.values()], signals: v.signals })

    db.exec('BEGIN')
    try {
      insObs.run(obsId, runId, v.rootUrl, v.rootUrl, blob.hash, blob.byteSize, blob.storageUri, now)
      insExt.run(extId, obsId, JSON.stringify({ url: v.rootUrl }), sha256(payload), payload, conf, now)
      insClaim.run(uuid(), extId, obsId, 'business', biz.id, 'domain', v.domain, conf, now)
      if (email) insClaim.run(uuid(), extId, obsId, 'business', biz.id, 'email', email, conf, now)
      for (const a of areas) {
        insClaim.run(uuid(), extId, obsId, 'business', biz.id, 'service_area', a, conf, now)
        upsertServiceArea.run(biz.id, a, now)
        totalAreas++
      }
      upsertWebsite.run(uuid(), biz.id, v.domain, v.rootUrl, biz.trades_json || '[]', JSON.stringify(areas), v.napConsistent, v.licenseVerified, now)
      updBiz.run(v.domain, email, now, biz.id)
      for (const p of profileMap.values()) {
        upsertProfile.run(uuid(), biz.id, p.platform, p.url, p.sourceKind, obsId, p.verified, now)
        insClaim.run(uuid(), extId, obsId, 'business', biz.id, `profile_${p.platform}`, p.url, conf, now)
        totalProfiles++
      }
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }

    verifiedSites++
    console.log(`  [VERIFIED score=${v.score}] ${biz.legal_name} -> ${v.domain} | signals=[${v.signals.join(', ')}] | profiles=${profileMap.size} | areas=${areas.length}`)
  }

  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=?, extractions_count=? WHERE id=?`)
    .run(new Date().toISOString(), verifiedSites, verifiedSites, runId)
  console.log(`\nWebsite pilot complete: ${verifiedSites} verified, ${rejectedSites} rejected, ${totalProfiles} external profiles, ${totalAreas} website_claim service areas.`)
}

main()
