// Read-only pilot for Plan 08. Report aggregate diagnostics, never a public leaderboard.
import { globSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

const source = 'ny-new-york-city-building-permits'
const start = '2026-11-17'
const split = '2026-12-09'
const end = '2026-12-29'
const files = globSync('.wrangler/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite')
  .filter(file => !file.endsWith('/metadata.sqlite'))
const path = process.argv[2] || (files.length === 1 && files[0])
if (!path) throw Error('Pass the path to a local LegitCrews SQLite database')
const db = new DatabaseSync(path, { readOnly: true })

// Check the filing prefix against the original source before grouping by DOB job.
function readPermits() {
  const filings = new Map()
  for (const { payload_json } of db.prepare(`
    SELECT e.payload_json FROM extractions e JOIN observations o ON o.id = e.observation_id
    WHERE o.source_id = ? AND e.record_type = 'permit_record'
  `).iterate(source)) {
    const row = JSON.parse(payload_json)
    if (!row.issued_date || !row.work_permit) continue
    const prior = filings.get(row.work_permit)
    const license = String(row.applicant_license || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
    filings.set(row.work_permit, {
      filing: prior && prior.filing !== row.job_filing_number ? null : row.job_filing_number,
      license: prior && prior.license !== license ? null : license,
    })
  }
  const permits = []
  for (const row of db.prepare(`
    SELECT p.permit_number, p.issued_on, p.business_id, p.permit_type, l.normalized_license_number
    FROM permits p LEFT JOIN licenses l ON l.id = p.license_id AND l.business_id = p.business_id
    WHERE p.source_id = ? AND p.issued_on BETWEEN ? AND ?
      AND p.business_id IS NOT NULL AND p.is_owner_builder = 0
  `).iterate(source, start, end)) {
    const raw = filings.get(row.permit_number)
    if (!/^[BMQSX]\d{8}-[A-Z]\d$/.test(raw?.filing) || !row.permit_number.startsWith(raw.filing + '-')) continue
    permits.push({
      job: raw.filing.slice(0, 9), filing: raw.filing, date: row.issued_on,
      business: row.business_id, work: row.permit_type,
      exact: Boolean(raw.license && raw.license === row.normalized_license_number),
    })
  }
  return permits
}

function increment(map, key, by = 1) {
  map.set(key, (map.get(key) || 0) + by)
}

function group(rows, field = 'job') {
  const groups = new Map()
  for (const row of rows) {
    if (!groups.has(row[field])) groups.set(row[field], new Set())
    groups.get(row[field]).add(row.business)
  }
  return groups
}

function network(groups, weighted = false) {
  const graph = new Map()
  for (const members of groups.values()) {
    if (members.size < 2) continue
    for (const x of members) {
      if (!graph.has(x)) graph.set(x, new Map())
      for (const y of members) {
        if (x !== y) increment(graph.get(x), y, weighted ? 1 / (members.size - 1) : 1)
      }
    }
  }
  return graph
}

function pageRank(graph, weighted = false) {
  if (!graph.size) throw Error('No shared jobs in this sample')
  const ids = [...graph.keys()]
  let scores = new Map(ids.map(id => [id, 1 / ids.length]))
  for (let i = 0; i < 500; i++) {
    const next = new Map(ids.map(id => [id, 0.15 / ids.length]))
    for (const [x, neighbors] of graph) {
      const total = weighted ? [...neighbors.values()].reduce((a, b) => a + b, 0) : neighbors.size
      for (const [y, w] of neighbors) increment(next, y, 0.85 * scores.get(x) * (weighted ? w : 1) / total)
    }
    const change = ids.reduce((sum, id) => sum + Math.abs(next.get(id) - scores.get(id)), 0)
    scores = next
    if (change < 1e-12) return scores
  }
  throw Error('PageRank did not converge')
}

function summarize(rows, field = 'job') {
  const groups = group(rows, field)
  const graph = network(groups)
  const links = [...graph.values()].flatMap(neighbors => [...neighbors.values()])
  return {
    permits: rows.length, groups: groups.size, businesses: new Set(rows.map(row => row.business)).size,
    shared: [...groups.values()].filter(g => g.size > 1).length, connected: graph.size,
    pairs: links.length / 2, repeated: links.filter(count => count > 1).length / 2,
  }
}

function topWorkTypes(rows) {
  const scores = pageRank(network(group(rows)))
  const top = [...scores].sort((a, b) => b[1] - a[1]).slice(0, 10)
  const types = new Map()
  for (const [id] of top) {
    const work = new Map()
    for (const row of rows) if (row.business === id) increment(work, row.work)
    increment(types, [...work].sort((a, b) => b[1] - a[1])[0][0])
  }
  return Object.fromEntries(types)
}

// Compare the same early participants on jobs first seen in the later window.
function evaluate(rows) {
  const early = rows.filter(row => row.date < split)
  const past = group(early)
  const graph = network(past)
  const later = group(rows.filter(row => row.date >= split && !past.has(row.job)))
  const outcomes = network(later)
  const yes = [...graph.keys()].filter(id => outcomes.has(id))
  const no = [...graph.keys()].filter(id => !outcomes.has(id))
  if (!yes.length || !no.length) throw Error('Need both positive and negative examples')
  function auc(scores) {
    let wins = 0
    for (const a of yes) for (const b of no) {
      const diff = scores.get(a) - scores.get(b)
      wins += Math.abs(diff) < 1e-12 ? 0.5 : Number(diff > 0)
    }
    return Number((wins / (yes.length * no.length)).toFixed(3))
  }
  const volume = new Map()
  for (const row of early) increment(volume, row.business)
  return {
    participants: graph.size, appearedAgain: yes.length,
    pageRank: auc(pageRank(graph)), weightedPageRank: auc(pageRank(network(past, true), true)),
    distinctConnections: auc(new Map([...graph].map(([id, neighbors]) => [id, neighbors.size]))),
    permitCount: auc(volume),
  }
}

db.exec('BEGIN')
const rows = readPermits()
db.close()
console.log({ start, split, end })
console.table({ job: summarize(rows), filing: summarize(rows, 'filing'), exactLicense: summarize(rows.filter(r => r.exact)) })
console.log('Most frequent permit type for each of the top ten by PageRank', topWorkTypes(rows))
console.log('Later shared job prediction, ROC AUC', evaluate(rows))
