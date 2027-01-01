/**
 * Reusable Socrata Open Data Adapter (Licenses & Permits)
 * Paginates any Socrata SODA 2.x JSON endpoint with total-count verification & Plan 09 source_coverage tracking.
 */
import { ingestNormalizedLicenses, ingestNormalizedPermits, recordSourceCoverage } from '../pipeline.mjs'

const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'

export async function runSocrataAdapter(db, {
  sourceId,
  jurisdictionPath,
  baseUrl,
  where = '',
  order = ':id',
  recordsKind = 'licenses',
  pageSize = 5000,
  maxRows = 100000,
  mapRow,
}) {
  const sep = baseUrl.includes('?') ? '&' : '?'
  const whereParam = where ? `&$where=${encodeURIComponent(where)}` : ''

  // Fetch exact source total for Plan 09 coverage verification
  let sourceTotalRows = null
  try {
    const cRes = await fetch(`${baseUrl}${sep}$select=count(*)${whereParam}`, { headers: { 'User-Agent': UA } })
    if (cRes.ok) {
      const cj = await cRes.json()
      sourceTotalRows = Number(cj?.[0]?.count ?? cj?.[0]?.COUNT ?? null) || null
    }
  } catch {}

  const allMapped = []
  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const limit = Math.min(pageSize, maxRows - offset)
    const url = `${baseUrl}${sep}$limit=${limit}&$offset=${offset}&$order=${encodeURIComponent(order)}${whereParam}`
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (!res.ok) throw new Error(`Socrata HTTP ${res.status} for ${sourceId} at offset ${offset}`)
    const rows = await res.json()
    if (!Array.isArray(rows) || !rows.length) break
    for (let i = 0; i < rows.length; i++) {
      const mapped = mapRow(rows[i], offset + i)
      if (mapped) allMapped.push({ ...mapped, locator: { offset, row: i } })
    }
    if (rows.length < limit) break
  }

  const isComplete = sourceTotalRows !== null ? allMapped.length >= sourceTotalRows * 0.98 : allMapped.length < maxRows

  if (recordsKind === 'permits') {
    return ingestNormalizedPermits(db, {
      sourceId,
      jurisdictionPath,
      url: baseUrl,
      extractorName: 'socrata-adapter-v1',
      sourceTotalRows,
      isCompleteWindow: isComplete,
      records: allMapped,
    })
  }

  const out = ingestNormalizedLicenses(db, {
    sourceId,
    jurisdictionPath,
    url: baseUrl,
    extractorName: 'socrata-adapter-v1',
    records: allMapped,
  })
  recordSourceCoverage(db, {
    sourceId,
    jurisdictionPath,
    records: 'licenses',
    sourceTotalRows,
    ingestedRows: out.licenses,
    isCompleteWindow: isComplete,
  })
  return out
}
