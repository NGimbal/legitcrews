/**
 * crewlegit Cloudflare Worker
 * Sub-20ms FTS5 + Geographic Service-Area Search (/search/, /api/search, /api/businesses)
 * and live D1 Business Profiles (/businesses/:id/) alongside static Astro assets.
 */

import { homepage } from './home.js'
import { handleJobsCallback } from './jobs.js'
import { LIST_MAX_RESULTS, LIST_PAGE_SIZE, cachedSearch, publicListing, rateLimited } from './limits.js'
import { requireOps } from './ops-auth.js'
import { esc, fmtDate, fmtDollars, fmtNum, fmtPhone, fmtTrade, parseJson } from './format.js'
import { MIN_REAL_VALUE, PROJECT_TYPES, filtersToQuery, isStopWord, parseFilters, permitCoverage, permitWindow, queryDirectory, tokenize } from './directory.js'
import { siteFooter, siteHeader } from '../src/lib/chrome.mjs'
import { OG_DIR, ogImageTags, placeCard } from '../src/lib/og.mjs'
import { renderSearch } from './search-page.js'

let cachedCssHref = null
let cachedPlaces = null

const isActiveStatus = s => /^(active|issued|current|valid|approved|registered)$/i.test(String(s || '').trim())

const BASIS_LABELS = {
  local_license: 'Licensed',
  permit_activity: 'Permits',
  hq_location: 'Based',
  website_claim: 'Website',
  state_license: 'Statewide',
}

const PLACE_ALIASES = {
  nyc: 'ny/new-york-city',
  manhattan: 'ny/new-york-city',
  brooklyn: 'ny/new-york-city',
  queens: 'ny/new-york-city',
  bronx: 'ny/new-york-city',
  'staten island': 'ny/new-york-city',
  'new york city': 'ny/new-york-city',
  'white plains': 'ny/westchester',
  'new rochelle': 'ny/westchester',
  'mount vernon': 'ny/westchester',
  'scarsdale': 'ny/westchester',
  'rye': 'ny/westchester',
  'mamaroneck': 'ny/westchester',
  'tarrytown': 'ny/westchester',
  'peekskill': 'ny/westchester',
  'long island': 'ny/nassau',
}

const TRADE_PHRASES = [
  ['home improvement', 'home-improvement'],
  ['home inspection', 'home-inspection'],
  ['home inspector', 'home-inspection'],
  ['home inspectors', 'home-inspection'],
  ['general contractor', 'general'],
  ['general contractors', 'general'],
  ['fire protection', 'fire-protection'],
  ['fire suppression', 'fire-protection'],
  ['public work', 'public-work'],
  ['low voltage', 'low-voltage'],
  ['oil burner', 'hvac'],
  ['air conditioning', 'hvac'],
  ['electricians', 'electrical'],
  ['electrician', 'electrical'],
  ['electrical', 'electrical'],
  ['plumbers', 'plumbing'],
  ['plumber', 'plumbing'],
  ['plumbing', 'plumbing'],
  ['elevators', 'elevator'],
  ['elevator', 'elevator'],
  ['inspectors', 'home-inspection'],
  ['inspector', 'home-inspection'],
  ['hvac', 'hvac'],
  ['heating', 'hvac'],
  ['mold', 'mold'],
  ['gc', 'general'],
]

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function stripPhrase(text, phrase) {
  return text.replace(new RegExp(`\\b${escapeRe(phrase)}\\b`, 'gi'), ' ').replace(/\s+/g, ' ').trim()
}

function parseSearchIntent(rawQ, places, explicitPlace = '', explicitTrade = '') {
  let rem = String(rawQ || '').trim()
  let resolvedPlace = explicitPlace
  let resolvedPlaceLabel = ''
  let resolvedTrade = explicitTrade
  let inferredPlace = false
  let inferredTrade = false

  if (!resolvedPlace && rem) {
    const lower = ` ${rem.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `
    // 1. Check multi-word & known aliases first (longest phrase first)
    const aliases = Object.entries(PLACE_ALIASES).sort((a, b) => b[0].length - a[0].length)
    for (const [alias, path] of aliases) {
      if (lower.includes(` ${alias} `)) {
        const p = places.find(x => x.path === path)
        if (p) {
          resolvedPlace = p.path
          resolvedPlaceLabel = p.label
          inferredPlace = true
          rem = stripPhrase(rem, alias)
          break
        }
      }
    }
    // 2. Check populated places (businesses > 0) by exact name match (longest name first)
    if (!resolvedPlace) {
      const populated = places
        .filter(p => p.businesses > 0)
        .map(p => ({ p, name: p.label.split(',')[0].replace(/\s+county$/i, '').trim().toLowerCase() }))
        .filter(x => x.name.length >= 3)
        .sort((a, b) => b.name.length - a.name.length || b.p.businesses - a.p.businesses)
      for (const { p, name } of populated) {
        if (lower.includes(` ${name} `)) {
          resolvedPlace = p.path
          resolvedPlaceLabel = p.label
          inferredPlace = true
          rem = stripPhrase(rem, name)
          rem = stripPhrase(rem, 'county')
          rem = stripPhrase(rem, 'ny')
          break
        }
      }
    }
  }

  // Strip lingering stop words & state abbreviation when a place was inferred
  if (inferredPlace) {
    rem = rem.split(/\s+/).filter(w => w && !isStopWord(w.toLowerCase()) && w.toLowerCase() !== 'ny').join(' ').trim()
  }

  // 3. Extract trade intent if remaining text is a trade phrase (e.g. "plumber", "electrician", "home improvement")
  if (!resolvedTrade && rem) {
    const remLower = rem.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    for (const [phrase, slug] of TRADE_PHRASES) {
      if (remLower === phrase) {
        resolvedTrade = slug
        inferredTrade = true
        rem = ''
        break
      }
    }
  }

  return {
    q: rem,
    place: resolvedPlace,
    placeLabel: resolvedPlaceLabel,
    trade: resolvedTrade,
    inferredPlace,
    inferredTrade,
  }
}

async function getCssHref(env) {
  if (cachedCssHref) return cachedCssHref
  try {
    const res = await env.ASSETS.fetch(new Request('https://assets.local/'))
    const html = await res.text()
    const m = html.match(/href="(\/_astro\/[^"]+\.css)"/)
    if (m) cachedCssHref = m[1]
  } catch {}
  return cachedCssHref || '/_astro/Site.css'
}

async function getPlacesIndex(env) {
  if (cachedPlaces) return cachedPlaces
  try {
    const res = await env.ASSETS.fetch(new Request('https://assets.local/search-places.json'))
    if (res.ok) cachedPlaces = await res.json()
  } catch {}
  return cachedPlaces || []
}

function searchPlaces(places, q, limit = 8) {
  if (!q) return []
  const needle = q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const padded = ` ${needle} `
  const tokens = tokenize(q).filter(t => t.length >= 3 && !isStopWord(t))
  const hits = new Map()

  // Direct alias match (e.g. "nyc", "brooklyn", "white plains")
  for (const [alias, path] of Object.entries(PLACE_ALIASES)) {
    if (padded.includes(` ${alias} `) || needle === alias) {
      const p = places.find(x => x.path === path)
      if (p) hits.set(p.path, { ...p, score: 260 })
    }
  }

  for (const p of places) {
    const lbl = p.label.toLowerCase()
    const nameOnly = lbl.split(',')[0].trim()
    const shortName = nameOnly.replace(/\s+county$/i, '').trim()
    let score = 0
    if (lbl === needle || nameOnly === needle || shortName === needle) score = 220
    else if (padded.includes(` ${shortName} `) && shortName.length >= 4) score = 170 + (shortName.includes(' ') ? 30 : 0)
    else if (lbl.startsWith(needle)) score = 140
    else if (lbl.includes(needle)) score = 95
    else if (tokens.length > 0 && !hits.size) {
      // Only fall back to single-token matching if no phrase/alias matched
      for (const tok of tokens) {
        if (nameOnly === tok || nameOnly === `${tok} county`) score = Math.max(score, 100)
        else if (tok.length >= 4 && nameOnly.startsWith(tok)) score = Math.max(score, 60)
      }
    }
    if (score > 0) {
      score += (p.businesses > 0 ? 80 : 0) + (p.confirmed ? 30 : 0) + (p.kind === 'state' ? 12 : p.kind === 'city' ? 8 : 0)
      const prev = hits.get(p.path)
      if (!prev || score > prev.score) hits.set(p.path, { ...p, score })
    }
  }

  return [...hits.values()].sort((a, b) => b.score - a.score || (b.businesses || 0) - (a.businesses || 0) || a.label.localeCompare(b.label)).slice(0, limit)
}

