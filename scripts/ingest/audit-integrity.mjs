#!/usr/bin/env node
/**
 * Loop 3 — Automated Data-Integrity, Linking & Coverage Gap Watchdog (NY + DC)
 * Checks hard invariants (FTS sync, Plan 12 single-confirmed-project rule, placeholder names),
 * soft quality warnings (unmatched permit rates, aggregator website domains, stale watermarks),
 * and generates a ranked Coverage Gap Matrix feeding back into Loop 0.
 * Persists every audit snapshot into `integrity_audits`.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { openDb, uuid } from './db.mjs'
import { countiesIn, slug } from '../../src/lib/maps.mjs'

const ROOT = resolve(import.meta.dirname, '../..')

const AGGREGATOR_DOMAINS = [
  'yelp.com', 'bbb.org', 'linkedin.com', 'facebook.com', 'instagram.com',
  'buildzoom.com', 'thumbtack.com', 'angi.com', 'houzz.com', 'guildquality.com',
  'about.me', 'permitcore.io', 'mapquest.com', 'yellowpages.com', 'manta.com',
]

function run() {
  const { db } = openDb()
  const now = new Date().toISOString()
  const findings = []
  let hardFail = false
  let hasWarn = false

  const addFinding = (severity, code, message, detail = {}) => {
    findings.push({ severity, code, message, detail })
    if (severity === 'fail') hardFail = true
    if (severity === 'warn') hasWarn = true
  }

  // 1. Hard invariant: businesses_fts must stay in 1:1 sync with businesses
  const bizCount = db.prepare(`SELECT COUNT(*) c FROM businesses`).get().c
  const ftsCount = db.prepare(`SELECT COUNT(*) c FROM businesses_fts`).get().c
  if (bizCount !== ftsCount) {
    addFinding('fail', 'fts_drift', `businesses (${bizCount}) != businesses_fts (${ftsCount})`, { bizCount, ftsCount })
  }

  // 2. Hard invariant (Plan 12): No permit may have >1 confirmed project membership
  const dupConfirmed = db.prepare(`
    SELECT COUNT(*) c FROM (
      SELECT permit_id FROM project_permits WHERE decision = 'confirmed' GROUP BY permit_id HAVING COUNT(*) > 1
    )
  `).get().c
  if (dupConfirmed > 0) {
    addFinding('fail', 'plan12_duplicate_confirmed', `${dupConfirmed} permits have >1 confirmed project`, { dupConfirmed })
  }

  // 3. Hard invariant: No garbage placeholder businesses ("NA", "NULL", "N/A", "NONE", etc.)
  const placeholders = db.prepare(`
    SELECT id, legal_name FROM businesses
    WHERE license_count = 0
      AND UPPER(TRIM(REPLACE(legal_name, ' ', ''))) IN ('NA', 'NANA', 'NANANA', 'N/A', 'NULL', 'NULLNULL', 'NONE', 'UNKNOWN', 'TBD', 'TEST')
  `).all()
  if (placeholders.length > 0) {
    addFinding('fail', 'placeholder_businesses', `${placeholders.length} placeholder business records detected`, { sample: placeholders.slice(0, 10) })
  }

  // 4. Soft check: Aggregator/directory domains accidentally stored in websites
  const badSites = db.prepare(`
    SELECT domain, COUNT(*) c FROM websites
    WHERE domain IN (${AGGREGATOR_DOMAINS.map(() => '?').join(',')})
    GROUP BY domain
  `).all(...AGGREGATOR_DOMAINS)
  if (badSites.length > 0) {
    addFinding('warn', 'aggregator_websites', `${badSites.length} directory/aggregator domains found in websites table`, { badSites })
  }

  // 5. Soft check: Permit-without-license gap monitor (signals deficient license scraping or linking)
  const permitStats = db.prepare(`
    SELECT source_id, jurisdiction_path, COUNT(*) total,
      SUM(CASE WHEN is_owner_builder = 0 THEN 1 ELSE 0 END) non_owner,
      SUM(CASE WHEN is_owner_builder = 0 AND license_id IS NOT NULL THEN 1 ELSE 0 END) lic_linked,
      SUM(CASE WHEN is_owner_builder = 0 AND business_id IS NOT NULL THEN 1 ELSE 0 END) biz_linked,
      MAX(issued_on) max_issued
    FROM permits
    GROUP BY source_id, jurisdiction_path
  `).all()
  for (const s of permitStats) {
    const bizRate = s.non_owner > 0 ? s.biz_linked / s.non_owner : 1
    const licRate = s.non_owner > 0 ? s.lic_linked / s.non_owner : 1
    if (bizRate < 0.65) {
      addFinding('warn', 'low_permit_business_match', `${s.source_id} matched only ${(bizRate * 100).toFixed(1)}% of non-owner permits to businesses`, s)
    }
    if (licRate < 0.25 && s.non_owner > 500) {
      addFinding('info', 'low_permit_license_link', `${s.source_id}: ${(licRate * 100).toFixed(1)}% direct license_id link (${(bizRate * 100).toFixed(1)}% business link) — candidate for deeper license linking`, s)
    }
  }

  // 6. Coverage Gap Matrix: high-volume NY/DC jurisdictions with licenses but 0 local permits
  const licNoPermitGaps = db.prepare(`
    SELECT l.jurisdiction_path, COUNT(DISTINCT l.business_id) AS licensed_businesses,
      (SELECT COUNT(*) FROM permits p WHERE p.jurisdiction_path = l.jurisdiction_path) AS local_permits
    FROM licenses l
    GROUP BY l.jurisdiction_path
    HAVING licensed_businesses >= 500 AND local_permits = 0
    ORDER BY licensed_businesses DESC
  `).all()
  if (licNoPermitGaps.length > 0) {
    addFinding('info', 'coverage_gap_no_permits', `${licNoPermitGaps.length} high-volume licensed jurisdictions have 0 local permits`, { jurisdictions: licNoPermitGaps })
  }

  // 7. Coverage Scorecard (4 Pillars: Permit->License, Projects w/o Contractors, Unlicensed Active Holders, Geographic County Coverage)
  const permitCoverage = db.prepare(`
    SELECT p.jurisdiction_path, p.source_id, COUNT(*) total,
      SUM(CASE WHEN p.is_owner_builder = 1 THEN 1 ELSE 0 END) owner_builder,
      SUM(CASE WHEN p.is_owner_builder = 0 AND p.business_id IS NULL THEN 1 ELSE 0 END) no_contractor,
      SUM(CASE WHEN p.is_owner_builder = 0 AND p.business_id IS NOT NULL THEN 1 ELSE 0 END) with_contractor,
      SUM(CASE WHEN p.is_owner_builder = 0 AND b.license_count > 0 THEN 1 ELSE 0 END) with_licensed_biz
    FROM permits p
    LEFT JOIN businesses b ON b.id = p.business_id
    GROUP BY p.jurisdiction_path, p.source_id
    ORDER BY p.jurisdiction_path, p.source_id
  `).all().map(r => {
    const nonOwner = r.total - r.owner_builder
    return {
      ...r,
      non_owner: nonOwner,
      contractor_pct: nonOwner > 0 ? Number(((r.with_contractor / nonOwner) * 100).toFixed(1)) : 0,
      licensed_biz_pct: nonOwner > 0 ? Number(((r.with_licensed_biz / nonOwner) * 100).toFixed(1)) : 0,
    }
  })

  const projectCoverage = db.prepare(`
    SELECT pr.jurisdiction_path, COUNT(*) total_projects,
      SUM(CASE WHEN EXISTS (SELECT 1 FROM project_participants pp WHERE pp.project_id = pr.id) THEN 1 ELSE 0 END) with_contractor,
      SUM(CASE WHEN NOT EXISTS (SELECT 1 FROM project_participants pp WHERE pp.project_id = pr.id) THEN 1 ELSE 0 END) zero_contractors
    FROM projects pr
    GROUP BY pr.jurisdiction_path
    ORDER BY pr.jurisdiction_path
  `).all().map(r => ({
    ...r,
    coverage_pct: r.total_projects > 0 ? Number(((r.with_contractor / r.total_projects) * 100).toFixed(1)) : 0,
  }))

  const unlicensedActiveHolders = db.prepare(`
    SELECT p.jurisdiction_path,
      COUNT(DISTINCT b.id) active_permit_holders,
      SUM(CASE WHEN b.license_count = 0 THEN 1 ELSE 0 END) unlicensed_holders
    FROM (SELECT DISTINCT business_id, jurisdiction_path FROM permits WHERE business_id IS NOT NULL) p
    JOIN businesses b ON b.id = p.business_id
    WHERE b.permit_count >= 3
    GROUP BY p.jurisdiction_path
    ORDER BY p.jurisdiction_path
  `).all().map(r => ({
    ...r,
    unlicensed_pct: r.active_permit_holders > 0 ? Number(((r.unlicensed_holders / r.active_permit_holders) * 100).toFixed(1)) : 0,
  }))

  let geoCoverage = []
  try {
    const placeCounts = JSON.parse(readFileSync(resolve(ROOT, 'places/counts.json'), 'utf8')).places || {}
    for (const st of ['ny', 'dc']) {
      const counties = countiesIn(st).map(c => {
        const path = st === 'dc' ? 'dc' : `${st}/${slug(c.name)}`
        return { name: c.label, path, businesses: placeCounts[path]?.businesses || 0 }
      })
      const zero = counties.filter(c => c.businesses === 0)
      const thin = counties.filter(c => c.businesses > 0 && c.businesses < 25)
      const strong = counties.filter(c => c.businesses >= 25)
      const statePool = db.prepare(`SELECT COUNT(DISTINCT business_id) c FROM business_service_areas WHERE jurisdiction_path = ? AND basis = 'state_license'`).get(st).c
      geoCoverage.push({
        state: st.toUpperCase(),
        total_counties: counties.length,
        strong_counties: strong.length,
        thin_counties: thin.length,
        zero_local_counties: zero.length,
        zero_county_names: zero.map(c => c.name),
        statewide_pool: statePool,
        effective_coverage_pct: Number((((counties.length - (statePool > 0 ? 0 : zero.length)) / Math.max(1, counties.length)) * 100).toFixed(1)),
      })
    }
  } catch {}

  // 8. Summary KPIs
  const summary = {
    businesses: bizCount,
    indexable: db.prepare(`SELECT COUNT(*) c FROM businesses WHERE is_indexable = 1`).get().c,
    licenses: db.prepare(`SELECT COUNT(*) c FROM licenses`).get().c,
    permits: db.prepare(`SELECT COUNT(*) c FROM permits`).get().c,
    websites: db.prepare(`SELECT COUNT(*) c FROM websites`).get().c,
    websites_with_whois: db.prepare(`SELECT COUNT(*) c FROM websites WHERE registered_on IS NOT NULL`).get().c,
    websites_with_logo: db.prepare(`SELECT COUNT(*) c FROM websites WHERE logo_url IS NOT NULL`).get().c,
    properties: db.prepare(`SELECT COUNT(*) c FROM properties`).get().c,
    projects: db.prepare(`SELECT COUNT(*) c FROM projects`).get().c,
    confirmed_project_permits: db.prepare(`SELECT COUNT(*) c FROM project_permits WHERE decision = 'confirmed'`).get().c,
    candidate_sources: db.prepare(`SELECT COUNT(*) c FROM source_candidates WHERE status = 'discovered'`).get().c,
    permit_sources: permitStats,
    coverage_scorecard: {
      permit_coverage: permitCoverage,
      project_coverage: projectCoverage,
      unlicensed_active_holders: unlicensedActiveHolders,
      geographic_coverage: geoCoverage,
    },
  }

  const status = hardFail ? 'fail' : hasWarn ? 'warn' : 'pass'
  db.prepare(`INSERT INTO integrity_audits (id, scope, status, summary_json, findings_json, created_at) VALUES (?, 'ny+dc', ?, ?, ?, ?)`)
    .run(uuid(), status, JSON.stringify(summary), JSON.stringify(findings), now)

  console.log(`\n=== LEGITCREWS INTEGRITY AUDIT [${status.toUpperCase()}] (${now}) ===`)
  console.log('Summary:', JSON.stringify({
    businesses: summary.businesses,
    indexable: summary.indexable,
    licenses: summary.licenses,
    permits: summary.permits,
    websites: summary.websites,
    projects: summary.projects,
    candidate_sources: summary.candidate_sources,
  }))
  console.log(`Findings (${findings.length}):`)
  for (const f of findings) {
    console.log(`  [${f.severity.toUpperCase().padEnd(4)}] ${f.code}: ${f.message}`)
  }
  db.close()
  if (hardFail) process.exit(1)
}

run()
