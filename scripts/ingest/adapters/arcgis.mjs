/**
 * Reusable ArcGIS FeatureServer Adapter (Licenses & Permits)
 * Supports keyset pagination (`OBJECTID > lastOid`) to avoid timeouts on slow ArcGIS servers,
 * retries transient 502/503/504 responses, and routes through pipeline.mjs with Plan 07-11 coverage tracking.
 */
import { ingestNormalizedLicenses, ingestNormalizedPermits, recordSourceCoverage } from '../pipeline.mjs'

const UA = 'LegitCrewsIngest/1.0 (hello@legitcrews.com)'

async function fetchJsonWithRetry(url, attempts = 4) {
  let lastErr
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (data?.error) throw new Error(`ArcGIS error ${data.error.code}: ${data.error.message}`)
      return data
    } catch (err) {
      lastErr = err
      await new Promise(r => setTimeout(r, 1500 * (i + 1)))
    }
  }
  throw lastErr
}

export async function runArcgisAdapter(db, {
  sourceId,
  jurisdictionPath,
  layerUrl,
  where = '1=1',
  outFields = '*',
  oidField = 'OBJECTID',
  useKeyset = true,
  recordsKind = 'licenses',
  pageSize = 1000,
  maxRows = 100000,
  knownGaps = null,
  mapAttributes,
}) {
  const cleanLayer = layerUrl.replace(/\/$/, '')
  let sourceTotalRows = null
  try {
    const cData = await fetchJsonWithRetry(`${cleanLayer}/query?where=${encodeURIComponent(where)}&returnCountOnly=true&f=json`, 2)
    if (Number.isFinite(cData?.count)) sourceTotalRows = Number(cData.count)
  } catch {}

  const allMapped = []
  let lastOid = -1
  let totalFetched = 0

  for (let page = 0; totalFetched < maxRows; page++) {
    const limit = Math.min(pageSize, maxRows - totalFetched)
    const pageWhere = useKeyset && lastOid >= 0 ? `(${where}) AND ${oidField} > ${lastOid}` : where
    const params = new URLSearchParams({
      where: pageWhere,
      outFields: outFields === '*' ? '*' : (outFields.includes(oidField) ? outFields : `${oidField},${outFields}`),
      returnGeometry: 'false',
      resultRecordCount: String(limit),
      orderByFields: `${oidField} ASC`,
      f: 'json',
    })
    if (!useKeyset) params.set('resultOffset', String(totalFetched))

    const data = await fetchJsonWithRetry(`${cleanLayer}/query?${params.toString()}`, 4)
    const features = data?.features || []
    if (!features.length) break

    for (let i = 0; i < features.length; i++) {
      const attrs = features[i]?.attributes || {}
      const oid = Number(attrs[oidField] ?? attrs.OBJECTID ?? attrs.ObjectId ?? -1)
      if (Number.isFinite(oid) && oid > lastOid) lastOid = oid
      const mapped = mapAttributes(attrs, totalFetched + i)
      if (mapped) allMapped.push({ ...mapped, locator: { page, row: i, oid: oid >= 0 ? oid : null } })
    }
    totalFetched += features.length
    if (page % 5 === 0) console.log(`  [${sourceId}] fetched ${totalFetched} rows (mapped ${allMapped.length})...`)
    if (!data.exceededTransferLimit && features.length < limit) break
  }

  const isComplete = sourceTotalRows !== null ? totalFetched >= sourceTotalRows * 0.98 : totalFetched < maxRows

  if (recordsKind === 'permits') {
    return ingestNormalizedPermits(db, {
      sourceId,
      jurisdictionPath,
      url: cleanLayer,
      extractorName: 'arcgis-adapter-v1',
      sourceTotalRows: sourceTotalRows ?? totalFetched,
      isCompleteWindow: isComplete,
      knownGaps,
      records: allMapped,
    })
  }

  const out = ingestNormalizedLicenses(db, {
    sourceId,
    jurisdictionPath,
    url: cleanLayer,
    extractorName: 'arcgis-adapter-v1',
    records: allMapped,
  })
  recordSourceCoverage(db, {
    sourceId,
    jurisdictionPath,
    records: 'licenses',
    sourceTotalRows: sourceTotalRows ?? totalFetched,
    ingestedRows: out.licenses,
    isCompleteWindow: isComplete,
    knownGaps,
  })
  return out
}