function layout({ title, description, cssHref, query = '', body, canonicalPath = '/search/', robots = 'noindex, follow', card = 'search' }) {
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | crewlegit</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${esc(robots)}">
<link rel="canonical" href="https://crewlegit.com${esc(canonicalPath)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="https://crewlegit.com${esc(canonicalPath)}">
<meta property="og:site_name" content="crewlegit">
<meta property="og:type" content="website">
${ogImageTags(card)}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${esc(cssHref)}">
</head>
<body>
${siteHeader(query)}
<main id="main">${body}</main>
${siteFooter}
</body>
</html>`
}

const directoryDown = err => {
  console.error('Directory query failed', err)
  return Response.json({ error: 'directory_unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
}

// A missing or junk number falls back; anything else is kept inside [min, max].
const intParam = (sp, name, fallback, min, max) => {
  const n = Number.parseInt(sp.get(name) ?? '', 10)
  return Number.isNaN(n) ? fallback : Math.min(Math.max(n, min), max)
}

async function handleApiBusinesses(request, env, ctx) {
  const sp = new URL(request.url).searchParams
  const filters = parseFilters(sp)
  const offset = intParam(sp, 'offset', 0, 0, 1e6)
  if (offset >= LIST_MAX_RESULTS) {
    return Response.json({ error: 'offset_too_deep', message: `Free lists stop at ${LIST_MAX_RESULTS} results. Add a filter to narrow your search.` }, { status: 400 })
  }
  const limit = Math.min(intParam(sp, 'limit', LIST_PAGE_SIZE, 1, LIST_PAGE_SIZE), LIST_MAX_RESULTS - offset)
  return cachedSearch(request, env, ctx, filtersToQuery(filters, { limit, offset }), { browserCache: 'public, max-age=60' }, async () => {
    try {
      const data = await queryDirectory(env.DB, filters, { limit, offset })
      return Response.json({ ...data, businesses: data.businesses.map(publicListing), max_results: LIST_MAX_RESULTS, filters })
    } catch (err) {
      return directoryDown(err)
    }
  })
}

async function handleApiSearch(request, env, ctx) {
  const filters = parseFilters(new URL(request.url).searchParams)
  const { q } = filters
  if (q.length < 2 && !filters.place) return Response.json({ places: [], businesses: [], total: 0 })
  return cachedSearch(request, env, ctx, filtersToQuery(filters), { browserCache: 'public, max-age=30' }, async () => {
    const placesIndex = await getPlacesIndex(env)
    const intent = parseSearchIntent(q, placesIndex, filters.place, filters.trade)
    try {
      const biz = await queryDirectory(env.DB, { ...filters, q: intent.q, place: intent.place, trade: intent.trade }, { limit: 6 })
      return Response.json({
        places: q ? searchPlaces(placesIndex, q, 5) : [],
        businesses: biz.businesses.map(publicListing),
        total: biz.total,
        resolved: { place: intent.place || null, trade: intent.trade || null },
      }, { headers: { 'Cache-Control': 'public, max-age=30' } })
    } catch (err) {
      return directoryDown(err)
    }
  })
}

async function handleSearchPage(request, env, ctx) {
  const sp = new URL(request.url).searchParams
  const typedFilters = parseFilters(sp)
  const typed = typedFilters.q
  const literal = sp.get('literal') === '1'
  const pageSize = LIST_PAGE_SIZE
  let page = intParam(sp, 'page', 1, 1, LIST_MAX_RESULTS / LIST_PAGE_SIZE)

  const [cssHref, places] = await Promise.all([getCssHref(env), getPlacesIndex(env)])
  const key = filtersToQuery(typedFilters, { literal: literal ? 1 : '', page, css: cssHref, og: OG_DIR })
  return cachedSearch(request, env, ctx, key, {}, async () => {
    const intent = literal
      ? { q: typed, place: typedFilters.place, trade: typedFilters.trade, inferredPlace: false, inferredTrade: false }
      : parseSearchIntent(typed, places, typedFilters.place, typedFilters.trade)
    const filters = { ...typedFilters, q: intent.q, place: intent.place, trade: intent.trade }

    let result = null
    try {
      result = await queryDirectory(env.DB, filters, { limit: pageSize, offset: (page - 1) * pageSize })
      const lastPage = Math.max(1, Math.ceil(result.total / pageSize))
      if (page > lastPage) {
        page = lastPage
        result = await queryDirectory(env.DB, filters, { limit: pageSize, offset: (page - 1) * pageSize })
      }
    } catch (err) {
      console.error('Directory query failed', err)
    }

    // A short list in one place can mean its permits don't name the crew. Say so, and count who we left out.
    let gap = null
    if (result && result.total < 25 && filters.place && !filters.q && (filters.projects.length || filters.permits)) {
      try {
        const wider = { ...filters, projects: [], permits: false, minValue: null, maxValue: null, unpriced: false, licensed: true }
        const [coverage, licensed] = await Promise.all([permitCoverage(env.DB, filters), queryDirectory(env.DB, wider, { limit: 1 })])
        if (coverage.total >= 50 && coverage.licensed < coverage.total / 4 && licensed.total > result.total) gap = { ...coverage, wider, crews: licensed.total }
      } catch (err) {
        console.error('Permit coverage check failed', err)
      }
    }

    const { heading, body } = renderSearch({
      filters,
      typed,
      inferred: intent.inferredPlace || intent.inferredTrade,
      literal,
      result,
      gap,
      page,
      pageSize,
      maxResults: LIST_MAX_RESULTS,
      places,
      matchedPlaces: filters.place ? places.filter(p => p.path === filters.place) : typed ? searchPlaces(places, typed, 3) : [],
    })

    return new Response(layout({
      title: heading,
      description: "Look up contractors by trade, place and project, and see the licenses they hold and the permits they've pulled.",
      cssHref,
      query: typed,
      body,
      canonicalPath: '/search/',
      card: filters.place && placeCard(filters.place) !== 'places' ? placeCard(filters.place) : 'search',
    }), { status: result ? 200 : 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  })
}

async function handleBusinessPage(request, env, bizId) {
  const [cssHref, placesIndex, biz] = await Promise.all([
    getCssHref(env),
    getPlacesIndex(env),
    env.DB.prepare(`SELECT * FROM businesses WHERE id = ? LIMIT 1`).bind(bizId).first(),
  ])

  if (!biz) {
    return new Response(layout({
      title: "We couldn't find that business",
      description: "We couldn't find this business on crewlegit.",
      cssHref,
      body: `<div class="wrap page-wide"><h1>We couldn't find that business</h1><p class="lede">We couldn't find a contractor record with that ID. Try searching the <a href="/search/">directory</a>.</p></div>`,
      canonicalPath: `/businesses/${bizId}/`,
    }), { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  }

  // Profiles show the same 12 months of permits that search counts.
  const { since, until } = permitWindow()
  const permitPageSize = 50
  const permitPage = intParam(new URL(request.url).searchParams, 'permits', 1, 1, 10000)

  const [licRes, permRes, permStats, permTypes, contactRes, areaRes, claimsRes, webRes, profRes, affilRes] = await Promise.all([
    env.DB.prepare(`
      SELECT l.*, s.name AS source_name, s.url AS source_url, s.parent_url AS source_parent_url
      FROM licenses l
      LEFT JOIN sources s ON s.id = l.source_id
      WHERE l.business_id = ?
      ORDER BY l.last_verified_at DESC
    `).bind(bizId).all(),
    env.DB.prepare(`
      SELECT p.*, s.name AS source_name, s.url AS source_url, s.parent_url AS source_parent_url
      FROM permits p
      LEFT JOIN sources s ON s.id = p.source_id
      WHERE p.business_id = ? AND p.issued_on BETWEEN ? AND ?
      ORDER BY p.issued_on DESC, p.last_seen_at DESC, p.id
      LIMIT ? OFFSET ?
    `).bind(bizId, since, until, permitPageSize, (permitPage - 1) * permitPageSize).all(),
    env.DB.prepare(`
      WITH recent AS (
        SELECT valuation_usd AS v,
               ROW_NUMBER() OVER (PARTITION BY valuation_usd >= ${MIN_REAL_VALUE} ORDER BY valuation_usd) AS rn,
               COUNT(*) OVER (PARTITION BY valuation_usd >= ${MIN_REAL_VALUE}) AS n
        FROM permits WHERE business_id = ? AND issued_on BETWEEN ? AND ?
      )
      SELECT COUNT(*) AS total, MAX(v) AS max_value,
             AVG(CASE WHEN v >= ${MIN_REAL_VALUE} AND rn IN ((n + 1) / 2, (n + 2) / 2) THEN v END) AS median_value,
             (SELECT COUNT(*) FROM permits WHERE business_id = ? AND issued_on < ?) AS older
      FROM recent
    `).bind(bizId, since, until, bizId, since).first(),
    env.DB.prepare(`
      SELECT project_type, COUNT(*) AS n FROM permits
      WHERE business_id = ? AND issued_on BETWEEN ? AND ? AND project_type <> 'other'
      GROUP BY project_type ORDER BY n DESC LIMIT 3
    `).bind(bizId, since, until).all(),
    env.DB.prepare(`
      SELECT c.id, c.full_name, cbl.role, cbl.last_seen_at
      FROM contact_business_links cbl
      JOIN contacts c ON c.id = cbl.contact_id
      WHERE cbl.business_id = ?
      ORDER BY cbl.last_seen_at DESC
    `).bind(bizId).all(),
    env.DB.prepare(`
      SELECT jurisdiction_path, basis, permit_count_in_area
      FROM business_service_areas
      WHERE business_id = ?
      ORDER BY CASE basis WHEN 'local_license' THEN 1 WHEN 'permit_activity' THEN 2 WHEN 'hq_location' THEN 3 WHEN 'website_claim' THEN 4 ELSE 5 END, jurisdiction_path ASC
    `).bind(bizId).all(),
    env.DB.prepare(`
      SELECT cl.predicate, cl.value_text, cl.authority_rank, cl.observed_at, o.url AS obs_url, s.name AS source_name
      FROM claims cl
      JOIN observations o ON o.id = cl.observation_id
      LEFT JOIN sources s ON s.id = o.source_id
      WHERE cl.predicate <> 'email' AND (
            (cl.subject_type = 'business' AND cl.subject_id = ?)
         OR (cl.subject_type = 'license' AND cl.subject_id IN (SELECT id FROM licenses WHERE business_id = ?))
         OR (cl.subject_type = 'permit' AND cl.subject_id IN (SELECT id FROM permits WHERE business_id = ?)))
      ORDER BY cl.authority_rank DESC, cl.observed_at DESC
      LIMIT 40
    `).bind(bizId, bizId, bizId).all(),
    env.DB.prepare(`SELECT domain, root_url, logo_url, nap_consistent, license_verified, registered_on, expires_on, registrar, last_crawled_at FROM websites WHERE business_id = ? ORDER BY last_crawled_at DESC LIMIT 3`).bind(bizId).all().catch(() => ({ results: [] })),
    env.DB.prepare(`SELECT platform, url, source_kind FROM business_profiles WHERE business_id = ? ORDER BY source_kind ASC, platform ASC`).bind(bizId).all().catch(() => ({ results: [] })),
    env.DB.prepare(`
      SELECT b.id, b.legal_name, b.city, b.state, b.license_count, b.permit_count, ba.basis
      FROM business_affiliations ba
      JOIN businesses b ON b.id = CASE WHEN ba.business_id_a = ? THEN ba.business_id_b ELSE ba.business_id_a END
      WHERE (ba.business_id_a = ? OR ba.business_id_b = ?)
        AND (b.license_count > 0 OR b.permit_count > 0)
      GROUP BY b.id
      ORDER BY b.permit_count DESC, b.license_count DESC, b.legal_name ASC
      LIMIT 20
    `).bind(bizId, bizId, bizId).all().catch(() => ({ results: [] })),
  ])

  // A person's record may carry their home address or own phone, so keep only the city.
  if (biz.entity_kind === 'individual') biz.primary_phone = biz.hq_address = biz.zip = null

  const licenses = licRes.results || []
  const permits = permRes.results || []
  const rawContacts = contactRes.results || []
  const contactMap = new Map()
  for (const c of rawContacts) {
    const key = c.id || String(c.full_name || '').toLowerCase().trim()
    const prev = contactMap.get(key)
    if (!prev) {
      contactMap.set(key, { ...c, roles: c.role ? [c.role] : [] })
    } else {
      if (c.role && !prev.roles.includes(c.role)) prev.roles.push(c.role)
      if (c.last_seen_at && (!prev.last_seen_at || c.last_seen_at > prev.last_seen_at)) prev.last_seen_at = c.last_seen_at
    }
  }
  const contacts = [...contactMap.values()]
  const areas = areaRes.results || []
  // Only repeat the phone number the page already shows. Any other may be someone's own.
  const shownPhone = String(biz.primary_phone || '').replace(/\D/g, '').slice(-10)
  const claims = (claimsRes.results || []).filter(c => c.predicate !== 'email'
    && (c.predicate !== 'phone' || (shownPhone && String(c.value_text || '').replace(/\D/g, '').slice(-10) === shownPhone)))
  const websites = webRes.results || []
  const profiles = profRes.results || []
  const affiliates = affilRes.results || []
  const synonyms = parseJson(biz.dba_names_json)
  const trades = parseJson(biz.trades_json)
  const segments = parseJson(biz.segments_json)
  const permitTotal = permStats?.total ?? 0
  const olderPermits = permStats?.older ?? 0
  const permitPages = Math.ceil(permitTotal / permitPageSize)
  const topProjects = (permTypes.results || []).map(t => `${PROJECT_TYPES[t.project_type] || fmtTrade(t.project_type)} (${fmtNum(t.n)})`)
  const primaryAreaPath = areas[0]?.jurisdiction_path || parseJson(biz.jurisdictions_json)[0] || ''
  const primaryPlace = placesIndex.find(p => p.path === primaryAreaPath)
  const primaryLicense = licenses[0]

  const vanTrade = trades.length ? trades.map(fmtTrade).join(' · ') : (primaryLicense?.license_type || 'Contractor')
  const vanPhone = fmtPhone(biz.primary_phone) || [biz.city, biz.state].filter(Boolean).join(', ')
  const vanLic = primaryLicense ? `${primaryLicense.license_type || 'License'} ${primaryLicense.license_number}` : `${fmtNum(permitTotal)} permit${permitTotal === 1 ? '' : 's'} in the past 12 months`

  // Deduplicate service areas by jurisdiction_path keeping strongest basis
  const uniqueAreas = []
  const seenArea = new Set()
  for (const a of areas) {
    if (seenArea.has(a.jurisdiction_path)) continue
    seenArea.add(a.jurisdiction_path)
    uniqueAreas.push(a)
  }

  const areaBadges = uniqueAreas.map(a => {
    const pl = placesIndex.find(p => p.path === a.jurisdiction_path)
    const lbl = pl ? pl.label : a.jurisdiction_path
    const basis = BASIS_LABELS[a.basis] || a.basis
    return `<a class="chip" href="/${esc(a.jurisdiction_path)}/">${esc(lbl)} <span class="chip-sub">${esc(basis)}</span></a>`
  }).join('')

  const licenseRows = licenses.map(l => {
    const badgeCls = isActiveStatus(l.status) ? 'badge badge-ok' : 'badge'
    const srcHref = l.source_parent_url || l.source_url
    const jPlace = placesIndex.find(p => p.path === l.jurisdiction_path)
    const meta = [
      l.issued_on ? `Issued ${fmtDate(l.issued_on)}` : '',
      l.expires_on ? `Expires ${fmtDate(l.expires_on)}` : '',
      l.workers_comp_status ? `Workers' comp: ${l.workers_comp_status}` : '',
      l.discipline_flag ? 'Debarment/discipline flag' : '',
    ].filter(Boolean).join(' · ')
    return `<li>
      <h3>${esc(l.license_type || 'Contractor License')} — <code>${esc(l.license_number)}</code></h3>
      <p class="biz-meta">
        <span class="${badgeCls}">${esc(l.status || 'Recorded')}</span>
        ${jPlace ? `<a href="/${esc(jPlace.path)}/">${esc(jPlace.label)}</a>` : `<span>${esc(l.jurisdiction_path)}</span>`}
        ${meta ? `<span class="date">${esc(meta)}</span>` : ''}
      </p>
      <p class="date">Source: ${srcHref ? `<a href="${esc(srcHref)}">${esc(l.source_name || l.source_id)}</a>` : esc(l.source_name || l.source_id)} · Checked ${esc(fmtDate(l.last_verified_at))}</p>
    </li>`
  }).join('')

  const permitRows = permits.map(p => {
    const val = p.valuation_usd >= MIN_REAL_VALUE ? fmtDollars(p.valuation_usd) : ''
    const srcHref = p.source_parent_url || p.source_url
    const jPlace = placesIndex.find(pl => pl.path === p.jurisdiction_path)
    const addr = [p.site_address, p.city, p.zip].filter(Boolean).join(', ')
    const meta = [
      p.issued_on ? `Issued ${fmtDate(p.issued_on)}` : '',
      val ? `Est. ${val}` : '',
      p.status ? p.status : '',
    ].filter(Boolean).join(' · ')
    return `<li>
      <h3>${esc(p.permit_type || 'Building Permit')} — <code>${esc(p.permit_number)}</code></h3>
      ${p.work_description ? `<p>${esc(p.work_description.slice(0, 260))}${p.work_description.length > 260 ? '…' : ''}</p>` : ''}
      <p class="biz-meta">
        ${addr ? `<span>${esc(addr)}</span>` : ''}
        ${jPlace ? `<a href="/${esc(jPlace.path)}/">${esc(jPlace.label)}</a>` : ''}
        ${meta ? `<span class="date">${esc(meta)}</span>` : ''}
      </p>
      <p class="date">Source: ${srcHref ? `<a href="${esc(srcHref)}">${esc(p.source_name || p.source_id)}</a>` : esc(p.source_name || p.source_id)}</p>
    </li>`
  }).join('')

  const contactRows = contacts.map(c => `<li>
    <h3>${esc(c.full_name)}</h3>
    <p class="biz-meta">${c.roles.map(r => `<span class="badge">${esc(fmtTrade(r))}</span>`).join(' ')} <span class="date">Last seen ${esc(fmtDate(c.last_seen_at))}</span></p>
  </li>`).join('')

  const claimTableRows = claims.map(c => `<tr>
    <td><code>${esc(c.predicate)}</code></td>
    <td>${esc(c.value_text)}</td>
    <td>${esc(c.authority_rank)}</td>
    <td>${c.obs_url ? `<a href="${esc(c.obs_url)}">${esc(c.source_name || 'Source')}</a>` : esc(c.source_name || 'Source')}</td>
    <td>${esc(fmtDate(c.observed_at))}</td>
  </tr>`).join('')

  const addrLine = [biz.hq_address, biz.city, biz.state, biz.zip].filter(Boolean).join(', ')
  const primaryWeb = websites[0]
  const webUrl = primaryWeb?.root_url || (biz.primary_domain ? `https://${biz.primary_domain}` : '')
  const webDomain = primaryWeb?.domain || biz.primary_domain || ''
  let domainAgeBadge = ''
  let domainAgeText = ''
  if (primaryWeb?.registered_on) {
    const regYear = Number(String(primaryWeb.registered_on).slice(0, 4))
    const ageYrs = Math.max(0, (Date.now() - Date.parse(`${primaryWeb.registered_on}T00:00:00Z`)) / (365.25 * 86400000))
    if (Number.isFinite(ageYrs)) {
      if (ageYrs < 1) {
        domainAgeBadge = `<span class="badge badge-warn">New domain (${regYear})</span>`
        domainAgeText = `${fmtDate(primaryWeb.registered_on)} (< 1 yr)`
      } else {
        const yrs = Math.floor(ageYrs)
        domainAgeBadge = `<span class="badge badge-soft">Domain since ${regYear} (${yrs} yr${yrs === 1 ? '' : 's'})</span>`
        domainAgeText = `${fmtDate(primaryWeb.registered_on)} (${yrs} yr${yrs === 1 ? '' : 's'})`
      }
    }
  }
  const PLATFORM_LABELS = {
    yelp: 'Yelp', thumbtack: 'Thumbtack', angi: 'Angi', buildzoom: 'BuildZoom',
    google_business: 'Google Business', trustpilot: 'Trustpilot', instagram: 'Instagram',
    facebook: 'Facebook', linkedin: 'LinkedIn', bbb: 'BBB', houzz: 'Houzz',
    nextdoor: 'Nextdoor', youtube: 'YouTube', x: 'X',
  }
  const profileChips = profiles.map(p => `<a class="chip" href="${esc(p.url)}" rel="noopener noreferrer" target="_blank">${esc(PLATFORM_LABELS[p.platform] || p.platform)} <span class="chip-sub">${p.source_kind === 'website_outbound' ? 'Site link' : 'Verified'}</span></a>`).join('')
  const affiliateRows = affiliates.map(a => `<li>
    <h3><a href="/businesses/${esc(a.id)}/">${esc(a.legal_name)}</a></h3>
    <p class="biz-meta"><span class="badge badge-soft">${a.basis === 'shared_phone' ? 'Shared phone' : a.basis === 'shared_contact' ? 'Shared contact' : 'Shared address'}</span>${a.license_count ? ` <span class="badge badge-ok">${a.license_count} lic</span>` : ''}${a.permit_count ? ` <span class="badge">${a.permit_count} perm</span>` : ''}${a.city ? ` <span class="date">${esc([a.city, a.state].filter(Boolean).join(', '))}</span>` : ''}</p>
  </li>`).join('')

  const body = `
    <div class="wrap biz-hero">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">/</span>
        ${primaryPlace ? `<a href="/${esc(primaryPlace.path)}/">${esc(primaryPlace.label)}</a><span aria-hidden="true">/</span>` : `<a href="/search/">Search</a><span aria-hidden="true">/</span>`}
        <span>${esc(biz.legal_name)}</span>
      </nav>
      <h1>${esc(biz.legal_name)}</h1>
      ${webUrl ? `<div class="place-count-bar"><span class="place-count-stat">Website: <a href="${esc(webUrl)}" rel="noopener noreferrer" target="_blank"><strong>${esc(webDomain)}</strong></a></span>${domainAgeBadge}${primaryWeb?.license_verified ? `<span class="badge badge-ok">License verified</span>` : ''}${biz.primary_phone ? `<span class="place-count-stat">${esc(fmtPhone(biz.primary_phone))}</span>` : ''}<a class="place-count-cta" href="${esc(webUrl)}" rel="noopener noreferrer" target="_blank">Visit website →</a></div>` : ''}
      <div class="record" role="group" aria-label="Checked record">
        <div class="van">
          ${primaryWeb?.logo_url ? `<img src="${esc(primaryWeb.logo_url)}" alt="${esc(biz.legal_name)} logo" style="max-height:2.75rem;max-width:11rem;object-fit:contain;background:${/(#dark|[-_/.](?:white|light|ondark|inverse|neg)(?:[-_/.]|$)|onDark|STOBuildingGroup_227x52)/i.test(primaryWeb.logo_url) ? '#17322c' : '#fff'};padding:0.3rem 0.6rem;border-radius:0.25rem;margin-bottom:0.5rem;display:block" loading="lazy" onerror="this.remove()">` : ''}
          <p class="van-name">${esc(biz.legal_name)}</p>
          <p class="van-trade">${esc(vanTrade)}${biz.entity_kind === 'individual' ? ' · Individual licensee' : ''}</p>
          ${segments.length ? `<p class="biz-meta" style="margin-top:0.5rem">${segments.map(s => `<span class="badge">${esc(fmtTrade(s))}</span>`).join(' ')}</p>` : ''}
          ${vanPhone ? `<p class="van-phone">${esc(vanPhone)}</p>` : ''}
          <p class="van-license">${esc(vanLic)}</p>
        </div>
        <div class="facts">
          <h2>Every fact shows its source</h2>
          ${primaryLicense ? `<details name="fact" id="fact-license" open><summary>License</summary><dl><dt>Number</dt><dd>${esc(primaryLicense.license_number)}</dd><dt>Status</dt><dd>${esc(primaryLicense.status || 'Recorded')}</dd><dt>Source</dt><dd>${esc(primaryLicense.source_name || primaryLicense.source_id)}</dd><dt>Checked</dt><dd>${esc(fmtDate(primaryLicense.last_verified_at))}</dd></dl></details>` : ''}
          <details name="fact" id="fact-name"${!primaryLicense ? ' open' : ''}><summary>Business</summary><dl><dt>Legal name</dt><dd>${esc(biz.legal_name)}</dd>${synonyms.length ? `<dt>Also known as</dt><dd>${esc(synonyms.join(' · '))}</dd>` : ''}${segments.length ? `<dt>Work focus</dt><dd>${esc(segments.map(fmtTrade).join(' · '))}</dd>` : ''}${addrLine ? `<dt>Address</dt><dd>${esc(addrLine)}</dd>` : ''}${primaryWeb ? `<dt>Website</dt><dd><a href="${esc(primaryWeb.root_url)}" rel="noopener noreferrer" target="_blank">${esc(primaryWeb.domain)}</a>${primaryWeb.license_verified ? ' <span class="badge badge-ok">License verified</span>' : ''}</dd>` : (biz.primary_domain ? `<dt>Website</dt><dd><a href="https://${esc(biz.primary_domain)}" rel="noopener noreferrer" target="_blank">${esc(biz.primary_domain)}</a></dd>` : '')}${domainAgeText ? `<dt>Domain registered</dt><dd>${esc(domainAgeText)}${primaryWeb?.registrar ? ` · ${esc(primaryWeb.registrar)}` : ''}</dd>` : ''}</dl></details>
          ${biz.primary_phone ? `<details name="fact" id="fact-phone"><summary>Phone</summary><dl><dt>Number</dt><dd>${esc(fmtPhone(biz.primary_phone))}</dd><dt>Updated</dt><dd>${esc(fmtDate(biz.updated_at))}</dd></dl></details>` : ''}
          <details name="fact" id="fact-trade"><summary>Activity</summary><dl><dt>Licenses</dt><dd>${fmtNum(licenses.length)}</dd><dt>Permits, past 12 months</dt><dd>${fmtNum(permitTotal)}${permStats?.median_value ? ` · Median ${fmtDollars(permStats.median_value)}` : ''}${permStats?.max_value ? ` · Biggest ${fmtDollars(permStats.max_value)}` : ''}</dd>${topProjects.length ? `<dt>What they work on</dt><dd>${esc(topProjects.join(' · '))}</dd>` : ''}</dl></details>
        </div>
      </div>
    </div>

    ${uniqueAreas.length ? `<section class="wrap split"><h2>Areas</h2><div class="filter-chips">${areaBadges}</div></section>` : ''}
    ${profiles.length ? `<section class="wrap split"><h2>Online</h2><div class="filter-chips">${profileChips}</div></section>` : ''}

    <section class="wrap split">
      <h2>Licenses (${fmtNum(licenses.length)})</h2>
      <div>${licenses.length ? `<ul class="posts">${licenseRows}</ul>` : `<p>We haven't linked any government license records to this business yet.</p>`}</div>
    </section>

    <section class="wrap split" id="permits">
      <h2>Permits (${fmtNum(permitTotal)})</h2>
      <div>
        <p class="hint">We show the permits they pulled in the past 12 months.${olderPermits ? ` We have ${fmtNum(olderPermits)} older one${olderPermits === 1 ? '' : 's'} on file.` : ''}</p>
        ${permits.length ? `<ul class="posts">${permitRows}</ul>` : permitTotal ? `<p>That's all of them. <a href="?permits=1#permits">Go back to the newest</a>.</p>` : `<p>We haven't linked any permits from the past 12 months to this business.</p>`}
        ${permits.length && permitPages > 1 ? `<nav class="pager" aria-label="Permit pages">
          ${permitPage > 1 ? `<a href="?permits=${permitPage - 1}#permits">← Newer</a>` : ''}
          <span class="date">Page ${permitPage} of ${permitPages}</span>
          ${permitPage < permitPages ? `<a href="?permits=${permitPage + 1}#permits">Older →</a>` : ''}
        </nav>` : ''}
      </div>
    </section>

    ${contacts.length ? `<section class="wrap split"><h2>People (${fmtNum(contacts.length)})</h2><ul class="posts">${contactRows}</ul></section>` : ''}
    ${affiliates.length ? `<section class="wrap split"><h2>Affiliates (${fmtNum(affiliates.length)})</h2><ul class="posts">${affiliateRows}</ul></section>` : ''}

    ${claims.length ? `<section class="wrap split"><h2>Sources</h2><div><p>We build every field above from single facts, and each fact links to the source page we saved.</p><details><summary>Show ${claims.length} facts</summary><table class="claims-table"><thead><tr><th>Fact</th><th>Value</th><th>Authority</th><th>Source</th><th>Observed</th></tr></thead><tbody>${claimTableRows}</tbody></table></details></div></section>` : ''}

    <p class="wrap researched"><a href="/search/${primaryAreaPath ? `?place=${encodeURIComponent(primaryAreaPath)}` : ''}">← Back to ${primaryPlace ? esc(primaryPlace.label) : 'directory'}</a> · <a href="mailto:hello@crewlegit.com?subject=${encodeURIComponent(`Correction: ${biz.legal_name}`)}">Tell us about a mistake</a>.</p>
  `

  return new Response(layout({
    title: biz.legal_name,
    description: `See the track record for ${biz.legal_name}: the licenses they hold, where they work and the permits they've pulled, each with its source.`,
    cssHref,
    body,
    canonicalPath: `/businesses/${biz.id}/`,
    card: 'company',
    robots: biz.is_indexable ? 'index, follow' : 'noindex, follow',
  }), { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}

