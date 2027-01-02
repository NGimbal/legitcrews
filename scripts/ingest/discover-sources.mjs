#!/usr/bin/env node
/**
 * Loop 0 — Automated Source Discovery & Catalog Watcher (NY + DC, $0 zero-LLM)
 * 1. Stamps adapter_type + watermark_field + last_watermark onto active NY + DC sources.
 * 2. Watches known ArcGIS FeatureServer hosts for newly published layers/tables (e.g., DC 2027 permits, 2022-2025 backfill, Trade Name/Corporate Reg).
 * 3. Watches Socrata Discovery API across NY domains (data.ny.gov, data.cityofnewyork.us, data.buffalony.gov) for new contractor/license/permit feeds.
 * 4. Inserts newly discovered URLs into `source_candidates` without overwriting human review decisions.
 */
import { openDb, uuid } from './db.mjs'

const UA = 'LegitCrewsDiscovery/1.0 (hello@legitcrews.com)'

const ARCGIS_WATCH = [
  {
    jurisdiction: 'dc',
    baseUrl: 'https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer',
    parentUrl: 'https://opendata.dc.gov',
    filterRe: /(permit|license|contractor|trade)/i,
  },
  {
    jurisdiction: 'dc',
    baseUrl: 'https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Business_Licensing_and_Grants_WebMercator/FeatureServer',
    parentUrl: 'https://opendata.dc.gov',
    filterRe: /(corporate|trade name|license|certified business|occupancy)/i,
  },
]

const SOCRATA_DOMAINS = [
  { domain: 'data.cityofnewyork.us', jurisdiction: 'ny/new-york-city' },
  { domain: 'data.buffalony.gov', jurisdiction: 'ny/erie/buffalo' },
  { domain: 'data.ny.gov', jurisdiction: 'ny' },
]

function guessRecords(title) {
  const s = String(title || '').toLowerCase()
  if (/permit|alteration|filing|construction/.test(s)) return 'permits'
  if (/license|contractor|electrician|plumber|certified business/.test(s)) return 'licenses'
  if (/corporate|trade name|entity|beneficial/.test(s)) return 'corporate'
  return 'unknown'
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.json()
}

const NOISE_RE = /\b(film|parade|street event|sidewalk cafe|parking|towing|liquor|alcohol|food|restaurant|taxi|tlc|pet|dog|tobacco|cannabis|real estate|notary|barber|cosmetology|hair|nail|massage|tattoo|lottery|fishing|hunting|boat|yacht|pedicab|sightseeing|vendor|amusement|laundry|garage sale|special event|tree|block party|newsstand|stoop|catering|bingo|games of chance|electronic cigarette|secondhand|pawnbroker|locksmith|process server|debt collection|employment agency|child care|day care|school|hospital|nursing|pharmacy|medicaid|insurance|bank|mortgage|securities|attorney|lawyer|court)\b/i
const TRADE_CONSTRUCTION_RE = /\b(building permit|construction|contractor|electric|plumb|hvac|mechanical|elevator|boiler|sprinkler|fire suppression|demolition|alteration|home improvement|roof|solar|crane|rigger|scaffold|facade|master |certificate of occupancy|dob |bbl|basic business license|trade name|corporate)\b/i

