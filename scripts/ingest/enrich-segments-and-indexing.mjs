#!/usr/bin/env node
/**
 * Computes for every business in D1:
 *  1. `segments_json`: ['residential', 'commercial', 'industrial', 'public-work']
 *     derived from permit descriptions, permit valuations, license trades, and scraped website text.
 *  2. `permit_summary_json`: { count, median_val, max_val, total_val, latest_on, top_types }
 *  3. `is_indexable`: 1 for high-signal, rich contractor profiles safe to open to Google;
 *     0 for sparse profiles (kept noindex).
 */
import { readFileSync, existsSync } from 'node:fs'
import { openDb } from './db.mjs'

const RES_RE = /\b(single[- ]?family|1[- ]?family|two[- ]?family|2[- ]?family|one[- ]?family|dwelling|house|homeowner|residential|kitchen|bathroom|bath\b|porch|deck|garage|siding|water heater|furnace|basement|roofing|shingle|window replacement|driveway|fence|pool|boiler replacement|home improvement|remodel)\b/i
const COM_RE = /\b(commercial|office|retail|storefront|restaurant|hotel|tenant|fit[- ]?out|hospital|school|church|mixed[- ]?use|multi[- ]?family|apartment|condo|sprinkler|fire alarm|fire suppression|facade|elevator|signage|business\b|mercantile|assembly|corporate|medical|clinic|bank\b|mall|plaza)\b/i
const IND_RE = /\b(industrial|factory|manufacturing|plant\b|substation|3[- ]?phase|high[- ]?voltage|heavy[- ]?duty|warehouse|distribution center|chiller|cooling tower|process piping|crane|machinery|foundry|refinery)\b/i

function median(sorted) {
  if (!sorted.length) return 0
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2)
}

function cleanPermitType(t) {
  const s = String(t || '').trim()
  if (!s) return null
  if (/^elec/i.test(s)) return 'Electrical'
  if (/^plumb|^plg/i.test(s)) return 'Plumbing'
  if (/^hvac|^mech|^heat/i.test(s)) return 'HVAC / Mechanical'
  if (/^alt|^renovat/i.test(s)) return 'Alteration / Renovation'
  if (/^new build|^nb$/i.test(s)) return 'New construction'
  if (/^demo/i.test(s)) return 'Demolition'
  if (/^sign/i.test(s)) return 'Signage'
  if (/^roof/i.test(s)) return 'Roofing'
  if (/^gen|^gc$/i.test(s)) return 'General construction'
  return s.length <= 28 ? s : s.slice(0, 28)
}