async function handleBusinessesSitemap(env) {
  const rows = await env.DB.prepare(`
    SELECT id, updated_at FROM businesses WHERE is_indexable = 1 ORDER BY permit_count DESC, license_count DESC LIMIT 50000
  `).all()
  const urls = (rows.results || []).map(r => `<url><loc>https://crewlegit.com/businesses/${esc(r.id)}/</loc><lastmod>${esc(String(r.updated_at || '').slice(0, 10))}</lastmod></url>`).join('')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } }
  )
}

// Static assets ignore Range requests, and Safari will not play a video without them.
async function handleFilm(request, env) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '')
  if (request.method !== 'GET' || !range || (!range[1] && !range[2])) {
    const res = await env.ASSETS.fetch(request)
    const headers = new Headers(res.headers)
    headers.set('Accept-Ranges', 'bytes')
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers })
  }

  const whole = new Headers(request.headers)
  for (const name of ['Range', 'If-Range', 'If-None-Match', 'If-Modified-Since']) whole.delete(name)
  const res = await env.ASSETS.fetch(new Request(request.url, { headers: whole }))
  if (res.status !== 200) return res

  const bytes = await res.arrayBuffer()
  const size = bytes.byteLength
  let start, end
  if (range[1]) {
    start = Number(range[1])
    end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
  } else {
    start = Math.max(size - Number(range[2]), 0)
    end = size - 1
  }
  const headers = new Headers(res.headers)
  headers.set('Accept-Ranges', 'bytes')
  if (start >= size || start > end) {
    headers.set('Content-Range', `bytes */${size}`)
    return new Response(null, { status: 416, headers })
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(bytes.slice(start, end + 1), { status: 206, headers })
}

