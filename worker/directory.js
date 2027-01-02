/**
 * Directory search: the filters, the URL format and the D1 query behind
 * /search/, /api/search and /api/businesses. All three read the same parameters
 * and return the same order.
 */
import { parseJson } from './format.js'

export const TRADES = {
  'home-improvement': 'Home improvement',
  general: 'General contracting',
  electrical: 'Electrical',
  plumbing: 'Plumbing',
  hvac: 'Heating & cooling',
  roofing: 'Roofing',
  'fire-protection': 'Fire protection',
  elevator: 'Elevators',
  excavation: 'Excavation',
  demolition: 'Demolition',
  'low-voltage': 'Low voltage',
  'construction-trades': 'Construction trades',
  'home-inspection': 'Home inspection',
  mold: 'Mold',
  'public-work': 'Public work',
}

// Trades that permits carry too. Filtering by one of these counts only permits in that trade.
const PERMIT_TRADES = new Set(['general', 'electrical', 'plumbing', 'hvac', 'fire-protection', 'elevator', 'roofing', 'excavation', 'demolition', 'low-voltage'])

export const SEGMENTS = {
  residential: 'Homes',
  commercial: 'Businesses',
  industrial: 'Industrial sites',
  'public-work': 'Public projects',
}

// Slugs come from the generated permits.project_type column (migration 0011).
export const PROJECT_TYPES = {
  'kitchen-bath': 'Kitchens & bathrooms',
  renovation: 'Interior renovations',
  addition: 'Additions',
  'new-building': 'New buildings',
  roofing: 'Roofs',
  exterior: 'Facades, windows & siding',
  outdoor: 'Decks, porches, fences & pools',
  solar: 'Solar',
  electrical: 'Wiring & electrical',
  plumbing: 'Plumbing & gas',
  'heating-cooling': 'Heating & cooling',
  'fire-protection': 'Sprinklers & standpipes',
  elevator: 'Elevators & lifts',
  foundation: 'Foundations & digging',
  demolition: 'Demolition',
  'scaffold-shed': 'Scaffolds & sidewalk sheds',
  'sign-awning': 'Signs & awnings',
}

export const SORTS = {
  permits: 'Most permits, past 12 months',
  match: 'Closest name match',
  newest: 'Newest permit',
  'value-high': 'Highest median permit value',
  'value-low': 'Lowest median permit value',
}

// New York City publishes permits citywide, so a borough search matches on the permit's city.
const NYC_BOROUGHS = {
  'ny/bronx': 'Bronx',
  'ny/kings': 'Brooklyn',
  'ny/new-york': 'Manhattan',
  'ny/queens': 'Queens',
  'ny/richmond': 'Staten Island',
}

// Filers type $1 when they don't want to give a value, so anything lower than this isn't a real one.
// It has to match the partial index in migration 0011, which is why it goes into the SQL as a literal.
export const MIN_REAL_VALUE = 100

/** The 12 months up to today, as inclusive ISO dates. */
export function permitWindow(now = new Date()) {
  const until = now.toISOString().slice(0, 10)
  const start = new Date(`${until}T00:00:00Z`)
  start.setUTCFullYear(start.getUTCFullYear() - 1)
  return { since: start.toISOString().slice(0, 10), until }
}

const pick = (table, value) => (Object.hasOwn(table, value) ? value : '')

// Accepts what people type: "25000", "$25,000", "25k", "1.5m". Returns null for anything else.
export function parseMoney(raw) {
  const m = /^\$?(\d+(?:\.\d+)?|\.\d+)([km])?$/i.exec(String(raw ?? '').replace(/[\s,]/g, ''))
  if (!m) return null
  const n = Math.round(Number(m[1]) * ({ k: 1e3, m: 1e6 }[m[2]?.toLowerCase()] || 1))
  return n > 0 && n <= 1e12 ? n : null
}

