#!/usr/bin/env node
/**
 * Domain Registration Recency (RDAP / WHOIS) Enricher
 * Looks up official ICANN RDAP (with macOS `whois` fallback) for all rows in `websites`
 * where `registered_on IS NULL`, stores `registered_on`, `expires_on`, `registrar`, `whois_checked_at`,
 * and records provenance in `observations -> extractions -> claims` (authority_rank = 90).
 */
import { execFileSync } from 'node:child_process'
import { openDb, sha256, storeObservationBlob, uuid } from './db.mjs'

const CONCURRENCY = 8

function rootDomain(host) {
  const parts = String(host || '').toLowerCase().replace(/^www\./, '').split('.').filter(Boolean)
  if (parts.length <= 2) return parts.join('.')
  // Handle simple two-part SLDs if any, otherwise last 2 labels
  return parts.slice(-2).join('.')
}

function rdapUrlFor(domain) {
  const tld = domain.split('.').pop()
  if (tld === 'com') return `https://rdap.verisign.com/com/v1/domain/${domain}`
  if (tld === 'net') return `https://rdap.verisign.com/net/v1/domain/${domain}`
  return `https://rdap.org/domain/${domain}`
}

function extractRegistrarFromRdap(j) {
  for (const ent of j.entities || []) {
    if ((ent.roles || []).includes('registrar')) {
      const vcard = ent.vcardArray?.[1] || []
      const fn = vcard.find(x => x[0] === 'fn')
      if (fn?.[3]) return String(fn[3]).trim()
    }
  }
  return null
}

async function lookupRdap(domain) {
  const url = rdapUrlFor(domain)
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 10000)
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { Accept: 'application/rdap+json, application/json', 'User-Agent': 'LegitCrewsRDAP/1.0 (hello@legitcrews.com)' },
    })
    clearTimeout(timer)
    if (!res.ok) return null
    const j = await res.json()
    const events = j.events || []
    const reg = events.find(e => e.eventAction === 'registration')?.eventDate || null
    const exp = events.find(e => e.eventAction === 'expiration')?.eventDate || null
    const registrar = extractRegistrarFromRdap(j)
    return {
      sourceUrl: res.url || url,
      registeredOn: reg ? String(reg).slice(0, 10) : null,
      expiresOn: exp ? String(exp).slice(0, 10) : null,
      registrar,
      raw: j,
    }
  } catch {
    clearTimeout(timer)
    return null
  }
}

function lookupWhoisCli(domain) {
  try {
    const out = execFileSync('whois', [domain], { encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] })
    const regMatch = out.match(/Creation Date:\s*(\d{4}-\d{2}-\d{2})/i)
      || out.match(/Domain Registration Date:\s*([^\r\n]+)/i)
      || out.match(/Created On:\s*(\d{4}-\d{2}-\d{2})/i)
    const expMatch = out.match(/Registry Expiry Date:\s*(\d{4}-\d{2}-\d{2})/i)
      || out.match(/Expiration Date:\s*(\d{4}-\d{2}-\d{2})/i)
    const regStr = regMatch?.[1] ? new Date(regMatch[1]).toISOString().slice(0, 10) : null
    const expStr = expMatch?.[1] ? new Date(expMatch[1]).toISOString().slice(0, 10) : null
    const registrar = out.match(/Registrar:\s*([^\r\n]+)/i)?.[1]?.trim() || null
    if (!regStr && !expStr) return null
    return {
      sourceUrl: `whois://${domain}`,
      registeredOn: regStr && !Number.isNaN(Date.parse(regStr)) ? regStr : null,
      expiresOn: expStr && !Number.isNaN(Date.parse(expStr)) ? expStr : null,
      registrar,
      raw: { whois: out.slice(0, 2000) },
    }
  } catch {
    return null
  }
}

async function lookupDomain(domain) {
  const rd = rootDomain(domain)
  const r = await lookupRdap(rd)
  if (r?.registeredOn) return r
  return lookupWhoisCli(rd) || r
}