async function runDailyIncrementalSync(env) {
  const since = new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10)
  const now = new Date().toISOString()
  const feeds = [
    {
      sourceId: 'ny-erie-buffalo-building-permits',
      jur: 'ny/erie/buffalo',
      url: `https://data.buffalony.gov/resource/9p2d-f3yt.json?$limit=500&$where=issued>='${since}'&$order=issued%20DESC`,
      parse: data => (Array.isArray(data) ? data : []).map(r => ({
        num: r.apno, type: r.aptype, desc: r.descofwork, addr: r.stname, city: r.city || 'Buffalo',
        zip: r.zip, val: r.value ? Number(r.value) : null, issued: String(r.issued || '').slice(0, 10) || null,
        parcel: r.sbl || null, lat: Number(r.latitude), lng: Number(r.longitude),
      })),
    },
    {
      sourceId: 'ny-new-york-city-building-permits',
      jur: 'ny/new-york-city',
      url: `https://data.cityofnewyork.us/resource/rbx6-tga4.json?$limit=500&$where=issued_date>='${since}'&$order=issued_date%20DESC`,
      parse: data => (Array.isArray(data) ? data : []).map(r => {
        const jfn = String(r.job_filing_number || '').trim()
        const jm = jfn.match(/^([MBQXRS]\d{8})/i)
        return {
          num: (r.work_permit && !/not yet issued/i.test(r.work_permit)) ? r.work_permit : r.tracking_number,
          parentJob: jm ? jm[1].toUpperCase() : null,
          parentOrigin: jm ? 'official_job_id' : null,
          fullFiling: jm ? jfn : null,
          type: r.work_type || r.filing_reason, desc: r.job_description,
          addr: [r.house_no, r.street_name].filter(Boolean).join(' '), city: r.borough || 'New York',
          zip: r.zip_code, val: r.estimated_job_costs ? Number(r.estimated_job_costs) : null,
          issued: String(r.issued_date || '').slice(0, 10) || null,
          parcel: r.bbl || null, bin: r.bin || null, lat: Number(r.latitude), lng: Number(r.longitude),
        }
      }),
    },
    {
      sourceId: 'ny-nyc-dob-electrical-permits',
      jur: 'ny/new-york-city',
      url: `https://data.cityofnewyork.us/resource/dm9a-ab7w.json?$limit=500&$where=permit_issued_date>='${since}'&$order=permit_issued_date%20DESC`,
      parse: data => (Array.isArray(data) ? data : []).map(r => {
        const jfn = String(r.job_filing_number || '').trim()
        const jm = String(r.job_number || jfn).match(/^([MBQXRS]\d{8})/i)
        return {
          num: jfn, parentJob: jm ? jm[1].toUpperCase() : null, parentOrigin: jm ? 'official_job_id' : null,
          fullFiling: jfn, type: `Electrical - ${r.filing_type || 'Permit'}`, desc: r.job_description,
          addr: [r.house_number, r.street_name].filter(Boolean).join(' '), city: r.borough || 'New York',
          zip: r.zip_code, val: null, issued: String(r.permit_issued_date || '').slice(0, 10) || null,
          parcel: r.gis_bbl || null, bin: r.bin || null, trade: 'electrical',
          lat: Number(r.gis_latitude), lng: Number(r.gis_longitude),
        }
      }),
    },
    {
      sourceId: 'ny-nyc-dob-elevator-permits',
      jur: 'ny/new-york-city',
      url: `https://data.cityofnewyork.us/resource/kfp4-dz4h.json?$limit=300&$where=permit_entire_date>='${since}'&$order=permit_entire_date%20DESC`,
      parse: data => (Array.isArray(data) ? data : []).map(r => {
        const jfn = String(r.job_filing_number || '').trim()
        const jm = String(r.job_number || jfn).match(/^([MBQXRS]\d{8})/i)
        return {
          num: jfn, parentJob: jm ? jm[1].toUpperCase() : null, parentOrigin: jm ? 'official_job_id' : null,
          fullFiling: jfn, type: `Elevator - ${r.elevatordevicetype || 'Permit'}`, desc: r.descriptionofwork,
          addr: [r.house_number, r.street_name].filter(Boolean).join(' '), city: r.borough || 'New York',
          zip: r.zip, val: r.estimated_cost ? Number(r.estimated_cost) : null,
          issued: String(r.permit_entire_date || '').slice(0, 10) || null,
          parcel: r.bbl || null, bin: r.bin || null, trade: 'elevator',
          lat: Number(r.latitude), lng: Number(r.longitude),
        }
      }),
    },
    {
      sourceId: 'dc-building-permits-2026',
      jur: 'dc',
      // DC Layer 4 = "Building Permits - Last 30 Days" (auto-rolls across year boundaries cleanly!)
      url: `https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer/4/query?where=1%3D1&outFields=PERMIT_ID,ISSUE_DATE,PERMIT_TYPE_NAME,PERMIT_SUBTYPE_NAME,FULL_ADDRESS,DESC_OF_WORK,SSL,ZIPCODE,LATITUDE,LONGITUDE,PERMIT_APPLICANT,OWNER_NAME&orderByFields=ISSUE_DATE+DESC&resultRecordCount=400&returnGeometry=false&f=json`,
      parse: data => (data?.features || []).map(ft => {
        const a = ft.attributes || {}
        const iso = a.ISSUE_DATE ? new Date(Number(a.ISSUE_DATE)).toISOString().slice(0, 10) : null
        const appRaw = String(a.PERMIT_APPLICANT || '').split(';').map(s => s.replace(/\s+/g, ' ').trim()).filter(s => s && !/^(na(\s*na)*|n\s*\/\s*a|null(\s*null)*|none|unknown)$/i.test(s))
        const ownerNorm = String(a.OWNER_NAME || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
        const nonOwner = appRaw.filter(p => { const pn = p.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); return pn && !(ownerNorm && (pn === ownerNorm || ownerNorm.includes(pn) || pn.includes(ownerNorm))) && !/^(owner|homeowner|self|same as owner)$/.test(pn) })
        const isOwner = appRaw.length > 0 && nonOwner.length === 0
        return {
          num: a.PERMIT_ID, fullFiling: a.PERMIT_ID,
          isOwner,
          role: isOwner ? 'owner' : (nonOwner.length ? 'applicant' : 'unknown'),
          type: [a.PERMIT_TYPE_NAME, a.PERMIT_SUBTYPE_NAME].filter(Boolean).join(' - ') || null,
          desc: a.DESC_OF_WORK ? String(a.DESC_OF_WORK).slice(0, 800) : null,
          addr: a.FULL_ADDRESS || null, city: 'Washington', zip: a.ZIPCODE ? String(a.ZIPCODE).slice(0, 5) : null,
          val: null, issued: iso, parcel: a.SSL ? String(a.SSL).replace(/\s+/g, ' ').trim() : null,
          lat: Number(a.LATITUDE), lng: Number(a.LONGITUDE),
        }
      }),
    },
  ]

  const results = []
  for (const f of feeds) {
    const runId = crypto.randomUUID()
    const started = new Date().toISOString()
    try {
      await env.DB.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`)
        .bind(runId, f.sourceId, started).run()

      const res = await fetch(f.url, { headers: { 'User-Agent': 'LegitCrewsCron/1.0 (hello@crewlegit.com)' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const raw = await res.json()
      const parsed = f.parse(raw).filter(p => p.num)
      let maxDate = null
      const stmts = parsed.map(p => {
        if (p.issued && (!maxDate || p.issued > maxDate)) maxDate = p.issued
        return env.DB.prepare(`
          INSERT INTO permits (
            id, jurisdiction_path, source_id, permit_number, is_owner_builder, permit_type, work_description,
            site_address, raw_address, city, zip, valuation_usd, status, issued_on, original_issued_on,
            parent_job_number, parent_ref_origin, full_filing_number, contractor_role, trade_slug, parcel_id, building_id,
            site_lat, site_lng, last_seen_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'issued', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(jurisdiction_path, source_id, permit_number) DO UPDATE SET
            last_seen_at = excluded.last_seen_at,
            is_owner_builder = excluded.is_owner_builder,
            contractor_role = COALESCE(excluded.contractor_role, permits.contractor_role),
            issued_on = COALESCE(excluded.issued_on, permits.issued_on)
        `).bind(
          crypto.randomUUID(), f.jur, f.sourceId, String(p.num).trim(), p.isOwner ? 1 : 0,
          p.type || null, p.desc || null, p.addr || null, p.addr || null,
          p.city || null, p.zip || null, Number.isFinite(p.val) ? p.val : null,
          p.issued, p.issued, p.parentJob || null, p.parentOrigin || null, p.fullFiling || null,
          p.role || null, p.trade || null, p.parcel || null, p.bin || null,
          Number.isFinite(p.lat) ? p.lat : null, Number.isFinite(p.lng) ? p.lng : null, now
        )
      })
      for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50))

      const finished = new Date().toISOString()
      await env.DB.prepare(`UPDATE ingest_runs SET finished_at=?, status=?, extractions_count=? WHERE id=?`)
        .bind(finished, parsed.length ? 'succeeded' : 'skipped_unchanged', parsed.length, runId).run()
      await env.DB.prepare(`UPDATE sources SET last_watermark=COALESCE(?, last_watermark), consecutive_failures=0, last_error=NULL WHERE id=?`)
        .bind(maxDate, f.sourceId).run()
      if (maxDate) {
        await env.DB.prepare(`UPDATE source_coverage SET date_max=CASE WHEN date_max IS NULL OR ?>date_max THEN ? ELSE date_max END, last_checked_at=? WHERE source_id=?`)
          .bind(maxDate, maxDate, finished, f.sourceId).run()
      }
      results.push({ sourceId: f.sourceId, status: 'succeeded', rows: parsed.length, maxDate })
    } catch (err) {
      const msg = String(err?.message || err).slice(0, 300)
      await env.DB.prepare(`UPDATE ingest_runs SET finished_at=?, status='failed', error_message=? WHERE id=?`)
        .bind(new Date().toISOString(), msg, runId).run()
      await env.DB.prepare(`UPDATE sources SET consecutive_failures=consecutive_failures+1, last_error=? WHERE id=?`)
        .bind(msg, f.sourceId).run()
      results.push({ sourceId: f.sourceId, status: 'failed', error: msg })
    }
  }
  return { ran_at: now, since, results }
}

async function handleApiOpsStatus(env) {
  const [runs, sources, coverage, candidates, audits] = await Promise.all([
    env.DB.prepare(`SELECT id, source_id, started_at, finished_at, status, extractions_count, claims_count, error_message FROM ingest_runs ORDER BY started_at DESC LIMIT 30`).all(),
    env.DB.prepare(`SELECT id, jurisdiction_path, name, records, schedule, lifecycle_status, adapter_type, last_watermark, consecutive_failures, last_error FROM sources WHERE adapter_type IS NOT NULL OR consecutive_failures > 0 ORDER BY jurisdiction_path, records`).all(),
    env.DB.prepare(`SELECT * FROM source_coverage ORDER BY jurisdiction_path, records`).all(),
    env.DB.prepare(`SELECT id, jurisdiction_path, host_platform, records_guess, title, url, last_modified_remote, status, impact_score, impact_rationale, discovered_at FROM source_candidates ORDER BY impact_score DESC, status ASC, jurisdiction_path ASC, title ASC LIMIT 80`).all(),
    env.DB.prepare(`SELECT id, scope, status, summary_json, findings_json, created_at FROM integrity_audits ORDER BY created_at DESC LIMIT 5`).all(),
  ])
  return Response.json({
    generated_at: new Date().toISOString(),
    latest_audit: audits.results?.[0] ? {
      ...audits.results[0],
      summary: parseJson(audits.results[0].summary_json, {}),
      findings: parseJson(audits.results[0].findings_json, []),
    } : null,
    active_sources: sources.results || [],
    coverage: coverage.results || [],
    recent_runs: runs.results || [],
    source_candidates: candidates.results || [],
  }, { headers: { 'Cache-Control': 'no-store' } })
}

async function handleOpsPage(env) {
  const data = await (await handleApiOpsStatus(env)).json()
  const audit = data.latest_audit
  const s = audit?.summary || {}
  const badge = st => {
    const c = st === 'succeeded' || st === 'pass' || st === 'active' ? '#166534' : st === 'failed' || st === 'fail' ? '#991b1b' : '#854d0e'
    const bg = st === 'succeeded' || st === 'pass' || st === 'active' ? '#dcfce7' : st === 'failed' || st === 'fail' ? '#fee2e2' : '#fef9c3'
    return `<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:600;color:${c};background:${bg}">${esc(st || 'unknown')}</span>`
  }

  const runRows = data.recent_runs.map(r => `<tr>
    <td><code>${esc(r.source_id)}</code></td>
    <td>${badge(r.status)}</td>
    <td>${esc(String(r.started_at || '').replace('T', ' ').slice(0, 19))}</td>
    <td style="text-align:right">${Number(r.extractions_count || 0).toLocaleString('en-US')}</td>
    <td style="color:#991b1b;font-size:12px">${esc(r.error_message || '')}</td>
  </tr>`).join('')

  const covRows = data.coverage.map(c => `<tr>
    <td><code>${esc(c.jurisdiction_path)}</code></td>
    <td><code>${esc(c.source_id)}</code></td>
    <td>${esc(c.records)}</td>
    <td style="text-align:right">${Number(c.ingested_rows || 0).toLocaleString('en-US')}</td>
    <td>${esc(c.date_min || '—')} → ${esc(c.date_max || '—')}</td>
    <td>${c.is_complete_window ? badge('active') : badge('partial')}</td>
    <td style="text-align:right">${c.license_match_rate != null ? `${(c.license_match_rate * 100).toFixed(1)}%` : '—'}</td>
  </tr>`).join('')

  const scoreBadge = n => {
    const v = Number(n || 0)
    const c = v >= 70 ? '#166534' : v >= 40 ? '#854d0e' : '#52525b'
    const bg = v >= 70 ? '#dcfce7' : v >= 40 ? '#fef9c3' : '#f4f4f5'
    return `<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:700;color:${c};background:${bg}">${v}</span>`
  }

  const candRows = data.source_candidates.map(c => `<tr>
    <td style="text-align:center">${scoreBadge(c.impact_score)}</td>
    <td>${badge(c.status)}</td>
    <td><code>${esc(c.jurisdiction_path)}</code></td>
    <td>${esc(c.records_guess)}</td>
    <td><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}</a></td>
    <td style="font-size:12px;color:#3f3f46">${esc(c.impact_rationale || '—')}</td>
    <td>${esc(c.last_modified_remote || '—')}</td>
  </tr>`).join('')

  const findingRows = (audit?.findings || []).map(f => `<li>${badge(f.severity)} <strong>${esc(f.code)}</strong>: ${esc(f.message)}</li>`).join('')
  const sc = s.coverage_scorecard || {}
  const scPermRows = (sc.permit_coverage || []).map(r => `<tr>
    <td><code>${esc(r.source_id)}</code></td>
    <td style="text-align:right">${Number(r.total || 0).toLocaleString('en-US')}</td>
    <td style="text-align:right">${Number(r.no_contractor || 0).toLocaleString('en-US')}</td>
    <td style="text-align:right">${r.contractor_pct}%</td>
    <td style="text-align:right"><strong>${r.licensed_biz_pct}%</strong></td>
  </tr>`).join('')
  const scProjRows = (sc.project_coverage || []).map(r => `<tr>
    <td><code>${esc(r.jurisdiction_path)}</code></td>
    <td style="text-align:right">${Number(r.total_projects || 0).toLocaleString('en-US')}</td>
    <td style="text-align:right">${Number(r.with_contractor || 0).toLocaleString('en-US')}</td>
    <td style="text-align:right">${Number(r.zero_contractors || 0).toLocaleString('en-US')}</td>
    <td style="text-align:right"><strong>${r.coverage_pct}%</strong></td>
  </tr>`).join('')
  const scUnlicRows = (sc.unlicensed_active_holders || []).map(r => `<tr>
    <td><code>${esc(r.jurisdiction_path)}</code></td>
    <td style="text-align:right">${Number(r.active_permit_holders || 0).toLocaleString('en-US')}</td>
    <td style="text-align:right">${Number(r.unlicensed_holders || 0).toLocaleString('en-US')}</td>
    <td style="text-align:right"><strong>${r.unlicensed_pct}%</strong></td>
  </tr>`).join('')
  const scGeoRows = (sc.geographic_coverage || []).map(r => `<tr>
    <td><strong>${esc(r.state)}</strong></td>
    <td style="text-align:right">${r.strong_counties} / ${r.total_counties}</td>
    <td style="text-align:right">${r.thin_counties}</td>
    <td style="text-align:right">${r.zero_local_counties}${r.zero_county_names?.length ? ` (${esc(r.zero_county_names.join(', '))})` : ''}</td>
    <td style="text-align:right">${Number(r.statewide_pool || 0).toLocaleString('en-US')}</td>
    <td style="text-align:right"><strong>${r.effective_coverage_pct}%</strong></td>
  </tr>`).join('')

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>crewlegit Ops — Jobs, Source Catalog & Integrity</title>
  <meta name="robots" content="noindex, nofollow">
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;max-width:1180px;margin:0 auto;padding:24px;color:#111827;background:#f9fafb}
    h1{margin:0 0 6px} h2{margin:28px 0 10px;font-size:18px;border-bottom:1px solid #e5e7eb;padding-bottom:6px}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:16px 0}
    .card{background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:14px}
    .card small{color:#6b7280;display:block;font-size:12px} .card strong{font-size:22px}
    table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;font-size:13px;margin-bottom:16px}
    th,td{padding:8px 10px;border-bottom:1px solid #f3f4f6;text-align:left;vertical-align:top}
    th{background:#f3f4f6;font-weight:600} code{font-size:12px;background:#f3f4f6;padding:1px 5px;border-radius:4px}
    a{color:#1d4ed8;text-decoration:none} a:hover{text-decoration:underline}
  </style></head><body>
  <h1>crewlegit Ops — Continuous Ingestion &amp; Catalog</h1>
  <p style="color:#4b5563;margin:0 0 16px">Cloudflare Workers + D1 live state · Audit: ${audit ? badge(audit.status) : badge('none')} · <a href="/api/ops/status">JSON API</a> · <a href="/">Home</a></p>
  <div class="grid">
    <div class="card"><small>Businesses</small><strong>${Number(s.businesses || 0).toLocaleString('en-US')}</strong></div>
    <div class="card"><small>Indexable Pros</small><strong>${Number(s.indexable || 0).toLocaleString('en-US')}</strong></div>
    <div class="card"><small>Licenses</small><strong>${Number(s.licenses || 0).toLocaleString('en-US')}</strong></div>
    <div class="card"><small>Permits</small><strong>${Number(s.permits || 0).toLocaleString('en-US')}</strong></div>
    <div class="card"><small>Websites</small><strong>${Number(s.websites || 0).toLocaleString('en-US')}</strong></div>
    <div class="card"><small>Plan 12 Projects</small><strong>${Number(s.projects || 0).toLocaleString('en-US')}</strong></div>
    <div class="card"><small>Discovered Candidates</small><strong>${Number(data.source_candidates.length || 0).toLocaleString('en-US')}</strong></div>
  </div>
  ${findingRows ? `<h2>Latest Integrity Audit Findings (${esc(String(audit.created_at || '').slice(0, 19))})</h2><ul style="line-height:1.7">${findingRows}</ul>` : ''}
  ${scGeoRows ? `<h2>Coverage Scorecard — Geographic &amp; County Coverage</h2>
  <table><thead><tr><th>State</th><th>Strong (&ge;25 local)</th><th>Thin (1–24)</th><th>Zero Local</th><th>Statewide Pool</th><th>Effective Coverage</th></tr></thead><tbody>${scGeoRows}</tbody></table>` : ''}
  ${scPermRows ? `<h2>Coverage Scorecard — Permit &rarr; Contractor &amp; License Attribution</h2>
  <table><thead><tr><th>Permit Source</th><th>Total Permits</th><th>No Contractor</th><th>With Contractor</th><th>With Licensed Biz</th></tr></thead><tbody>${scPermRows}</tbody></table>` : ''}
  ${scProjRows ? `<h2>Coverage Scorecard — Projects Without Contractors</h2>
  <table><thead><tr><th>Jurisdiction</th><th>Projects</th><th>With Contractor</th><th>Zero Contractors</th><th>Coverage</th></tr></thead><tbody>${scProjRows}</tbody></table>` : ''}
  ${scUnlicRows ? `<h2>Coverage Scorecard — Active Permit Holders (&ge;3 Permits) Without Licenses</h2>
  <table><thead><tr><th>Jurisdiction</th><th>Active Permit Holders</th><th>Unlicensed Holders</th><th>Unlicensed %</th></tr></thead><tbody>${scUnlicRows}</tbody></table>` : ''}
  <h2>Source Coverage &amp; Watermarks</h2>
  <table><thead><tr><th>Jurisdiction</th><th>Source</th><th>Kind</th><th>Rows</th><th>Date Window</th><th>Window</th><th>Match Rate</th></tr></thead><tbody>${covRows}</tbody></table>
  <h2>Recent Async Job Runs (ingest_runs)</h2>
  <table><thead><tr><th>Source</th><th>Status</th><th>Started (UTC)</th><th>Rows</th><th>Error</th></tr></thead><tbody>${runRows}</tbody></table>
  <h2>Auto-Discovered Source Candidates (Ranked by Coverage Scorecard Impact)</h2>
  <table><thead><tr><th>Impact</th><th>Status</th><th>Jurisdiction</th><th>Kind</th><th>Dataset / Layer</th><th>Scorecard Rationale</th><th>Updated</th></tr></thead><tbody>${candRows}</tbody></table>
  </body></html>`
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } })
}

export { RateCounter } from './limits.js'

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const path = url.pathname

    if (path === '/' && (request.method === 'GET' || request.method === 'HEAD')) return homepage(request, env)
    if (path.startsWith('/film/')) return handleFilm(request, env)
    if (path === '/sitemap-businesses.xml') return handleBusinessesSitemap(env)
    if (path === '/resources/jobs') return handleJobsCallback(request, env)
    if (/^\/(api\/)?ops(\/|$)/.test(path)) {
      const denied = await requireOps(request, env)
      if (denied) return denied
    }
    const limited = await rateLimited(request, env, path)
    if (limited) return limited

    if (path === '/ops' || path === '/ops/') return handleOpsPage(env)
    if (path === '/api/ops/status') return handleApiOpsStatus(env)
    if (path === '/api/ops/run-daily' && request.method === 'POST') {
      return Response.json(await runDailyIncrementalSync(env), { headers: { 'Cache-Control': 'no-store' } })
    }
    if (path === '/api/businesses') return handleApiBusinesses(request, env, ctx)
    if (path === '/api/search') return handleApiSearch(request, env, ctx)
    if (path === '/search' || path === '/search/') return handleSearchPage(request, env, ctx)

    const bizMatch = path.match(/^\/businesses\/([^/]+)\/?$/)
    if (bizMatch) {
      try {
        return await handleBusinessPage(request, env, decodeURIComponent(bizMatch[1]))
      } catch (err) {
        console.error('Company page failed', err)
        return new Response("We can't load this page right now. Give it a minute and try again.", { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '30', 'Cache-Control': 'no-store' } })
      }
    }

    return env.ASSETS.fetch(request)
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(runDailyIncrementalSync(env))
  },
}