/** Reads filters from a URL. Unknown values are dropped, and a backwards value range is flipped. */
export function parseFilters(sp) {
  const get = k => (sp.get(k) || '').trim()
  const projects = sp.getAll('project').flatMap(v => v.split(',')).map(v => v.trim())
  let minValue = parseMoney(sp.get('min_value'))
  let maxValue = parseMoney(sp.get('max_value'))
  if (minValue !== null && maxValue !== null && minValue > maxValue) [minValue, maxValue] = [maxValue, minValue]
  return {
    q: get('q').slice(0, 200),
    place: get('place').replace(/^\/|\/$/g, '').toLowerCase(),
    trade: get('trade').toLowerCase(),
    segment: pick(SEGMENTS, get('segment')),
    projects: Object.keys(PROJECT_TYPES).filter(t => projects.includes(t)),
    minValue,
    maxValue,
    unpriced: sp.get('unpriced') === '1',
    licensed: sp.get('licensed') === '1',
    permits: sp.get('permits') === '1',
    sort: pick(SORTS, get('sort')) || 'permits',
  }
}

/** Writes filters back to a query string. Defaults are left out so links stay short. */
export function filtersToQuery(f, extra = {}) {
  const sp = new URLSearchParams()
  if (f.q) sp.set('q', f.q)
  if (f.place) sp.set('place', f.place)
  if (f.trade) sp.set('trade', f.trade)
  if (f.segment) sp.set('segment', f.segment)
  for (const p of f.projects || []) sp.append('project', p)
  if (f.minValue) sp.set('min_value', String(f.minValue))
  if (f.maxValue) sp.set('max_value', String(f.maxValue))
  if (f.unpriced && (f.minValue || f.maxValue)) sp.set('unpriced', '1')
  if (f.licensed) sp.set('licensed', '1')
  if (f.permits) sp.set('permits', '1')
  if (f.sort && f.sort !== 'permits') sp.set('sort', f.sort)
  for (const [k, v] of Object.entries(extra)) if (v) sp.set(k, String(v))
  return sp.toString()
}

const STOP_WORDS = new Set(['in', 'of', 'the', 'near', 'for', 'and', 'at', 'by', 'to', 'a', 'an'])
export const isStopWord = w => STOP_WORDS.has(w)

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

export function tokenize(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(t => t.length >= 1)
}

function buildFtsQuery(raw) {
  const tokens = tokenize(raw).filter(t => !isStopWord(t))
  const effective = tokens.length ? tokens : tokenize(raw)
  if (!effective.length) return ''
  // Stem common trade nouns so "plumber" matches "plumbing" and "electrician" matches "electrical"
  return effective.map(t => {
    const stem = TOKEN_STEMS[t] || t
    return stem.length >= 2 ? `${stem}*` : `"${stem}"`
  }).join(' AND ')
}

// Same rule as normalizeName in scripts/ingest/db.mjs, which fills businesses.normalized_name.
const normalizeName = s => s
  .toLowerCase()
  .replace(/\b(llc|l\.l\.c\.|inc|inc\.|corp|corp\.|corporation|co|co\.|ltd|ltd\.|company|pllc|lp|pc)\b/g, ' ')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()

/** A place plus everything inside it, written as a range so the index on the path still works. */
const inPlace = (col, place) => [`(${col} = ? OR (${col} >= ? AND ${col} < ?))`, [place, `${place}/`, `${place}0`]]

/** The permits that count toward a crew's numbers: recent ones that fit the filters. */
function permitConditions({ place, trade, projects }, { since, until }) {
  const sql = ['issued_on BETWEEN ? AND ?']
  const params = [since, until]
  if (NYC_BOROUGHS[place]) {
    sql.push(`jurisdiction_path = 'ny/new-york-city' AND city = ?`)
    params.push(NYC_BOROUGHS[place])
  } else if (place) {
    const [cond, p] = inPlace('jurisdiction_path', place)
    sql.push(cond)
    params.push(...p)
  }
  if (PERMIT_TRADES.has(trade)) {
    sql.push('trade_slug = ?')
    params.push(trade)
  }
  if (projects.length) {
    sql.push(`project_type IN (${projects.map(() => '?').join(', ')})`)
    params.push(...projects)
  }
  return { sql: sql.join(' AND '), params }
}

// Median permit value per business, skipping permits with no real value.
// The indexes are named because SQLite otherwise picks the place index and opens every permit row.
const medianCtes = where => `
  valued AS MATERIALIZED (
    SELECT business_id, valuation_usd AS v,
           ROW_NUMBER() OVER (PARTITION BY business_id ORDER BY valuation_usd) AS rn,
           COUNT(*) OVER (PARTITION BY business_id) AS n
    FROM permits INDEXED BY idx_permits_directory_value
    WHERE valuation_usd >= ${MIN_REAL_VALUE} AND ${where}
  ),
  med AS MATERIALIZED (
    SELECT business_id, AVG(v) AS median_value, MAX(n) AS valued_n
    FROM valued WHERE rn IN ((n + 1) / 2, (n + 2) / 2) GROUP BY business_id
  )`

