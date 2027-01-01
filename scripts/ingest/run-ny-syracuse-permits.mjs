#!/usr/bin/env node
/**
 * City of Syracuse, NY Construction & Trade Permits Ingestion
 * Uses Open Data Syracuse ArcGIS FeatureServer (`Permit_Requests/FeatureServer/0`)
 * via our reusable `arcgis.mjs` adapter, filtering out non-construction event/parking permits.
 */
import { openDb, syncStateSources } from './db.mjs'
import { runArcgisAdapter } from './adapters/arcgis.mjs'

const SYR_URL = 'https://services6.arcgis.com/bdPqSfflsdgFRVVM/arcgis/rest/services/Permit_Requests/FeatureServer/0'

const EXCLUDE_TYPE_RE = /(block party|liability waiver|parking meter|loading zone|sidewalk cafe|public assembly|parade|special event|encroachment|street closing|noise|film|vendor)/i

const COMPANY_HINT_RE = /\b(inc\.?|llc\.?|corp\.?|corporation|ltd\.?|co\.?|company|group|services?|construction|contracting|contractors?|electric|electrical|plumbing|heating|cooling|hvac|mechanical|roofing|builders?|fire|sprinkler|alarm|elevator|demolition|masonry|concrete|excavat|solar|energy|design|associates?|partners?|bros\.?|brothers|enterprises?|solutions?|systems?|supply|ironworks|properties|realty|development|management)\b|&/i

function msToIso(ms) {
  if (!ms || !Number.isFinite(Number(ms))) return null
  const d = new Date(Number(ms))
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10)
}

function inferTrade(type, desc) {
  const s = `${type || ''} ${desc || ''}`.toLowerCase()
  if (/electr|solar/.test(s)) return 'electrical'
  if (/hvac|mechanical|heat|furnace|boiler|a\/c|air cond/.test(s)) return 'hvac'
  if (/plumb/.test(s)) return 'plumbing'
  if (/sprinkler|fire alarm|fire protect/.test(s)) return 'fire-protection'
  if (/security alarm|low voltage|antenna|small cell/.test(s)) return 'low-voltage'
  if (/demolit/.test(s)) return 'demolition'
  if (/elevator/.test(s)) return 'elevator'
  if (/roof/.test(s)) return 'roofing'
  if (/site work|road cut|sidewalk|excavat/.test(s)) return 'excavation'
  return 'general'
}

function inferPropType(type) {
  const s = String(type || '').toLowerCase()
  if (/^res\.|residential|1-2 family|single family/.test(s)) return 'single_family'
  if (/^com\.|commercial/.test(s)) return 'commercial'
  return null
}

async function main() {
  const { db } = openDb()
  syncStateSources(db, 'ny')
  db.prepare(`UPDATE sources SET register_origin_id='ny-syracuse-permits' WHERE id='ny-onondaga-syracuse-building-permits'`).run()

  console.log('=== Ingesting Syracuse, NY Construction & Trade Permits ===')
  const out = await runArcgisAdapter(db, {
    sourceId: 'ny-onondaga-syracuse-building-permits',
    jurisdictionPath: 'ny/onondaga/syracuse',
    layerUrl: SYR_URL,
    where: '1=1',
    outFields: 'ObjectId,Permit_Number,Full_Address,Owner,Issue_Date,Permit_Type,Description_of_Work,LAT,LONG',
    oidField: 'ObjectId',
    recordsKind: 'permits',
    pageSize: 1000,
    maxRows: 60000,
    knownGaps: 'Open Data Syracuse Permit_Requests filtered to construction & trade permits (non-construction event/parking permits excluded). Note: Owner column mixes property owners and general contractors; only company-hinted names are matched to businesses.',
    mapAttributes: (a) => {
      if (!a.Permit_Number || !a.Permit_Type) return null
      if (EXCLUDE_TYPE_RE.test(a.Permit_Type)) return null
      const rawOwner = a.Owner ? String(a.Owner).replace(/\s+/g, ' ').trim() : null
      // Syracuse "Owner" column holds either a contractor company or a homeowner; only attribute to a business if it looks like a company (avoid polluting businesses with homeowners!)
      const isBiz = Boolean(rawOwner && COMPANY_HINT_RE.test(rawOwner))
      const lat = Number(a.LAT), lng = Number(a.LONG)
      const issued = msToIso(a.Issue_Date)
      return {
        permitNumber: String(a.Permit_Number).trim(),
        fullFilingNumber: String(a.Permit_Number).trim(),
        contractorName: isBiz ? rawOwner : null,
        isOwnerBuilder: !isBiz,
        permitType: String(a.Permit_Type).trim(),
        workDescription: a.Description_of_Work ? String(a.Description_of_Work).slice(0, 800) : null,
        siteAddress: a.Full_Address ? String(a.Full_Address).trim() : null,
        rawAddress: a.Full_Address ? String(a.Full_Address).trim() : null,
        city: 'Syracuse',
        status: 'issued',
        issuedOn: issued,
        originalIssuedOn: issued,
        eventType: 'issued',
        contractorRole: isBiz ? 'applicant_or_owner_company' : 'owner',
        tradeSlug: inferTrade(a.Permit_Type, a.Description_of_Work),
        geoConfidence: a.Full_Address ? 'address' : 'unknown',
        siteLat: Number.isFinite(lat) && lat > 42.5 && lat < 43.5 ? lat : null,
        siteLng: Number.isFinite(lng) && lng > -76.5 && lng < -75.5 ? lng : null,
        propertyType: inferPropType(a.Permit_Type),
      }
    },
  })
  console.log('Syracuse Permits Result:', out)
  db.close()
}

main().catch(err => { console.error(err); process.exit(1) })
