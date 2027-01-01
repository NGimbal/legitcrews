/**
 * LegitCrews Cloudflare Worker
 * Sub-20ms FTS5 + Geographic Service-Area Search (/search/, /api/search, /api/businesses)
 * and live D1 Business Profiles (/businesses/:id/) alongside static Astro assets.
 */

let cachedCssHref = null
let cachedPlaces = null

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const fmtNum = n => Number(n || 0).toLocaleString('en-US')
const fmtDollars = n => {
  const v = Number(n)
  if (!Number.isFinite(v) || v <= 0) return ''
  return '$' + Math.round(v).toLocaleString('en-US')
}
const fmtPhone = p => {
  if (!p) return ''
  const d = String(p).replace(/\D/g, '')
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p
}
const fmtDate = d => {
  if (!d) return ''
  const iso = String(d).slice(0, 10)
  const dt = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(dt.getTime()) ? iso : dt.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
const parseJson = (s, fallback = []) => {
  try { return JSON.parse(s || '[]') } catch { return fallback }
}
const fmtTrade = t => String(t || '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
const isActiveStatus = s => /^(active|issued|current|valid|approved|registered)$/i.test(String(s || '').trim())

const BASIS_LABELS = {
  local_license: 'Licensed',
  permit_activity: 'Permits',
  hq_location: 'Based',
  website_claim: 'Website',
  state_license: 'Statewide',
}

const STOP_WORDS = new Set(['in', 'of', 'the', 'near', 'for', 'and', 'at', 'by', 'to', 'a', 'an'])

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

const TOKEN_STEMS = {
  plumber: 'plumb',
  plumbers: 'plumb',
  plumbing: 'plumb',
  electrician: 'electr',
  electricians: 'electr',
  electrical: 'electr',
  electric: 'electr',
  roofer: 'roof',
  roofers: 'roof',
  roofing: 'roof',
  builder: 'build',
  builders: 'build',
  building: 'build',
  inspector: 'inspect',
  inspectors: 'inspect',
  inspection: 'inspect',
  elevator: 'elevat',
  elevators: 'elevat',
  contractor: 'contract',
  contractors: 'contract',
  remodeler: 'remodel',
  remodeling: 'remodel',
}

function tokenize(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(t => t.length >= 1)
}

function buildFtsQuery(raw) {
  const tokens = tokenize(raw).filter(t => !STOP_WORDS.has(t))
  const effective = tokens.length ? tokens : tokenize(raw)
  if (!effective.length) return ''
  // Stem common trade nouns so "plumber" matches "plumbing" and "electrician" matches "electrical"
  return effective.map(t => {
    const stem = TOKEN_STEMS[t] || t
    return stem.length >= 2 ? `${stem}*` : stem
  }).join(' AND ')
}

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
    rem = rem.split(/\s+/).filter(w => w && !STOP_WORDS.has(w.toLowerCase()) && w.toLowerCase() !== 'ny').join(' ').trim()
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
  const tokens = tokenize(q).filter(t => t.length >= 3 && !STOP_WORDS.has(t))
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

function layout({ title, description, cssHref, query = '', body, canonicalPath = '/search/', robots = 'noindex, follow' }) {
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | LegitCrews</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${esc(robots)}">
<link rel="canonical" href="https://legitcrews.com${esc(canonicalPath)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${esc(cssHref)}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="bar">
<a class="brand" href="/"><img src="/logo.webp" alt="LegitCrews" width="480" height="300"></a>
<form class="global-search" action="/search/" method="get" role="search" data-global-search>
<input type="search" name="q" value="${esc(query)}" placeholder="Search contractors, trades, licenses, or places…" aria-label="Search contractors, trades, licenses, or places" autocomplete="off">
<button type="submit">Search</button>
<div class="search-suggest" hidden></div>
</form>
<nav class="links" aria-label="Main">
<a href="/search/">Search</a>
<a href="/blog/">Guides</a>
<a href="mailto:hello@legitcrews.com">Contact</a>
</nav>
</header>
<main id="main">${body}</main>
<footer class="site-foot">
<div class="bar">
<a class="brand" href="/"><img src="/logo.webp" alt="LegitCrews" width="480" height="300"></a>
<nav class="links" aria-label="Footer">
<a href="/search/">Search</a>
<a href="/blog/">Guides</a>
<a href="/terms/">Terms of use</a>
<a href="/privacy/">Privacy</a>
</nav>
</div>
</footer>
<script>
(() => {
  const form = document.querySelector('[data-global-search]');
  if (!form) return;
  const input = form.querySelector('input[name="q"]');
  const box = form.querySelector('.search-suggest');
  let timer = 0, ctrl = null, activeIdx = -1;
  const hide = () => { box.hidden = true; box.replaceChildren(); activeIdx = -1; };
  const addGroup = label => {
    const d = document.createElement('div');
    d.className = 'suggest-group';
    d.textContent = label;
    box.append(d);
  };
  const addRow = (cls, url, title, sub) => {
    const a = document.createElement('a');
    a.className = cls;
    a.setAttribute('href', url);
    if (sub !== undefined) {
      const s = document.createElement('strong');
      s.textContent = title;
      const m = document.createElement('span');
      m.textContent = sub;
      a.append(s, m);
    } else {
      a.textContent = title;
    }
    box.append(a);
  };
  const setActive = idx => {
    const links = [...box.querySelectorAll('a')];
    if (!links.length) return;
    activeIdx = ((idx % links.length) + links.length) % links.length;
    links.forEach((a, i) => a.classList.toggle('is-active', i === activeIdx));
  };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { hide(); return; }
    timer = setTimeout(async () => {
      if (ctrl) ctrl.abort();
      ctrl = new AbortController();
      try {
        const res = await fetch('/api/search?q=' + encodeURIComponent(q), { signal: ctrl.signal });
        if (!res.ok) return;
        const data = await res.json();
        box.replaceChildren();
        activeIdx = -1;
        if ((data.places || []).length) {
          addGroup('Places');
          for (const p of data.places.slice(0, 3)) {
            addRow('suggest-item', '/' + p.path + '/', p.label, p.businesses ? Number(p.businesses).toLocaleString('en-US') + ' pros' : p.kind);
          }
        }
        if ((data.businesses || []).length) {
          addGroup('Contractors (' + Number(data.total || 0).toLocaleString('en-US') + ')');
          for (const b of data.businesses.slice(0, 5)) {
            const meta = [b.city, b.state, b.license_count ? b.license_count + ' lic' : '', b.permit_count ? b.permit_count + ' perm' : ''].filter(Boolean).join(' · ');
            addRow('suggest-item', '/businesses/' + b.id + '/', b.legal_name, meta);
          }
        }
        if (!box.querySelector('a')) { hide(); return; }
        addRow('suggest-all', '/search/?q=' + encodeURIComponent(q), 'See all results for “' + q + '” →');
        box.hidden = false;
      } catch {}
    }, 140);
  });
  input.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') { hide(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIdx + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIdx - 1); }
    else if (e.key === 'Enter' && activeIdx >= 0) {
      const a = box.querySelectorAll('a')[activeIdx];
      if (a) { e.preventDefault(); location.href = a.getAttribute('href'); }
    }
  });
  document.addEventListener('click', e => { if (!form.contains(e.target)) hide(); });
})();
</script>
</body>
</html>`
}

// Fast FTS5 + indexed business_service_areas query engine
async function queryBusinesses(db, { q = '', place = '', trade = '', segment = '', hasPermits = false, limit = 25, offset = 0 }) {
  const ftsQuery = buildFtsQuery(q)
  const where = []
  const params = []
  const joins = []
  let selectBasis = `NULL AS service_basis`
  let orderSql = `b.permit_count DESC, b.active_license_count DESC, b.license_count DESC, b.legal_name ASC`

  if (ftsQuery) {
    joins.push(`JOIN businesses_fts f ON f.business_id = b.id`)
    where.push(`businesses_fts MATCH ?`)
    params.push(ftsQuery)
    // Weighted BM25 (negative is better in SQLite FTS5) + activity boost
    orderSql = `(bm25(businesses_fts, 0.0, 10.0, 5.0, 4.0, 8.0, 3.0) - (MIN(b.permit_count, 50) * 0.15) - (MIN(b.active_license_count, 5) * 0.4)) ASC, b.permit_count DESC, b.legal_name ASC`
  }

  if (place) {
    const parts = place.split('/')
    const parentCounty = parts.length >= 3 ? `${parts[0]}/${parts[1]}` : null
    const isNycBorough = ['ny/bronx', 'ny/kings', 'ny/new-york', 'ny/queens', 'ny/richmond'].includes(place)
    // Match exact place, parent county (countywide coverage!), NYC citywide for boroughs, or child localities (for state/county rollups)
    const placeConds = [`bsa.jurisdiction_path = ?`, `bsa.jurisdiction_path LIKE ?`]
    const placeParams = [place, `${place}/%`]
    if (parentCounty) {
      placeConds.push(`(bsa.jurisdiction_path = ? AND bsa.basis IN ('local_license', 'permit_activity', 'website_claim'))`)
      placeParams.push(parentCounty)
    }
    if (isNycBorough) {
      placeConds.push(`(bsa.jurisdiction_path = 'ny/new-york-city' AND bsa.basis IN ('local_license', 'permit_activity', 'website_claim'))`)
    }
    joins.push(`JOIN (
      SELECT business_id,
        MIN(CASE
          WHEN jurisdiction_path = ? AND basis = 'local_license' THEN 1
          WHEN jurisdiction_path = ? AND basis = 'permit_activity' THEN 2
          WHEN jurisdiction_path = ? AND basis = 'hq_location' THEN 3
          WHEN basis = 'local_license' THEN 4
          WHEN basis = 'permit_activity' THEN 5
          WHEN basis = 'hq_location' THEN 6
          WHEN basis = 'website_claim' THEN 7
          ELSE 8
        END) AS area_rank,
        MIN(basis) AS best_basis
      FROM business_service_areas bsa
      WHERE ${placeConds.join(' OR ')}
      GROUP BY business_id
    ) sa ON sa.business_id = b.id`)
    params.unshift(place, place, place, ...placeParams)
    selectBasis = `sa.best_basis AS service_basis`
    if (!ftsQuery) {
      orderSql = `sa.area_rank ASC, b.permit_count DESC, b.active_license_count DESC, b.legal_name ASC`
    }
  }

  if (trade) {
    where.push(`b.trades_json LIKE ?`)
    params.push(`%"${trade}"%`)
  }
  if (segment) {
    where.push(`b.segments_json LIKE ?`)
    params.push(`%"${segment}"%`)
  }
  if (hasPermits) {
    where.push(`b.permit_count > 0`)
  }

  const joinSql = joins.join('\n')
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''

  try {
    const countRow = await db.prepare(`SELECT COUNT(*) AS n FROM businesses b ${joinSql} ${whereSql}`).bind(...params).first()
    const total = countRow?.n ?? 0

    const rows = await db.prepare(`
      SELECT b.id, b.legal_name, b.primary_phone, b.city, b.state, b.trades_json, b.jurisdictions_json,
             b.segments_json, b.license_count, b.active_license_count, b.permit_count, ${selectBasis}
      FROM businesses b
      ${joinSql}
      ${whereSql}
      ORDER BY ${orderSql}
      LIMIT ? OFFSET ?
    `).bind(...params, limit, offset).all()

    return {
      total,
      businesses: (rows.results || []).map(r => ({
        ...r,
        trades: parseJson(r.trades_json),
        segments: parseJson(r.segments_json),
        jurisdictions: parseJson(r.jurisdictions_json),
      })),
    }
  } catch (err) {
    return { total: 0, businesses: [], error: err.message }
  }
}

async function handleApiBusinesses(request, env) {
  const u = new URL(request.url)
  const place = (u.searchParams.get('place') || '').trim().replace(/^\/|\/$/g, '')
  const q = (u.searchParams.get('q') || '').trim()
  const trade = (u.searchParams.get('trade') || '').trim()
  const segment = (u.searchParams.get('segment') || '').trim()
  const hasPermits = u.searchParams.get('permits') === '1'
  const limit = Math.min(Math.max(Number(u.searchParams.get('limit') || 12), 1), 50)
  const offset = Math.max(Number(u.searchParams.get('offset') || 0), 0)
  const data = await queryBusinesses(env.DB, { q, place, trade, segment, hasPermits, limit, offset })
  return Response.json(data, { headers: { 'Cache-Control': 'public, max-age=60' } })
}

async function handleApiSearch(request, env) {
  const u = new URL(request.url)
  const q = (u.searchParams.get('q') || '').trim()
  const explicitPlace = (u.searchParams.get('place') || '').trim().replace(/^\/|\/$/g, '')
  if (q.length < 2 && !explicitPlace) return Response.json({ places: [], businesses: [], total: 0 })
  const placesIndex = await getPlacesIndex(env)
  const intent = parseSearchIntent(q, placesIndex, explicitPlace, '')
  const biz = await queryBusinesses(env.DB, {
    q: intent.q,
    place: intent.place,
    trade: intent.trade,
    limit: 6,
    offset: 0,
  })
  return Response.json({
    places: q ? searchPlaces(placesIndex, q, 5) : [],
    businesses: biz.businesses,
    total: biz.total,
    resolved: { place: intent.place || null, trade: intent.trade || null },
  }, { headers: { 'Cache-Control': 'public, max-age=30' } })
}

async function handleSearchPage(request, env) {
  const u = new URL(request.url)
  const q = (u.searchParams.get('q') || '').trim()
  const explicitPlace = (u.searchParams.get('place') || '').trim().replace(/^\/|\/$/g, '')
  const explicitTrade = (u.searchParams.get('trade') || '').trim()
  const segment = (u.searchParams.get('segment') || '').trim()
  const literal = u.searchParams.get('literal') === '1'
  const hasPermits = u.searchParams.get('permits') === '1'
  const page = Math.max(Number(u.searchParams.get('page') || 1), 1)
  const limit = 25
  const offset = (page - 1) * limit

  const [cssHref, placesIndex] = await Promise.all([
    getCssHref(env),
    getPlacesIndex(env),
  ])

  const intent = literal
    ? { q, place: explicitPlace, placeLabel: '', trade: explicitTrade, inferredPlace: false, inferredTrade: false }
    : parseSearchIntent(q, placesIndex, explicitPlace, explicitTrade)

  const place = intent.place
  const trade = intent.trade
  const biz = await queryBusinesses(env.DB, { q: intent.q, place, trade, segment, hasPermits, limit, offset })

  const matchedPlaces = q ? searchPlaces(placesIndex, q, 8) : []
  const placeLabel = place ? (placesIndex.find(p => p.path === place)?.label || intent.placeLabel || place) : ''

  const tradeChips = [
    ['', 'All trades'],
    ['home-improvement', 'Home improvement'],
    ['general', 'General'],
    ['electrical', 'Electricians'],
    ['plumbing', 'Plumbers'],
    ['hvac', 'HVAC'],
    ['home-inspection', 'Home inspectors'],
    ['mold', 'Mold'],
    ['elevator', 'Elevator'],
    ['fire-protection', 'Fire protection'],
    ['public-work', 'Public work'],
  ]

  const buildUrl = (overrides = {}) => {
    const sp = new URLSearchParams()
    const nq = 'q' in overrides ? overrides.q : (intent.inferredPlace || intent.inferredTrade ? intent.q : q)
    const np = 'place' in overrides ? overrides.place : place
    const nt = 'trade' in overrides ? overrides.trade : trade
    const ns = 'segment' in overrides ? overrides.segment : segment
    const nh = 'hasPermits' in overrides ? overrides.hasPermits : hasPermits
    const npg = 'page' in overrides ? overrides.page : 1
    if (nq) sp.set('q', nq)
    if (np) sp.set('place', np)
    if (nt) sp.set('trade', nt)
    if (ns) sp.set('segment', ns)
    if (nh) sp.set('permits', '1')
    if (npg > 1) sp.set('page', String(npg))
    return `/search/${sp.toString() ? `?${sp.toString()}` : ''}`
  }

  const placeSection = matchedPlaces.length ? `
    <section class="wrap split">
      <h2>Places</h2>
      <ul class="posts">
        ${matchedPlaces.map(p => `<li><h3><a href="/${esc(p.path)}/">${esc(p.label)}</a>${p.businesses ? `<span class="county-count"> (${fmtNum(p.businesses)})</span>` : ''}</h3><p class="biz-meta"><span class="badge">${esc(p.kind)}</span>${p.businesses ? ` <span class="badge badge-ok">${fmtNum(p.businesses)} pros</span>` : ''} <a href="${esc(buildUrl({ place: p.path, q: '' }))}">View contractors serving ${esc(p.label.split(',')[0])} →</a></p></li>`).join('')}
      </ul>
    </section>` : ''

  const bizItems = biz.businesses.map(b => {
    const badges = []
    if (b.license_count) badges.push(`<span class="badge badge-ok">${b.license_count} license${b.license_count === 1 ? '' : 's'}</span>`)
    if (b.permit_count) badges.push(`<span class="badge">${b.permit_count} permit${b.permit_count === 1 ? '' : 's'}</span>`)
    for (const seg of (b.segments || []).slice(0, 2)) {
      badges.push(`<span class="badge badge-soft">${esc(fmtTrade(seg))}</span>`)
    }
    if (b.service_basis && BASIS_LABELS[b.service_basis]) badges.push(`<span class="badge badge-soft">${esc(BASIS_LABELS[b.service_basis])}</span>`)
    const tradesStr = b.trades.map(fmtTrade).join(', ')
    const loc = [b.city, b.state].filter(Boolean).join(', ')
    const phone = fmtPhone(b.primary_phone)
    return `<li>
      <h3><a href="/businesses/${esc(b.id)}/">${esc(b.legal_name)}</a></h3>
      <p class="biz-meta">${badges.join(' ')}${tradesStr ? ` <span>${esc(tradesStr)}</span>` : ''}${loc ? ` <span class="date">${esc(loc)}</span>` : ''}${phone ? ` <span class="date">${esc(phone)}</span>` : ''}</p>
    </li>`
  }).join('')

  const totalPages = Math.max(1, Math.ceil(biz.total / limit))
  const pager = totalPages > 1 ? `
    <nav class="pager" aria-label="Pagination">
      ${page > 1 ? `<a href="${esc(buildUrl({ page: page - 1 }))}">← Previous</a>` : ''}
      <span class="date">Page ${page} of ${fmtNum(totalPages)}</span>
      ${page < totalPages ? `<a href="${esc(buildUrl({ page: page + 1 }))}">Next →</a>` : ''}
    </nav>` : ''

  const heading = q
    ? `Search results for “${q}”`
    : placeLabel
      ? `Contractors serving ${placeLabel}`
      : 'Contractor & license directory'

  const segmentChips = [
    ['', 'All work types'],
    ['residential', 'Residential'],
    ['commercial', 'Commercial'],
    ['industrial', 'Industrial'],
    ['public-work', 'Public work'],
  ]

  const chipsHtml = `
    <div class="filter-chips" aria-label="Filter by work type">
      ${segmentChips.map(([v, lbl]) => `<a class="chip${v === segment ? ' is-selected' : ''}" href="${esc(buildUrl({ segment: v }))}">${esc(lbl)}</a>`).join('')}
      <a class="chip${hasPermits ? ' is-selected' : ''}" href="${esc(buildUrl({ hasPermits: !hasPermits }))}">Has permits</a>
    </div>
    <div class="filter-chips" aria-label="Filter by trade">
      ${tradeChips.map(([v, lbl]) => `<a class="chip${v === trade ? ' is-selected' : ''}" href="${esc(buildUrl({ trade: v }))}">${esc(lbl)}</a>`).join('')}
    </div>`

  const topPlaces = placesIndex
    .filter(p => p.businesses > 0 && (p.kind === 'state' || p.kind === 'county' || ['ny/new-york-city', 'ny/erie/buffalo', 'ny/westchester/yonkers', 'ny/albany/albany', 'ny/onondaga/syracuse', 'ny/monroe/rochester'].includes(p.path)))
    .sort((a, b) => (b.businesses || 0) - (a.businesses || 0))
    .slice(0, 45)

  const placeOptions = [
    `<option value="">All locations</option>`,
    ...topPlaces.map(p => `<option value="${esc(p.path)}"${p.path === place ? ' selected' : ''}>${esc(p.label)} (${fmtNum(p.businesses)})</option>`),
    ...(place && !topPlaces.some(p => p.path === place) ? [`<option value="${esc(place)}" selected>${esc(placeLabel)}</option>`] : []),
  ].join('')

  const body = `
    <div class="wrap page-wide">
      ${place ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/${esc(place)}/">${esc(placeLabel)}</a><span aria-hidden="true">/</span><span>Businesses</span></nav>` : ''}
      <h1>${esc(heading)}</h1>
      <p class="lede">We found ${fmtNum(biz.total)} business${biz.total === 1 ? '' : 'es'} we've checked${trade ? ` (${fmtTrade(trade)})` : ''}${placeLabel ? ` that work in ${esc(placeLabel)}` : ''}. Every record links back to the official license and permit sources.</p>
      <form class="search-form-lg" action="/search/" method="get" role="search">
        <input type="search" name="q" value="${esc(intent.inferredPlace || intent.inferredTrade ? intent.q : q)}" placeholder="Trade, company name, or license #…" aria-label="Search">
        <select name="place" aria-label="Place">${placeOptions}</select>
        ${trade ? `<input type="hidden" name="trade" value="${esc(trade)}">` : ''}
        ${segment ? `<input type="hidden" name="segment" value="${esc(segment)}">` : ''}
        ${hasPermits ? `<input type="hidden" name="permits" value="1">` : ''}
        <button type="submit" class="button">Search</button>
      </form>
      ${chipsHtml}
      ${place ? `<p class="note">In <a href="/${esc(place)}/">${esc(placeLabel)}</a> · <a href="${esc(buildUrl({ place: '' }))}">Clear</a></p>` : ''}
    </div>
    ${placeSection}
    <section class="wrap split">
      <h2>Businesses (${fmtNum(biz.total)})</h2>
      <div>
        ${biz.businesses.length ? `<ul class="posts">${bizItems}</ul>${pager}` : `<p>No businesses matched your search. Try a trade + city like <a href="/search/?q=plumber+buffalo">plumber buffalo</a> or <a href="/search/?q=electrician+westchester">electrician westchester</a>.</p>`}
      </div>
    </section>
  `

  return new Response(layout({
    title: heading,
    description: 'Search verified contractors, trade licenses, building permits and service areas on LegitCrews.',
    cssHref,
    query: q,
    body,
    canonicalPath: '/search/',
  }), { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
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
      description: "We couldn't find this business on LegitCrews.",
      cssHref,
      body: `<div class="wrap page-wide"><h1>We couldn't find that business</h1><p class="lede">We couldn't find a contractor record with that ID. Try searching the <a href="/search/">directory</a>.</p></div>`,
      canonicalPath: `/businesses/${bizId}/`,
    }), { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  }

  const [licRes, permRes, contactRes, areaRes, claimsRes, webRes, profRes, affilRes] = await Promise.all([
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
      WHERE p.business_id = ?
      ORDER BY p.issued_on DESC, p.last_seen_at DESC
      LIMIT 100
    `).bind(bizId).all(),
    env.DB.prepare(`
      SELECT c.full_name, c.primary_phone, cbl.role, cbl.last_seen_at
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
      WHERE (cl.subject_type = 'business' AND cl.subject_id = ?)
         OR (cl.subject_type = 'license' AND cl.subject_id IN (SELECT id FROM licenses WHERE business_id = ?))
         OR (cl.subject_type = 'permit' AND cl.subject_id IN (SELECT id FROM permits WHERE business_id = ?))
      ORDER BY cl.authority_rank DESC, cl.observed_at DESC
      LIMIT 40
    `).bind(bizId, bizId, bizId).all(),
    env.DB.prepare(`SELECT domain, root_url, logo_url, nap_consistent, license_verified, registered_on, expires_on, registrar, last_crawled_at FROM websites WHERE business_id = ? ORDER BY last_crawled_at DESC LIMIT 3`).bind(bizId).all().catch(() => ({ results: [] })),
    env.DB.prepare(`SELECT platform, url, source_kind FROM business_profiles WHERE business_id = ? ORDER BY source_kind ASC, platform ASC`).bind(bizId).all().catch(() => ({ results: [] })),
    env.DB.prepare(`
      SELECT b.id, b.legal_name, b.city, b.state, b.license_count, b.permit_count, ba.basis
      FROM business_affiliations ba
      JOIN businesses b ON b.id = CASE WHEN ba.business_id_a = ? THEN ba.business_id_b ELSE ba.business_id_a END
      WHERE ba.business_id_a = ? OR ba.business_id_b = ?
      GROUP BY b.id
      ORDER BY b.permit_count DESC, b.license_count DESC, b.legal_name ASC
      LIMIT 20
    `).bind(bizId, bizId, bizId).all().catch(() => ({ results: [] })),
  ])

  const licenses = licRes.results || []
  const permits = permRes.results || []
  const contacts = contactRes.results || []
  const areas = areaRes.results || []
  const claims = claimsRes.results || []
  const websites = webRes.results || []
  const profiles = profRes.results || []
  const affiliates = affilRes.results || []
  const synonyms = parseJson(biz.dba_names_json)
  const trades = parseJson(biz.trades_json)
  const segments = parseJson(biz.segments_json)
  const permitSummary = biz.permit_summary_json ? parseJson(biz.permit_summary_json, null) : null
  const primaryAreaPath = areas[0]?.jurisdiction_path || parseJson(biz.jurisdictions_json)[0] || ''
  const primaryPlace = placesIndex.find(p => p.path === primaryAreaPath)
  const primaryLicense = licenses[0]
  const totalPermitVal = permits.reduce((s, p) => s + (Number(p.valuation_usd) || 0), 0)

  const vanTrade = trades.length ? trades.map(fmtTrade).join(' · ') : (primaryLicense?.license_type || 'Contractor')
  const vanPhone = fmtPhone(biz.primary_phone) || [biz.city, biz.state].filter(Boolean).join(', ')
  const vanLic = primaryLicense ? `${primaryLicense.license_type || 'License'} ${primaryLicense.license_number}` : `${permits.length} recorded permit${permits.length === 1 ? '' : 's'}`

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
    const val = fmtDollars(p.valuation_usd)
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
    <p class="biz-meta"><span class="badge">${esc(fmtTrade(c.role))}</span>${c.primary_phone ? ` <span>${esc(fmtPhone(c.primary_phone))}</span>` : ''} <span class="date">Last seen ${esc(fmtDate(c.last_seen_at))}</span></p>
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
          ${primaryWeb?.logo_url ? `<img src="${esc(primaryWeb.logo_url)}" alt="${esc(biz.legal_name)} logo" style="max-height:2.75rem;max-width:11rem;object-fit:contain;background:#fff;padding:0.25rem 0.5rem;border-radius:0.25rem;margin-bottom:0.5rem;display:block" loading="lazy" onerror="this.remove()">` : ''}
          <p class="van-name">${esc(biz.legal_name)}</p>
          <p class="van-trade">${esc(vanTrade)}${biz.entity_kind === 'individual' ? ' · Individual licensee' : ''}</p>
          ${segments.length ? `<p class="biz-meta" style="margin-top:0.5rem">${segments.map(s => `<span class="badge">${esc(fmtTrade(s))}</span>`).join(' ')}</p>` : ''}
          ${vanPhone ? `<p class="van-phone">${esc(vanPhone)}</p>` : ''}
          <p class="van-license">${esc(vanLic)}</p>
        </div>
        <div class="facts">
          <h2>Every fact shows its source</h2>
          ${primaryLicense ? `<details name="fact" id="fact-license" open><summary>License</summary><dl><dt>Number</dt><dd>${esc(primaryLicense.license_number)}</dd><dt>Status</dt><dd>${esc(primaryLicense.status || 'Recorded')}</dd><dt>Source</dt><dd>${esc(primaryLicense.source_name || primaryLicense.source_id)}</dd><dt>Checked</dt><dd>${esc(fmtDate(primaryLicense.last_verified_at))}</dd></dl></details>` : ''}
          <details name="fact" id="fact-name"${!primaryLicense ? ' open' : ''}><summary>Business</summary><dl><dt>Legal name</dt><dd>${esc(biz.legal_name)}</dd>${synonyms.length ? `<dt>Also known as</dt><dd>${esc(synonyms.join(' · '))}</dd>` : ''}${segments.length ? `<dt>Work focus</dt><dd>${esc(segments.map(fmtTrade).join(' · '))}</dd>` : ''}${addrLine ? `<dt>Address</dt><dd>${esc(addrLine)}</dd>` : ''}${primaryWeb ? `<dt>Website</dt><dd><a href="${esc(primaryWeb.root_url)}" rel="noopener noreferrer" target="_blank">${esc(primaryWeb.domain)}</a>${primaryWeb.license_verified ? ' <span class="badge badge-ok">License verified</span>' : ''}</dd>` : (biz.primary_domain ? `<dt>Website</dt><dd><a href="https://${esc(biz.primary_domain)}" rel="noopener noreferrer" target="_blank">${esc(biz.primary_domain)}</a></dd>` : '')}${domainAgeText ? `<dt>Domain registered</dt><dd>${esc(domainAgeText)}${primaryWeb?.registrar ? ` · ${esc(primaryWeb.registrar)}` : ''}</dd>` : ''}${biz.primary_email ? `<dt>Email</dt><dd>${esc(biz.primary_email)}</dd>` : ''}</dl></details>
          ${biz.primary_phone ? `<details name="fact" id="fact-phone"><summary>Phone</summary><dl><dt>Number</dt><dd>${esc(fmtPhone(biz.primary_phone))}</dd><dt>Updated</dt><dd>${esc(fmtDate(biz.updated_at))}</dd></dl></details>` : ''}
          <details name="fact" id="fact-trade"><summary>Activity</summary><dl><dt>Licenses</dt><dd>${fmtNum(licenses.length)}</dd><dt>Permits</dt><dd>${fmtNum(permits.length)}${permitSummary?.median_val ? ` · Median ${fmtDollars(permitSummary.median_val)}` : ''}${permitSummary?.max_val ? ` · Max ${fmtDollars(permitSummary.max_val)}` : ''}${totalPermitVal > 0 ? ` (${fmtDollars(totalPermitVal)} shown)` : ''}</dd>${permitSummary?.top_types?.length ? `<dt>Typical work</dt><dd>${esc(permitSummary.top_types.map(t => `${t.type} (${t.count})`).join(' · '))}</dd>` : ''}</dl></details>
        </div>
      </div>
    </div>

    ${uniqueAreas.length ? `<section class="wrap split"><h2>Areas</h2><div class="filter-chips">${areaBadges}</div></section>` : ''}
    ${profiles.length ? `<section class="wrap split"><h2>Online</h2><div class="filter-chips">${profileChips}</div></section>` : ''}

    <section class="wrap split">
      <h2>Licenses (${fmtNum(licenses.length)})</h2>
      <div>${licenses.length ? `<ul class="posts">${licenseRows}</ul>` : `<p>We haven't linked any government license records to this business yet.</p>`}</div>
    </section>

    <section class="wrap split">
      <h2>Permits (${fmtNum(permits.length)})</h2>
      <div>${permits.length ? `<ul class="posts">${permitRows}</ul>` : `<p>We haven't linked any building or trade permits to this business yet.</p>`}</div>
    </section>

    ${contacts.length ? `<section class="wrap split"><h2>People (${fmtNum(contacts.length)})</h2><ul class="posts">${contactRows}</ul></section>` : ''}
    ${affiliates.length ? `<section class="wrap split"><h2>Affiliates (${fmtNum(affiliates.length)})</h2><ul class="posts">${affiliateRows}</ul></section>` : ''}

    ${claims.length ? `<section class="wrap split"><h2>Sources</h2><div><p>We build every field above from single facts, and each fact links to the source page we saved.</p><details><summary>Show ${claims.length} facts</summary><table class="claims-table"><thead><tr><th>Fact</th><th>Value</th><th>Authority</th><th>Source</th><th>Observed</th></tr></thead><tbody>${claimTableRows}</tbody></table></details></div></section>` : ''}

    <p class="wrap researched"><a href="/search/${primaryAreaPath ? `?place=${encodeURIComponent(primaryAreaPath)}` : ''}">← Back to ${primaryPlace ? esc(primaryPlace.label) : 'directory'}</a> · <a href="mailto:hello@legitcrews.com?subject=${encodeURIComponent(`Correction: ${biz.legal_name}`)}">Tell us about a mistake</a>.</p>
  `

  return new Response(layout({
    title: biz.legal_name,
    description: `See the track record for ${biz.legal_name}: the licenses they hold, where they work and the permits they've pulled, each with its source.`,
    cssHref,
    body,
    canonicalPath: `/businesses/${biz.id}/`,
    robots: biz.is_indexable ? 'index, follow' : 'noindex, follow',
  }), { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}