/**
 * Finds businesses. By default, crews with an active license and a matching permit in the past
 * 12 months come first, then everyone is ordered by how many matching permits they pulled.
 * An exact name or license number match always leads, so a lookup is never buried.
 * Throws when D1 fails: callers must not report an outage as an empty result.
 */
export async function queryDirectory(db, filters, { limit = 25, offset = 0, now = new Date() } = {}) {
  const { q, place, trade, segment, projects, minValue, maxValue, unpriced, licensed, permits, sort } = filters
  const window = permitWindow(now)
  const fts = buildFtsQuery(q)
  const permit = permitConditions(filters, window)
  permit.sql += ' AND business_id IS NOT NULL'
  const hasRange = minValue !== null || maxValue !== null
  const needsMedian = hasRange || sort === 'value-high' || sort === 'value-low'

  const ctes = []
  const cteParams = []
  const joins = []
  const where = []
  const params = []
  let onlyFound = ''

  if (fts) {
    ctes.push(`found AS MATERIALIZED (
      SELECT business_id, bm25(businesses_fts, 0.0, 10.0, 5.0, 4.0, 8.0, 3.0) AS score
      FROM businesses_fts WHERE businesses_fts MATCH ?
    )`)
    cteParams.push(fts)
    joins.push('JOIN found f ON f.business_id = b.id')
    onlyFound = ' AND business_id IN (SELECT business_id FROM found)'
  }

  if (place) {
    const [cond, placeParams] = inPlace('jurisdiction_path', place)
    const conds = [cond]
    // Countywide and NYC-wide licenses cover the towns and boroughs inside them.
    const parts = place.split('/')
    const wider = NYC_BOROUGHS[place] ? 'ny/new-york-city' : parts.length >= 3 ? `${parts[0]}/${parts[1]}` : ''
    if (wider) {
      conds.push(`(jurisdiction_path = ? AND basis IN ('local_license', 'permit_activity', 'website_claim'))`)
      placeParams.push(wider)
    }
    // Statewide-licensed contractors serve every county and municipality in their state.
    if (parts.length >= 2) {
      conds.push(`(jurisdiction_path = ? AND basis = 'state_license')`)
      placeParams.push(parts[0])
    }
    ctes.push(`area AS MATERIALIZED (
      SELECT business_id,
             CASE
               WHEN MAX(CASE WHEN basis = 'permit_activity' THEN 1 ELSE 0 END) = 1 THEN 'permit_activity'
               WHEN MAX(CASE WHEN basis = 'local_license' THEN 1 ELSE 0 END) = 1 THEN 'local_license'
               WHEN MAX(CASE WHEN basis = 'hq_location' THEN 1 ELSE 0 END) = 1 THEN 'hq_location'
               WHEN MAX(CASE WHEN basis = 'website_claim' THEN 1 ELSE 0 END) = 1 THEN 'website_claim'
               ELSE 'state_license'
             END AS service_basis,
             MAX(CASE WHEN basis != 'state_license' THEN 1 ELSE 0 END) AS is_local_area
      FROM business_service_areas
      WHERE ${conds.join(' OR ')}
      GROUP BY business_id
    )`)
    cteParams.push(...placeParams)
    joins.push('JOIN area a ON a.business_id = b.id')
  }

  ctes.push(`recent AS MATERIALIZED (
    SELECT business_id, COUNT(*) AS n, MAX(issued_on) AS latest_on
    FROM permits INDEXED BY idx_permits_directory
    WHERE ${permit.sql}${onlyFound} GROUP BY business_id
  )`)
  cteParams.push(...permit.params)
  const mustHavePermit = permits || projects.length > 0 || hasRange
  joins.push(`${mustHavePermit ? 'JOIN' : 'LEFT JOIN'} recent r ON r.business_id = b.id`)

  if (needsMedian) {
    ctes.push(medianCtes(permit.sql + onlyFound))
    cteParams.push(...permit.params)
    // unpriced keeps crews whose matching permits never came with a value.
    const orUnknown = unpriced ? ' OR m.median_value IS NULL' : ''
    joins.push('LEFT JOIN med m ON m.business_id = b.id')
    if (minValue !== null) { where.push(`(m.median_value >= ?${orUnknown})`); params.push(minValue) }
    if (maxValue !== null) { where.push(`(m.median_value <= ?${orUnknown})`); params.push(maxValue) }
  }

  if (trade) {
    // Plenty of crews pull permits in a trade without a license on file that names it.
    where.push(PERMIT_TRADES.has(trade) ? '(b.trades_json LIKE ? OR r.n > 0)' : 'b.trades_json LIKE ?')
    params.push(`%"${trade}"%`)
  }
  if (segment) {
    where.push('b.segments_json LIKE ?')
    params.push(`%"${segment}"%`)
  }
  if (licensed) where.push('b.active_license_count > 0')

  const order = []
  const orderParams = []
  if (fts && sort === 'permits') {
    order.push(`(b.normalized_name = ? OR EXISTS (SELECT 1 FROM licenses l WHERE l.business_id = b.id AND l.normalized_license_number = ?)) DESC`)
    orderParams.push(normalizeName(q), q.toUpperCase().replace(/[^A-Z0-9]/g, ''))
  }
  if (place && sort === 'permits') order.push('a.is_local_area DESC')
  if (sort === 'match' && fts) order.push('f.score ASC')
  if (sort === 'newest') order.push('r.latest_on DESC')
  if (sort === 'value-high') order.push('m.median_value DESC')
  if (sort === 'value-low') order.push('m.median_value IS NULL', 'm.median_value ASC')
  order.push(
    '(b.active_license_count > 0 AND COALESCE(r.n, 0) > 0) DESC',
    'COALESCE(r.n, 0) DESC',
    'b.active_license_count DESC',
    'b.license_count DESC',
    'b.legal_name ASC',
    'b.id ASC',
  )

  const rows = (await db.prepare(`
    WITH ${ctes.join(',\n')}
    SELECT b.id, b.legal_name, b.primary_phone, b.city, b.state, b.trades_json, b.jurisdictions_json,
           b.segments_json, b.license_count, b.active_license_count, b.permit_count,
           COALESCE(r.n, 0) AS recent_permit_count, r.latest_on AS latest_permit_on,
           ${place ? 'a.service_basis' : 'NULL'} AS service_basis,
           COUNT(*) OVER () AS total
    FROM businesses b
    ${joins.join('\n')}
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ${order.join(', ')}
    LIMIT ? OFFSET ?
  `).bind(...cteParams, ...params, ...orderParams, limit, offset).all()).results || []

  // Past the last page there are no rows to carry the total, so ask again from the top.
  let total = rows[0]?.total ?? 0
  if (!rows.length && offset > 0) total = (await queryDirectory(db, filters, { limit: 1, offset: 0, now })).total

  const medians = new Map()
  const ids = rows.filter(r => r.recent_permit_count > 0).map(r => r.id)
  if (ids.length) {
    const res = await db.prepare(`WITH ${medianCtes(`${permit.sql} AND business_id IN (${ids.map(() => '?').join(', ')})`)} SELECT * FROM med`)
      .bind(...permit.params, ...ids).all()
    for (const m of res.results || []) medians.set(m.business_id, m)
  }

  return {
    total,
    window,
    businesses: rows.map(({ total: _, ...r }) => ({
      ...r,
      median_permit_value: medians.has(r.id) ? Math.round(medians.get(r.id).median_value) : null,
      valued_permit_count: medians.get(r.id)?.valued_n ?? 0,
      trades: parseJson(r.trades_json),
      segments: parseJson(r.segments_json),
      jurisdictions: parseJson(r.jurisdictions_json),
    })),
  }
}

/**
 * How many recent permits fit the place, trade and project filters, and how many of those we can tie
 * to a crew with an active license. Some cities never say who did the work, so the gap can be huge.
 */
export async function permitCoverage(db, filters, { now = new Date() } = {}) {
  const permit = permitConditions(filters, permitWindow(now))
  const res = await db.prepare(`
    SELECT COUNT(*) AS total,
           COALESCE(SUM(business_id IN (SELECT id FROM businesses WHERE active_license_count > 0)), 0) AS licensed
    FROM permits WHERE ${permit.sql}
  `).bind(...permit.params).all()
  return res.results[0]
}
