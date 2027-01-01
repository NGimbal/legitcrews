#!/usr/bin/env node
/**
 * Zero-cost Contractor Website Logo Extractor
 * Fetches the homepage HTML of each verified website where `logo_url IS NULL`,
 * extracts the highest-quality brand logo (JSON-LD Organization.logo -> <img> with "logo" in src/alt/class -> apple-touch-icon),
 * verifies HTTP 200 + image/* content-type, and saves `websites.logo_url`.
 */
import { openDb } from './db.mjs'

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
const CONCURRENCY = 10

function resolveUrl(base, raw) {
  if (!raw || raw.startsWith('data:')) return null
  try {
    const u = new URL(raw.trim(), base)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    return u.href
  } catch {
    return null
  }
}

function extractLogoCandidates(html, baseUrl) {
  const cands = []
  const add = (url, score) => {
    const r = resolveUrl(baseUrl, url)
    if (!r) return
    if (/facebook\.com|google\.com\/maps|pixel|gravatar|placeholder|1x1|blank|spacer|icon-phone|badge|bbb\.org|visa|mastercard|amex/i.test(r)) return
    cands.push({ url: r, score })
  }

  // 1. JSON-LD Organization / LocalBusiness logo (highest trust!)
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const obj = JSON.parse(m[1])
      const scan = node => {
        if (!node || typeof node !== 'object') return
        if (Array.isArray(node)) { node.forEach(scan); return }
        if (node.logo) {
          if (typeof node.logo === 'string') add(node.logo, 100)
          else if (node.logo.url) add(node.logo.url, 100)
        }
        if (node['@graph']) scan(node['@graph'])
      }
      scan(obj)
    } catch {}
  }

  // 2. <img> tags mentioning "logo" in src, alt, class, or id
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0]
    if (!/logo/i.test(tag)) continue
    const src = (tag.match(/\b(?:src|data-src|data-lazy-src)=["']([^"']+)["']/i) || [])[1]
    if (!src) continue
    let score = 85
    if (/\.svg(\?|$)/i.test(src)) score += 10
    if (/header|brand|navbar|site-logo/i.test(tag)) score += 8
    if (/footer|white|invert|partner|client|sponsor|award|cert/i.test(tag)) score -= 30
    add(src, score)
  }

  // 3. apple-touch-icon (clean square brand mark fallback)
  for (const m of html.matchAll(/<link\b[^>]*rel=["'][^"']*apple-touch-icon[^"']*["'][^>]*>/gi)) {
    const href = (m[0].match(/href=["']([^"']+)["']/i) || [])[1]
    if (href) add(href, 55)
  }

  // Deduplicate keeping best score
  const best = new Map()
  for (const c of cands) {
    if (!best.has(c.url) || c.score > best.get(c.url)) best.set(c.url, c.score)
  }
  return [...best.entries()].sort((a, b) => b[1] - a[1]).map(([url]) => url).slice(0, 4)
}

async function fetchWithTimeout(url, opts = {}, ms = 8000) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    const res = await fetch(url, { redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': UA }, ...opts })
    clearTimeout(t)
    return res
  } catch {
    clearTimeout(t)
    return null
  }
}

const DARK_BG_HINT_RE = /(?:[-_/.](?:white|light|ondark|inverse|neg)(?:[-_/.]|$)|logo-white|white-logo|onDark)/i

function isWhiteOnlySvg(svg) {
  const fills = [...svg.matchAll(/(?:fill|stroke)\s*[:=]\s*["']?\s*(#[0-9a-f]{3,6}|white|rgb\([^)]+\))/gi)].map(m => m[1].toLowerCase().replace(/\s+/g, ''))
  if (!fills.length) return false
  const isWhite = c => c === '#fff' || c === '#ffffff' || c === 'white' || c === 'rgb(255,255,255)'
  return fills.every(isWhite)
}

async function findLogo(rootUrl) {
  const res = await fetchWithTimeout(rootUrl)
  if (!res || !res.ok) return null
  const html = await res.text()
  const cands = extractLogoCandidates(html, res.url || rootUrl)
  for (const url of cands) {
    const head = await fetchWithTimeout(url, { method: 'HEAD' }, 5000)
    const ct = head?.headers?.get('content-type') || ''
    if (head?.ok && (ct.startsWith('image/') || /\.(png|svg|webp|jpe?g)(\?|$)/i.test(url))) {
      let needsDark = DARK_BG_HINT_RE.test(url)
      if (!needsDark && (ct.includes('svg') || /\.svg(\?|$)/i.test(url))) {
        const svgRes = await fetchWithTimeout(url, {}, 5000)
        if (svgRes?.ok) {
          const svgTxt = await svgRes.text()
          if (isWhiteOnlySvg(svgTxt)) needsDark = true
        }
      }
      return needsDark ? `${url}#dark` : url
    }
  }
  return null
}

async function main() {
  const { db } = openDb()
  const targets = db.prepare(`SELECT id, domain, root_url FROM websites WHERE logo_url IS NULL ORDER BY domain ASC`).all()
  console.log(`Extracting logos from ${targets.length} verified contractor websites...`)
  if (!targets.length) return

  const results = []
  let idx = 0
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (idx < targets.length) {
      const cur = targets[idx++]
      const logoUrl = await findLogo(cur.root_url)
      results.push({ id: cur.id, domain: cur.domain, logoUrl })
    }
  }))

  const upd = db.prepare(`UPDATE websites SET logo_url = ? WHERE id = ?`)
  let found = 0
  db.exec('BEGIN')
  for (const r of results) {
    if (r.logoUrl) {
      upd.run(r.logoUrl, r.id)
      found++
    }
  }
  db.exec('COMMIT')
  console.log(`Extracted ${found} / ${targets.length} verified contractor logos.`)
  for (const r of results.filter(x => x.logoUrl).slice(0, 8)) {
    console.log(`  ${r.domain.padEnd(28)} -> ${r.logoUrl.slice(0, 85)}`)
  }
}

main().catch(err => { console.error(err); process.exit(1) })
