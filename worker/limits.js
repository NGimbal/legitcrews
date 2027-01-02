/**
 * Limits on free, anonymous use. Each visitor gets one Durable Object that counts exactly.
 * Cloudflare's rate limiting binding let bursts on new connections through, so we don't use it.
 * Counts live in memory only, so no visitor address is saved.
 */

export const LIST_PAGE_SIZE = 10
export const LIST_MAX_RESULTS = 50

// [path, name, requests per minute for one visitor]
const LIMITS = [
  [/^\/api\/search\/?$/, 'suggest', 60],
  [/^\/(api\/businesses|search)\/?$/, 'list', 30],
  [/^\/businesses\//, 'profile', 60],
]

// About 40 list searches in 10 seconds overloaded the database and took company pages down with it.
const SEARCH_BUDGET = { limit: 15, seconds: 10 }

/** Counts requests in a sliding window. Blocked requests don't extend the wait. */
export class RateCounter {
  #hits = new Map()

  async fetch(request) {
    const { name, limit, seconds } = await request.json()
    const now = Date.now()
    const recent = (this.#hits.get(name) || []).filter(t => t > now - seconds * 1000)
    const ok = recent.length < limit
    if (ok) recent.push(now)
    this.#hits.set(name, recent)
    return Response.json({ ok, retryAfter: ok ? 0 : Math.max(1, Math.ceil((recent[0] + seconds * 1000 - now) / 1000)) })
  }
}

// A broken counter lets requests through: losing a limit beats losing the site.
async function count(env, visitor, rule) {
  if (!env.RATE_COUNTER) return { ok: true }
  try {
    const stub = env.RATE_COUNTER.get(env.RATE_COUNTER.idFromName(visitor))
    return await (await stub.fetch('https://counter/', { method: 'POST', body: JSON.stringify(rule) })).json()
  } catch (err) {
    console.error('Rate counter failed', err)
    return { ok: true }
  }
}

function refuse(path, status, error, message, retryAfter) {
  const headers = { 'Retry-After': String(retryAfter), 'Cache-Control': 'no-store' }
  if (path.startsWith('/api/')) return Response.json({ error, message }, { status, headers })
  return new Response(message, { status, headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' } })
}

// One IPv6 customer usually holds a whole /64, so count that as a single visitor.
export function clientKey(ip) {
  const addr = String(ip || '').toLowerCase()
  if (!addr.includes(':') || addr.includes('.')) return addr || 'unknown'
  const [head, tail] = addr.split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right]
  return groups.slice(0, 4).map(g => g.replace(/^0+(?=.)/, '')).join(':')
}

/** Returns a 429 response to send back, or null when the request may continue. */
export async function rateLimited(request, env, path) {
  const [, name, limit] = LIMITS.find(([pattern]) => pattern.test(path)) || []
  if (!name) return null
  // Cloudflare verifies these crawlers itself. They may read company pages and nothing else here.
  if (name === 'profile' && request.cf?.verifiedBotCategory) return null
  const { ok, retryAfter } = await count(env, `ip:${clientKey(request.headers.get('CF-Connecting-IP'))}`, { name, limit, seconds: 60 })
  return ok ? null : refuse(path, 429, 'rate_limited', "You're going a bit fast. Give it a minute and try again.", retryAfter)
}

/**
 * Serves a search from the edge cache, or runs it if the whole site is within its search budget.
 * `key` must come from parsed filters, so junk in the address can't force a fresh search.
 */
export async function cachedSearch(request, env, ctx, key, { browserCache = 'no-cache' } = {}, run) {
  const { origin, pathname } = new URL(request.url)
  const cache = globalThis.caches?.default
  const cacheKey = new Request(`${origin}${pathname.replace(/\/$/, '')}?${key}`)
  const send = res => {
    const headers = new Headers(res.headers)
    headers.set('Cache-Control', browserCache)
    return new Response(res.body, { status: res.status, headers })
  }
  const hit = await cache?.match(cacheKey).catch(() => null)
  if (hit) return send(hit)

  const { ok, retryAfter } = await count(env, 'search-budget', { name: 'all', ...SEARCH_BUDGET })
  if (!ok) return refuse(pathname, 503, 'search_busy', 'Search is busy right now. Try again in a few seconds.', retryAfter)

  const res = await run()
  if (res.status !== 200) return res
  if (cache) {
    const copy = new Response(res.clone().body, res)
    copy.headers.set('Cache-Control', 'public, max-age=300')
    const saved = cache.put(cacheKey, copy).catch(err => console.error('Search cache failed', err))
    if (ctx?.waitUntil) ctx.waitUntil(saved)
    else await saved
  }
  return send(res)
}

/** Removes contact details from list results. They belong on the company's own page. */
export const publicListing = ({ primary_phone, primary_email, hq_address, zip, ...business }) => business