async function main() {
  const { db } = openDb()
  const now = new Date().toISOString()

  db.prepare(`
    INSERT OR IGNORE INTO sources (id, jurisdiction_path, name, records, trades_json, url, format, schedule, access, checked, enabled, synced_at)
    VALUES ('rdap-whois', 'ny', 'ICANN RDAP / WHOIS Domain Registry', 'licenses', '[]', 'https://rdap.org', 'api', 'quarterly', 'open', 'opened', 1, ?)
  `).run(now)

  const targets = db.prepare(`SELECT id, business_id, domain FROM websites WHERE registered_on IS NULL ORDER BY domain ASC`).all()
  console.log(`Looking up RDAP/WHOIS registration dates for ${targets.length} verified websites...`)
  if (!targets.length) return

  const runId = uuid()
  db.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, 'rdap-whois', ?, 'running')`).run(runId, now)

  const results = []
  let idx = 0
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (idx < targets.length) {
      const cur = targets[idx++]
      const info = await lookupDomain(cur.domain)
      results.push({ ...cur, info })
    }
  })
  await Promise.all(workers)

  const updWeb = db.prepare(`UPDATE websites SET registered_on = ?, expires_on = ?, registrar = ?, whois_checked_at = ? WHERE id = ?`)
  const insObs = db.prepare(`
    INSERT INTO observations (id, source_id, run_id, jurisdiction_path, source_kind, url, final_url, http_status, content_type, content_sha256, byte_size, storage_uri, observed_at)
    VALUES (?, 'rdap-whois', ?, 'ny', 'website_page', ?, ?, 200, 'application/json', ?, ?, ?, ?)
  `)
  const insExt = db.prepare(`
    INSERT INTO extractions (id, observation_id, record_type, extractor_name, extractor_version, source_locator_json, record_sha256, payload_json, confidence, extracted_at)
    VALUES (?, ?, 'website_profile', 'rdap-v1', '1.0.0', ?, ?, ?, 1.0, ?)
  `)
  const insClaim = db.prepare(`
    INSERT INTO claims (id, extraction_id, observation_id, subject_type, subject_id, predicate, value_text, authority_rank, confidence, observed_at, status)
    VALUES (?, ?, ?, 'business', ?, ?, ?, 90, 1.0, ?, 'active')
  `)

  let found = 0, missed = 0
  const ageBuckets = { '<1yr': 0, '1-3yr': 0, '3-10yr': 0, '10-20yr': 0, '20+yr': 0 }
  const curYear = new Date().getUTCFullYear()

  db.exec('BEGIN')
  try {
    for (const r of results) {
      if (!r.info || !r.info.registeredOn) {
        updWeb.run(null, null, null, now, r.id)
        missed++
        continue
      }
      const { sourceUrl, registeredOn, expiresOn, registrar, raw } = r.info
      const rawJson = JSON.stringify({ domain: r.domain, registeredOn, expiresOn, registrar, raw })
      const blob = storeObservationBlob(Buffer.from(rawJson, 'utf8'), 'json')
      const obsId = uuid()
      const extId = uuid()
      const payload = JSON.stringify({ domain: r.domain, registeredOn, expiresOn, registrar })

      insObs.run(obsId, runId, sourceUrl, sourceUrl, blob.hash, blob.byteSize, blob.storageUri, now)
      insExt.run(extId, obsId, JSON.stringify({ domain: r.domain }), sha256(payload), payload, now)
      insClaim.run(uuid(), extId, obsId, r.business_id, 'domain_registered_on', registeredOn, now)
      if (registrar) insClaim.run(uuid(), extId, obsId, r.business_id, 'domain_registrar', registrar, now)
      updWeb.run(registeredOn, expiresOn, registrar, now, r.id)
      found++

      const age = curYear - Number(registeredOn.slice(0, 4))
      if (age < 1) ageBuckets['<1yr']++
      else if (age < 3) ageBuckets['1-3yr']++
      else if (age < 10) ageBuckets['3-10yr']++
      else if (age < 20) ageBuckets['10-20yr']++
      else ageBuckets['20+yr']++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  db.prepare(`UPDATE ingest_runs SET finished_at=?, status='succeeded', observations_count=?, extractions_count=? WHERE id=?`)
    .run(new Date().toISOString(), found, found, runId)

  console.log(`RDAP/WHOIS complete: ${found} resolved, ${missed} unavailable.`)
  console.log('Domain age distribution:', ageBuckets)
  const oldest = db.prepare(`SELECT domain, registered_on, registrar FROM websites WHERE registered_on IS NOT NULL ORDER BY registered_on ASC LIMIT 5`).all()
  const newest = db.prepare(`SELECT domain, registered_on, registrar FROM websites WHERE registered_on IS NOT NULL ORDER BY registered_on DESC LIMIT 5`).all()
  console.log('Oldest domains:', oldest)
  console.log('Newest domains:', newest)
}

main().catch(err => { console.error(err); process.exit(1) })