export function scoreCandidates(db) {
  const auditRow = db.prepare(`SELECT summary_json FROM integrity_audits ORDER BY created_at DESC LIMIT 1`).get()
  const sc = auditRow ? (JSON.parse(auditRow.summary_json || '{}').coverage_scorecard || {}) : {}

  // Index scorecard signals by jurisdiction_path
  const permGapByJuris = new Map()
  for (const r of sc.permit_coverage || []) {
    const prev = permGapByJuris.get(r.jurisdiction_path)
    if (!prev || r.licensed_biz_pct < prev.licensed_biz_pct) permGapByJuris.set(r.jurisdiction_path, r)
  }
  const unlicByJuris = new Map()
  for (const r of sc.unlicensed_active_holders || []) unlicByJuris.set(r.jurisdiction_path, r)

  const projGapByJuris = new Map()
  for (const r of sc.project_coverage || []) projGapByJuris.set(r.jurisdiction_path, r)

  // High-volume licensed jurisdictions with 0 local permits
  const licNoPermitByJuris = new Map()
  for (const r of db.prepare(`
    SELECT l.jurisdiction_path, COUNT(DISTINCT l.business_id) AS biz_count
    FROM licenses l
    WHERE l.jurisdiction_path NOT IN (SELECT DISTINCT jurisdiction_path FROM permits)
      AND l.jurisdiction_path LIKE '%/%'
    GROUP BY l.jurisdiction_path
    HAVING biz_count >= 100
  `).all()) {
    licNoPermitByJuris.set(r.jurisdiction_path, r.biz_count)
  }

  // Local business counts per jurisdiction for thin/zero county detection
  const localBizByJuris = new Map()
  for (const r of db.prepare(`
    SELECT jurisdiction_path, COUNT(DISTINCT business_id) AS n
    FROM business_service_areas
    WHERE basis != 'state_license'
    GROUP BY jurisdiction_path
  `).all()) {
    localBizByJuris.set(r.jurisdiction_path, r.n)
  }

  const cands = db.prepare(`SELECT id, jurisdiction_path, host_platform, records_guess, title, url, last_modified_remote, status FROM source_candidates`).all()
  const upd = db.prepare(`UPDATE source_candidates SET impact_score = ?, impact_rationale = ? WHERE id = ?`)

  db.exec('BEGIN')
  try {
    for (const c of cands) {
      let score = 15 // baseline
      const reasons = []
      const title = String(c.title || '')
      const jp = c.jurisdiction_path
      const isNoise = NOISE_RE.test(title) && !TRADE_CONSTRUCTION_RE.test(title)

      if (isNoise) {
        score = 5
        reasons.push('Non-construction dataset (low relevance)')
      } else {
        if (TRADE_CONSTRUCTION_RE.test(title)) score += 15

        // Pillar 1A: Licenses closing unlicensed permit-holder gaps
        if (c.records_guess === 'licenses' || c.records_guess === 'corporate') {
          const unlic = unlicByJuris.get(jp)
          const pgap = permGapByJuris.get(jp)
          if (unlic && unlic.unlicensed_pct >= 25) {
            const lift = Math.min(45, Math.round(unlic.unlicensed_pct * 0.5))
            score += lift
            reasons.push(`Closes ${unlic.unlicensed_pct}% unlicensed-holder gap (${unlic.unlicensed_holders} pros)`)
          } else if (pgap && pgap.licensed_biz_pct < 80) {
            score += 30
            reasons.push(`Lifts ${pgap.licensed_biz_pct}% licensed-permit rate`)
          }
        }

        // Pillar 1B: Permits unlocking jurisdictions with many licenses & 0 local permits
        if (c.records_guess === 'permits') {
          const noPermBiz = licNoPermitByJuris.get(jp)
          if (noPermBiz) {
            score += 50
            reasons.push(`Unlocks permits for ${noPermBiz.toLocaleString('en-US')} licensed pros (0 local permits)`)
          } else if (/2027/i.test(title)) {
            score += 35
            reasons.push('Current-year 2027 permit feed')
          } else if (/202[2-5]/i.test(title)) {
            score += 20
            reasons.push('Multi-year permit history backfill')
          } else if (/plumb|boiler|demolit|elevator|electr|solar|occupancy/i.test(title)) {
            score += 25
            reasons.push('Specialty trade / lifecycle permit feed')
          }
        }

        // Pillar 2: Projects without contractors
        const proj = projGapByJuris.get(jp)
        if (proj && proj.zero_contractors >= 50) {
          score += 15
          reasons.push(`Helps attribute ${proj.zero_contractors} contractor-less projects`)
        }

        // Pillar 3: Geographic / thin-county coverage
        const localN = localBizByJuris.get(jp) ?? 0
        if (jp.includes('/') && localN === 0) {
          score += 35
          reasons.push('Fills zero-local county/city gap')
        } else if (jp.includes('/') && localN < 25) {
          score += 20
          reasons.push(`Strengthens thin locality (${localN} local pros)`)
        } else if (!jp.includes('/') && jp === 'ny') {
          score += 15
          reasons.push('Statewide NY coverage (62 counties)')
        }

        // Pillar 4: Freshness & API quality
        if (c.last_modified_remote && c.last_modified_remote >= '2026-01-01') {
          score += 10
          reasons.push(`Fresh (${c.last_modified_remote})`)
        }
        if (c.host_platform === 'socrata' || c.host_platform === 'arcgis') {
          score += 10
        }
      }

      score = Math.max(0, Math.min(100, score))
      const rationale = reasons.length ? reasons.slice(0, 3).join(' · ') : 'Baseline candidate'
      upd.run(score, rationale, c.id)
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

async function main() {
  const { db } = openDb()
  const now = new Date().toISOString()
  const scoreOnly = process.argv.includes('--score-only')

  // 1. Ensure active NY + DC daily permit sources have adapter metadata & current watermarks
  const activeAdapters = [
    ['ny-new-york-city-building-permits', 'socrata', 'issued_date'],
    ['ny-nyc-dob-electrical-permits', 'socrata', 'permit_issued_date'],
    ['ny-nyc-dob-elevator-permits', 'socrata', 'permit_entire_date'],
    ['ny-erie-buffalo-building-permits', 'socrata', 'issued'],
    ['ny-onondaga-syracuse-building-permits', 'arcgis', 'Issue_Date'],
    ['dc-building-permits-2026', 'arcgis', 'ISSUE_DATE'],
    ['dc-basic-business-licenses', 'arcgis', 'DATAREFRESHEDON'],
    ['dc-dslbd-cbe', 'arcgis', 'GIS_LAST_MOD_DTTM'],
  ]
  const updMeta = db.prepare(`
    UPDATE sources SET
      lifecycle_status = 'active',
      adapter_type = ?,
      watermark_field = ?,
      last_watermark = COALESCE(
        (SELECT date_max FROM source_coverage WHERE source_coverage.source_id = sources.id LIMIT 1),
        last_watermark
      )
    WHERE id = ?
  `)
  for (const [id, adapter, wm] of activeAdapters) updMeta.run(adapter, wm, id)

  // Collect already-cataloged URLs so we don't duplicate active sources
  const knownUrls = new Set(
    db.prepare(`SELECT url FROM sources`).all().map(r => String(r.url || '').replace(/\/$/, '').toLowerCase())
  )

  const upsertCand = db.prepare(`
    INSERT INTO source_candidates (
      id, jurisdiction_path, host_platform, records_guess, title, url, parent_url,
      row_count_estimate, last_modified_remote, fields_preview_json, status, notes, discovered_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'discovered', ?, ?)
    ON CONFLICT(url) DO UPDATE SET
      title = excluded.title,
      last_modified_remote = COALESCE(excluded.last_modified_remote, source_candidates.last_modified_remote),
      row_count_estimate = COALESCE(excluded.row_count_estimate, source_candidates.row_count_estimate)
  `)

  let newCandidates = 0
  let totalChecked = 0

  // 2. ArcGIS FeatureServer layer watcher
  if (!scoreOnly) {
  console.log('=== 1/2: Watching ArcGIS FeatureServer catalogs (NY + DC) ===')
  for (const host of ARCGIS_WATCH) {
    try {
      const meta = await fetchJson(`${host.baseUrl}?f=json`)
      const entries = [...(meta.layers || []), ...(meta.tables || [])]
      for (const e of entries) {
        if (!host.filterRe.test(e.name || '')) continue
        // Skip very old pre-2022 annual permit layers to keep candidate queue high-signal
        const yrM = String(e.name).match(/\b(20\d{2})\b/)
        if (yrM && Number(yrM[1]) < 2022) continue
        totalChecked++
        const layerUrl = `${host.baseUrl}/${e.id}`
        if (knownUrls.has(layerUrl.toLowerCase())) continue
        const res = upsertCand.run(
          uuid(), host.jurisdiction, 'arcgis', guessRecords(e.name),
          e.name, layerUrl, host.parentUrl, null, null, '[]',
          `Auto-discovered layer/table ${e.id} on ${host.baseUrl}`, now
        )
        if (res.changes > 0) newCandidates++
      }
    } catch (err) {
      console.error(`  ArcGIS watch failed for ${host.baseUrl}:`, err.message)
    }
  }

  // 3. Socrata Discovery API watcher
  console.log('=== 2/2: Watching Socrata Discovery API (NY domains) ===')
  for (const sd of SOCRATA_DOMAINS) {
    for (const q of ['building permits', 'contractor license']) {
      try {
        const url = `https://api.us.socrata.com/api/catalog/v1?q=${encodeURIComponent(q)}&domains=${sd.domain}&limit=15`
        const data = await fetchJson(url)
        for (const r of data.results || []) {
          const id = r.resource?.id
          const name = r.resource?.name || ''
          const updated = (r.resource?.updatedAt || '').slice(0, 10)
          if (!id || !updated || updated < '2025-01-01') continue
          if (!/(permit|license|contractor|electric|plumb|elevator|building)/i.test(name)) continue
          totalChecked++
          const apiUrl = `https://${sd.domain}/resource/${id}.json`
          if (knownUrls.has(apiUrl.toLowerCase())) continue
          const cols = (r.resource?.columns_field_name || []).slice(0, 12)
          const res = upsertCand.run(
            uuid(), sd.jurisdiction, 'socrata', guessRecords(name),
            name, apiUrl, r.permalink || `https://${sd.domain}/d/${id}`,
            null, updated, JSON.stringify(cols),
            `Auto-discovered via Socrata catalog query "${q}" on ${sd.domain}`, now
          )
          if (res.changes > 0) newCandidates++
        }
      } catch (err) {
        console.error(`  Socrata watch failed for ${sd.domain} (${q}):`, err.message)
      }
    }
  }

  }

  // 4. Score & rank every candidate by expected lift on the 4 Coverage Scorecard pillars
  scoreCandidates(db)

  const allCands = db.prepare(`SELECT jurisdiction_path, host_platform, records_guess, title, status, last_modified_remote, impact_score, impact_rationale FROM source_candidates ORDER BY impact_score DESC, jurisdiction_path, title`).all()
  console.log(`\nDiscovery complete: checked ${totalChecked} remote endpoints, ${allCands.length} candidate(s) ranked by Coverage Scorecard impact:`)
  for (const c of allCands.slice(0, 25)) {
    console.log(`  [${String(c.impact_score).padStart(3)}] [${c.status.padEnd(10)}] ${c.jurisdiction_path.padEnd(18)} | ${c.records_guess.padEnd(9)} | ${c.title} — ${c.impact_rationale}`)
  }
  db.close()
}

main().catch(err => { console.error(err); process.exit(1) })