async function handleBusinessesSitemap(env) {
  const rows = await env.DB.prepare(`
    SELECT id, updated_at FROM businesses WHERE is_indexable = 1 ORDER BY permit_count DESC, license_count DESC LIMIT 50000
  `).all()
  const urls = (rows.results || []).map(r => `<url><loc>https://legitcrews.com/businesses/${esc(r.id)}/</loc><lastmod>${esc(String(r.updated_at || '').slice(0, 10))}</lastmod></url>`).join('')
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname

    if (path.startsWith('/film/')) return handleFilm(request, env)
    if (path === '/sitemap-businesses.xml') return handleBusinessesSitemap(env)
    if (path === '/api/businesses') return handleApiBusinesses(request, env)
    if (path === '/api/search') return handleApiSearch(request, env)
    if (path === '/search' || path === '/search/') return handleSearchPage(request, env)

    const bizMatch = path.match(/^\/businesses\/([^/]+)\/?$/)
    if (bizMatch) return handleBusinessPage(request, env, decodeURIComponent(bizMatch[1]))

    return env.ASSETS.fetch(request)
  },

  // Ready for Cloudflare Cron Triggers (daily incremental open-data permit ingestion directly into D1)
  async scheduled(event, env, ctx) {
    const since = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10)
    const feeds = [
      {
        sourceId: 'ny-erie-buffalo-building-permits',
        jur: 'ny/erie/buffalo',
        url: `https://data.buffalony.gov/resource/9p2d-f3yt.json?$limit=500&$where=issued>='${since}'&$order=issued%20DESC`,
        map: r => ({ num: r.apno, type: r.aptype, desc: r.descofwork, addr: r.stname, city: r.city || 'Buffalo', zip: r.zip, val: r.value ? Number(r.value) : null, issued: String(r.issued || '').slice(0, 10) || null }),
      },
      {
        sourceId: 'ny-new-york-city-building-permits',
        jur: 'ny/new-york-city',
        url: `https://data.cityofnewyork.us/resource/rbx6-tga4.json?$limit=500&$where=issued_date>='${since}'&$order=issued_date%20DESC`,
        map: r => ({ num: r.work_permit || r.job_filing_number, type: r.work_type || r.filing_reason, desc: r.job_description, addr: [r.house_no, r.street_name].filter(Boolean).join(' '), city: r.borough || 'New York', zip: r.zip_code, val: r.estimated_job_costs ? Number(r.estimated_job_costs) : null, issued: String(r.issued_date || '').slice(0, 10) || null }),
      },
    ]
    const now = new Date().toISOString()
    for (const f of feeds) {
      try {
        const res = await fetch(f.url, { headers: { 'User-Agent': 'LegitCrewsCron/1.0' } })
        if (!res.ok) continue
        const rows = await res.json()
        if (!Array.isArray(rows) || !rows.length) continue
        const stmts = rows.map(f.map).filter(p => p.num).map(p =>
          env.DB.prepare(`
            INSERT INTO permits (id, jurisdiction_path, source_id, permit_number, is_owner_builder, permit_type, work_description, site_address, city, zip, valuation_usd, status, issued_on, last_seen_at)
            VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, 'issued', ?, ?)
            ON CONFLICT(jurisdiction_path, source_id, permit_number) DO UPDATE SET last_seen_at=excluded.last_seen_at
          `).bind(crypto.randomUUID(), f.jur, f.sourceId, String(p.num).trim(), p.type || null, p.desc || null, p.addr || null, p.city || null, p.zip || null, Number.isFinite(p.val) ? p.val : null, p.issued, now)
        )
        for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50))
      } catch {}
    }
  },
}
