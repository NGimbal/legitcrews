#!/usr/bin/env node
/**
 * Computes exact per-place business, license, and permit counts from D1 (`business_service_areas`)
 * matching the exact hierarchy rules of worker/index.js (exact + parent county + child rollup)
 * and writes places/counts.json so Astro renders real database counts statically into every place page.
 */
import { globSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { openDb } from './db.mjs'

const ROOT = resolve(import.meta.dirname, '../..')
const NYC_BOROUGHS = new Set(['ny/bronx', 'ny/kings', 'ny/new-york', 'ny/queens', 'ny/richmond'])

function run() {
  const { db } = openDb()

  // Load all place paths in the repo (states, counties, cities/towns/villages)
  const placePaths = globSync('places/**/index.md', { cwd: ROOT })
    .map(p => p.replace(/^places\//, '').replace(/\/index\.md$/, ''))
    .sort()

  // Load all service-area edges + precomputed business counts & trades in memory for fast exact rollups
  const bizStats = new Map()
  for (const r of db.prepare(`SELECT id, license_count, permit_count, trades_json FROM businesses`).all()) {
    let trades = []
    try { trades = JSON.parse(r.trades_json || '[]') } catch {}
    bizStats.set(r.id, { licenses: r.license_count, permits: r.permit_count, trades })
  }

  // Group business_ids by exact jurisdiction_path and basis
  const byExact = new Map()
  const byCountyLocal = new Map()
  const byStatewide = new Map()
  for (const r of db.prepare(`SELECT business_id, jurisdiction_path, basis FROM business_service_areas`).all()) {
    let set = byExact.get(r.jurisdiction_path)
    if (!set) { set = new Set(); byExact.set(r.jurisdiction_path, set) }
    set.add(r.business_id)
    if (r.basis === 'local_license' || r.basis === 'permit_activity' || r.basis === 'website_claim') {
      let cset = byCountyLocal.get(r.jurisdiction_path)
      if (!cset) { cset = new Set(); byCountyLocal.set(r.jurisdiction_path, cset) }
      cset.add(r.business_id)
    }
    if (r.basis === 'state_license') {
      let sset = byStatewide.get(r.jurisdiction_path)
      if (!sset) { sset = new Set(); byStatewide.set(r.jurisdiction_path, sset) }
      sset.add(r.business_id)
    }
  }

  const allBsaPaths = [...byExact.keys()]
  const counts = {}

  for (const place of placePaths) {
    const parts = place.split('/')
    const parentCounty = parts.length >= 3 ? `${parts[0]}/${parts[1]}` : null
    const matchedBiz = new Set()

    // 1. Exact match
    const exactSet = byExact.get(place)
    if (exactSet) for (const id of exactSet) matchedBiz.add(id)

    // 2. Child localities (e.g. "ny" rolls up "ny/westchester", "ny/erie/buffalo", etc.)
    const prefix = `${place}/`
    for (const jp of allBsaPaths) {
      if (jp.startsWith(prefix)) {
        for (const id of byExact.get(jp)) matchedBiz.add(id)
      }
    }

    // 3. Parent county coverage for cities/towns/villages (e.g. "ny/westchester" covers "ny/westchester/yonkers")
    if (parentCounty) {
      const pSet = byCountyLocal.get(parentCounty)
      if (pSet) for (const id of pSet) matchedBiz.add(id)
    }

    // 4. NYC 5 borough counties inherit NYC citywide DOB/DCWP licenses & permits
    if (NYC_BOROUGHS.has(place)) {
      const nycSet = byCountyLocal.get('ny/new-york-city')
      if (nycSet) for (const id of nycSet) matchedBiz.add(id)
    }

    const statePool = parts.length >= 2 ? (byStatewide.get(parts[0])?.size || 0) : 0
    if (matchedBiz.size === 0 && statePool === 0) continue

    let licenses = 0
    let permits = 0
    const tradeMap = new Map()
    for (const id of matchedBiz) {
      const st = bizStats.get(id)
      if (st) {
        licenses += st.licenses
        permits += st.permits
        for (const t of st.trades) {
          tradeMap.set(t, (tradeMap.get(t) || 0) + 1)
        }
      }
    }
    const trades = Object.fromEntries(
      [...tradeMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    )
    const entry = { businesses: matchedBiz.size, licenses, permits, trades }
    if (statePool > 0 && matchedBiz.size < 25) entry.statewide = statePool
    counts[place] = entry
  }

  const payload = {
    generated: new Date().toISOString().slice(0, 10),
    places: counts,
  }
  const outPath = join(ROOT, 'places/counts.json')
  writeFileSync(outPath, `${JSON.stringify(payload, null, 1)}\n`)
  console.log(`Wrote ${outPath}: ${Object.keys(counts).length} places with live database counts.`)
  for (const sample of ['ny', 'ny/new-york-city', 'ny/westchester', 'ny/westchester/yonkers', 'ny/putnam', 'ny/erie', 'ny/erie/buffalo', 'ny/ulster', 'ny/albany']) {
    if (counts[sample]) console.log(`  ${sample.padEnd(26)}`, JSON.stringify(counts[sample]))
  }
}

run()
