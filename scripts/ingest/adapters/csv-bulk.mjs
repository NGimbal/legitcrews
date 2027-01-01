/**
 * Reusable Bulk CSV / TSV Adapter (Statewide License & Permit Downloads)
 * Handles RFC 4180 quoted CSVs (including embedded newlines), skips unchanged files via SHA-256,
 * and ingests through pipeline.mjs with Plan 09 source_coverage tracking.
 */
import { readFileSync } from 'node:fs'
import { ingestNormalizedLicenses, ingestNormalizedPermits, recordSourceCoverage } from '../pipeline.mjs'

export function parseDelimited(text, delimiter = ',') {
  const rows = []
  let row = [], field = '', inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') inQuotes = false
      else field += ch
    } else {
      if (ch === '"') inQuotes = true
      else if (ch === delimiter) { row.push(field.trim()); field = '' }
      else if (ch === '\r') continue
      else if (ch === '\n') { row.push(field.trim()); if (row.some(Boolean)) rows.push(row); row = []; field = '' }
      else field += ch
    }
  }
  if (field.length || row.length) { row.push(field.trim()); if (row.some(Boolean)) rows.push(row) }
  return rows
}

export async function runCsvBulkAdapter(db, {
  sourceId,
  jurisdictionPath,
  url,
  filePath = null,
  delimiter = ',',
  recordsKind = 'licenses',
  mapRow,
}) {
  let rawText
  if (filePath) {
    rawText = readFileSync(filePath, 'utf8')
  } else {
    const res = await fetch(url, { headers: { 'User-Agent': 'LegitCrewsIngest/1.0 (hello@legitcrews.com)' } })
    if (!res.ok) throw new Error(`CSV HTTP ${res.status} for ${sourceId}`)
    rawText = await res.text()
  }

  const parsed = parseDelimited(rawText, delimiter)
  if (parsed.length < 2) return { licenses: 0, permits: 0 }
  const headers = parsed[0].map(h => h.replace(/^\uFEFF/, '').trim())
  const dataRows = parsed.slice(1)
  const records = []

  for (let i = 0; i < dataRows.length; i++) {
    const obj = {}
    for (let c = 0; c < headers.length; c++) obj[headers[c]] = dataRows[i][c] ?? ''
    const mapped = mapRow(obj, i)
    if (mapped) records.push({ ...mapped, locator: { row: i + 2 } })
  }

  if (recordsKind === 'permits') {
    return ingestNormalizedPermits(db, {
      sourceId,
      jurisdictionPath,
      url,
      contentType: 'text/csv',
      rawBuffer: Buffer.from(rawText, 'utf8'),
      extractorName: 'csv-bulk-adapter-v1',
      sourceTotalRows: dataRows.length,
      isCompleteWindow: 1,
      records,
    })
  }

  const out = ingestNormalizedLicenses(db, {
    sourceId,
    jurisdictionPath,
    url,
    contentType: 'text/csv',
    rawBuffer: Buffer.from(rawText, 'utf8'),
    extractorName: 'csv-bulk-adapter-v1',
    records,
  })
  recordSourceCoverage(db, {
    sourceId,
    jurisdictionPath,
    records: 'licenses',
    sourceTotalRows: dataRows.length,
    ingestedRows: out.licenses,
    isCompleteWindow: 1,
  })
  return out
}