function run() {
  const { db } = openDb()

  // Load scraped website markdown if available in manifest for extra segment signal
  const webTextByBiz = new Map()
  for (const p of ['/tmp/ny-2026-website-manifest.json', '/tmp/ny-website-pilot-manifest.json']) {
    if (!existsSync(p)) continue
    try {
      const arr = JSON.parse(readFileSync(p, 'utf8'))
      for (const item of arr) {
        const md = item.scrapeData?.markdown || ''
        if (item.businessId && md) webTextByBiz.set(item.businessId, md.slice(0, 8000))
      }
    } catch {}
  }

  // Group permits per business
  const permitsByBiz = new Map()
  for (const p of db.prepare(`
    SELECT business_id, permit_type, work_description, valuation_usd, issued_on
    FROM permits WHERE business_id IS NOT NULL
  `).all()) {
    let arr = permitsByBiz.get(p.business_id)
    if (!arr) { arr = []; permitsByBiz.set(p.business_id, arr) }
    arr.push(p)
  }

  const businesses = db.prepare(`
    SELECT id, legal_name, trades_json, primary_phone, primary_domain, hq_address,
           license_count, active_license_count, permit_count
    FROM businesses
  `).all()

  const upd = db.prepare(`UPDATE businesses SET segments_json = ?, permit_summary_json = ?, is_indexable = ? WHERE id = ?`)
  const segCounts = { residential: 0, commercial: 0, industrial: 0, 'public-work': 0 }
  let indexableCount = 0

  db.exec('BEGIN')
  try {
    for (const b of businesses) {
      let trades = []
      try { trades = JSON.parse(b.trades_json || '[]') } catch {}
      const segs = new Set()

      // 1. Trade / license signals
      if (trades.includes('home-improvement') || trades.includes('home-inspection')) segs.add('residential')
      if (trades.includes('public-work')) { segs.add('public-work'); segs.add('commercial') }
      if (trades.includes('fire-protection') || trades.includes('elevator')) segs.add('commercial')

      // 2. Permit text + valuation signals
      const perms = permitsByBiz.get(b.id) || []
      let permitSummaryJson = null
      if (perms.length > 0) {
        let resHits = 0, comHits = 0, indHits = 0
        const vals = []
        const typeCounts = new Map()
        let latestOn = null

        for (const p of perms) {
          const txt = `${p.permit_type || ''} ${p.work_description || ''}`
          if (RES_RE.test(txt)) resHits++
          if (COM_RE.test(txt)) comHits++
          if (IND_RE.test(txt)) indHits++
          const v = Number(p.valuation_usd)
          if (Number.isFinite(v) && v > 0) {
            vals.push(v)
            if (v >= 250000) comHits += 2
            else if (v <= 35000) resHits += 0.5
          }
          const ct = cleanPermitType(p.permit_type)
          if (ct) typeCounts.set(ct, (typeCounts.get(ct) || 0) + 1)
          if (p.issued_on && (!latestOn || p.issued_on > latestOn)) latestOn = p.issued_on
        }

        if (resHits >= 1) segs.add('residential')
        if (comHits >= 1) segs.add('commercial')
        if (indHits >= 1) segs.add('industrial')

        vals.sort((a, b) => a - b)
        const totalVal = vals.reduce((s, v) => s + v, 0)
        const topTypes = [...typeCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([k, n]) => ({ type: k, count: n }))

        permitSummaryJson = JSON.stringify({
          count: perms.length,
          valued_count: vals.length,
          median_val: vals.length ? Math.round(median(vals)) : 0,
          max_val: vals.length ? Math.round(vals[vals.length - 1]) : 0,
          total_val: Math.round(totalVal),
          latest_on: latestOn,
          top_types: topTypes,
        })
      }

      // 3. Website markdown signals
      const webTxt = webTextByBiz.get(b.id)
      if (webTxt) {
        if (/\bresidential\b|\bhomeowners?\b/i.test(webTxt)) segs.add('residential')
        if (/\bcommercial\b/i.test(webTxt)) segs.add('commercial')
        if (/\bindustrial\b/i.test(webTxt)) segs.add('industrial')
      }

      // 4. Business name hints
      if (/\bindustrial\b/i.test(b.legal_name)) segs.add('industrial')
      if (/\bcommercial\b/i.test(b.legal_name)) segs.add('commercial')
      if (/\bhome\b|\bresidential\b/i.test(b.legal_name)) segs.add('residential')

      const segArr = [...segs].sort()
      for (const s of segArr) segCounts[s] = (segCounts[s] || 0) + 1

      // 5. Selective Google Indexing Gate (`is_indexable`):
      // Open ONLY rich, high-signal contractor profiles to search engines:
      //   - Has verified official website + active license, OR
      //   - Has active license + 3+ permits, OR
      //   - Has 2+ licenses + phone + street address (rich multi-jurisdiction pro)
      const isIndexable = (
        (b.active_license_count >= 1 && Boolean(b.primary_domain))
        || (b.active_license_count >= 1 && b.permit_count >= 3)
        || (b.active_license_count >= 2 && Boolean(b.primary_phone) && Boolean(b.hq_address))
      ) ? 1 : 0

      if (isIndexable) indexableCount++
      upd.run(JSON.stringify(segArr), permitSummaryJson, isIndexable, b.id)
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  console.log(`Classified ${businesses.length.toLocaleString('en-US')} businesses.`)
  console.log('Work segments:', segCounts)
  console.log(`Indexable high-signal profiles: ${indexableCount.toLocaleString('en-US')} / ${businesses.length.toLocaleString('en-US')} (${((indexableCount / businesses.length) * 100).toFixed(1)}%)`)
}

run()
