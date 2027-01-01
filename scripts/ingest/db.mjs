import { createHash, randomUUID } from 'node:crypto'
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const ROOT = resolve(import.meta.dirname, '../..')

export function findLocalD1Path() {
  const wranglerDbs = globSync('.wrangler/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite', { cwd: ROOT })
  if (wranglerDbs.length > 0) return join(ROOT, wranglerDbs[0])
  const fallback = join(ROOT, 'data/legitcrews.sqlite')
  mkdirSync(dirname(fallback), { recursive: true })
  return fallback
}

export function openDb(dbPath = findLocalD1Path()) {
  const db = new DatabaseSync(dbPath)
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;')
  const sql = readFileSync(join(ROOT, 'migrations/0001_initial.sql'), 'utf8')
  db.exec(sql)
  return { db, dbPath }
}

export function sha256(bufOrStr) {
  return createHash('sha256').update(bufOrStr).digest('hex')
}

export function storeObservationBlob(rawBytes, ext = 'json') {
  const hash = sha256(rawBytes)
  const rel = join('data/observations', hash.slice(0, 2), `${hash}.${ext}`)
  const abs = join(ROOT, rel)
  mkdirSync(dirname(abs), { recursive: true })
  if (!existsSync(abs)) writeFileSync(abs, rawBytes)
  return { hash, storageUri: `file://${rel}`, byteSize: Buffer.byteLength(rawBytes) }
}

export function uuid() {
  return randomUUID()
}

export function normalizeName(s) {
  if (!s) return ''
  return s
    .toLowerCase()
    .replace(/\b(llc|l\.l\.c\.|inc|inc\.|corp|corp\.|corporation|co|co\.|ltd|ltd\.|company|pllc|lp|pc)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function normalizeLicense(s) {
  if (!s) return ''
  return String(s).toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function normalizePhone(s) {
  if (!s) return null
  const digits = String(s).replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('1')) return digits.slice(1)
  return digits.length === 10 ? digits : null
}

export function cleanDate(s) {
  if (!s) return null
  const m = String(s).match(/^(\d{4}-\d{2}-\d{2})/)
  if (m) return m[1]
  const m2 = String(s).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (m2) return `${m2[3]}-${m2[1].padStart(2, '0')}-${m2[2].padStart(2, '0')}`
  return null
}

export function parseSimpleYaml(text) {
  const out = {}
  let currentKey = null
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd()
    if (!line.trim() || line.trim().startsWith('#')) continue
    const arrM = line.match(/^\s+-\s+(.+)$/)
    if (arrM && currentKey) {
      if (!Array.isArray(out[currentKey])) out[currentKey] = []
      out[currentKey].push(arrM[1].trim().replace(/^["']|["']$/g, ''))
      continue
    }
    const kv = line.match(/^([a-z_]+):\s*(.*)$/)
    if (kv) {
      currentKey = kv[1]
      const val = kv[2].trim()
      if (val === '') out[currentKey] = []
      else if (val === 'true') out[currentKey] = true
      else if (val === 'false') out[currentKey] = false
      else out[currentKey] = val.replace(/^["']|["']$/g, '')
    }
  }
  return out
}

export function syncStateSources(db, stateCode) {
  const files = globSync(`places/${stateCode}/**/sources/*.yaml`, { cwd: ROOT }).sort()
  const now = new Date().toISOString()
  const upsert = db.prepare(`
    INSERT INTO sources (id, jurisdiction_path, name, records, trades_json, url, parent_url, format, schedule, access, checked, enabled, synced_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      jurisdiction_path=excluded.jurisdiction_path, name=excluded.name, records=excluded.records,
      trades_json=excluded.trades_json, url=excluded.url, parent_url=excluded.parent_url,
      format=excluded.format, schedule=excluded.schedule, access=excluded.access,
      checked=excluded.checked, enabled=excluded.enabled, synced_at=excluded.synced_at
  `)
  const synced = []
  for (const rel of files) {
    const y = parseSimpleYaml(readFileSync(join(ROOT, rel), 'utf8'))
    const jurisdictionPath = rel.replace(/^places\//, '').replace(/\/sources\/[^/]+\.yaml$/, '')
    const records = y.records || 'licenses'
    const enabled = y.enabled === true ? 1 : 0
    upsert.run(
      y.id, jurisdictionPath, y.name, records, JSON.stringify(y.trades || []),
      y.url, y.parent_url || null, y.format, y.schedule, y.access, y.checked, enabled, now,
    )
    synced.push({ ...y, jurisdictionPath, records, enabled: Boolean(enabled) })
  }
  return synced
}
