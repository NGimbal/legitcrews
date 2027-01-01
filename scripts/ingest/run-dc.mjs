/**
 * Washington, DC Ingestion Runner (Open Data DC / DLCP + DOB)
 * Uses the reusable ArcGIS FeatureServer adapter with Plan 07-11 provenance & coverage.
 *
 * Usage: node scripts/ingest/run-dc.mjs
 */
import { openDb, syncStateSources } from './db.mjs'
import { runArcgisAdapter } from './adapters/arcgis.mjs'
import { isPlaceholderName } from './pipeline.mjs'

function msToIso(ms) {
  if (!ms || !Number.isFinite(Number(ms))) return null
  const d = new Date(Number(ms))
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString().slice(0, 10)
}

function parseUsAddress(raw) {
  if (!raw) return { street: null, city: null, state: null, zip: null }
  const s = String(raw).trim()
  const parts = s.split(',').map(p => p.trim()).filter(Boolean)
  // Drop trailing country token ("USA" / "US") if present
  if (parts.length > 1 && /^(usa|us|united states)$/i.test(parts[parts.length - 1])) parts.pop()
  let state = null
  let zip = null
  let city = null
  let street = null
  // Handle "..., Washington, DC, 20002" (zip in last token, state in prev) OR "..., WASHINGTON, DC 20015"
  if (parts.length >= 2 && /^\d{5}(?:-\d{4})?$/.test(parts[parts.length - 1])) {
    zip = parts.pop().slice(0, 5)
  }
  if (parts.length >= 2) {
    const last = parts[parts.length - 1]
    const sm = last.match(/^([A-Z]{2})(?:\s+(\d{5})(?:-\d{4})?)?$/i)
    if (sm) {
      state = sm[1].toUpperCase()
      if (sm[2] && !zip) zip = sm[2]
      parts.pop()
    }
  }
  if (parts.length >= 2) {
    city = parts.pop()
    street = parts.join(', ')
  } else {
    street = parts[0] || null
  }
  if (!zip) {
    const zm = s.match(/\b(\d{5})(?:-\d{4})?\b/)
    if (zm) zip = zm[1]
  }
  return { street, city, state, zip }
}

function inferDcTrade(subtype, typeName, desc) {
  const s = `${subtype || ''} ${typeName || ''} ${desc || ''}`.toLowerCase()
  if (/plumb|gas/.test(s)) return 'plumbing'
  if (/electr|solar|photovoltaic|ev charger/.test(s)) return 'electrical'
  if (/mechan|hvac|heat pump|boiler|air condition|furnace/.test(s)) return 'hvac'
  if (/roof/.test(s)) return 'roofing'
  if (/demolit|raze/.test(s)) return 'demolition'
  if (/excavat|sheeting|shoring|foundation/.test(s)) return 'excavation'
  if (/fire|sprinkler|alarm/.test(s)) return 'fire-protection'
  if (/elevator|escalator/.test(s)) return 'elevator'
  if (/home improvement|alteration|repair|addition|construction|new building|deck|fence|garage/.test(s)) return 'general'
  return 'general'
}

function inferDcEventType(status, desc, subtype) {
  const st = String(status || '').toLowerCase()
  const d = `${desc || ''} ${subtype || ''}`.toLowerCase()
  if (/cancel|void|withdraw|revok/.test(st)) return 'canceled'
  if (/\brenewal\b/.test(d)) return 'renewal'
  if (/\brevision\b|\bamendment\b|revision only/.test(d)) return 'amendment'
  if (/completed|final/.test(st)) return 'completed'
  return 'issued'
}

function extractParentJob(desc, permitId) {
  if (!desc) return null
  const m = String(desc).match(/(?:permit|job)\s*(?:number|no\.?|#)?\s*:?\s*([A-Z]\d{6,9})\b/i)
  if (m && m[1].toUpperCase() !== String(permitId || '').toUpperCase()) return m[1].toUpperCase()
  return null
}

export function extractContractorFromApplicant(applicant, owner) {
  if (!applicant || !String(applicant).trim()) return { name: null, isOwner: false }
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const ownerNorm = norm(owner)
  const parts = String(applicant).split(';').map(p => p.replace(/\s+/g, ' ').trim()).filter(Boolean)
  // DC pads missing companies as "NULL NULL; JOHN WILLIAMS" or "NA NA; ...". Skip the padding, keep the name.
  const unique = [...new Set(parts)].filter(p => !isPlaceholderName(p) || /^(owner|homeowner|self)$/i.test(p))
  if (parts.length && !unique.length) return { name: null, isOwner: false }
  const nonOwner = unique.filter(p => {
    const pn = norm(p)
    if (!pn) return false
    if (ownerNorm && (pn === ownerNorm || ownerNorm.includes(pn) || pn.includes(ownerNorm))) return false
    if (/^(owner|homeowner|self|same as owner)$/.test(pn)) return false
    return true
  })
  if (!nonOwner.length) return { name: null, isOwner: true }
  // Prefer a business-like name (LLC, INC, CORP, CO, SERVICES, CONTRACTING, etc.) if multiple people listed
  const bizLike = nonOwner.find(p => /\b(llc|inc|corp|ltd|co\.?|company|group|services|construction|contracting|plumbing|electric|mechanical|hvac|builders|roofing|associates|enterprises|solutions|partners)\b/i.test(p))
  return { name: bizLike || nonOwner[0], isOwner: false }
}

async function main() {
  const { db } = openDb()

  // 1. Sync DC sources from places/dc/sources/*.yaml and tag Plan 07 register_origin_id
  syncStateSources(db, 'dc')
  db.prepare(`UPDATE sources SET register_origin_id='dc-dlcp-bbl' WHERE id='dc-basic-business-licenses'`).run()
  db.prepare(`UPDATE sources SET register_origin_id='dc-dob-permits' WHERE id='dc-building-permits-2026'`).run()

  // 2. Ingest Active DC General Contractors & Home Improvement Contractors
  console.log('\n=== 1/2: Ingesting DC Basic Business Licenses (Active Contractors) ===')
  const bblOut = await runArcgisAdapter(db, {
    sourceId: 'dc-basic-business-licenses',
    jurisdictionPath: 'dc',
    layerUrl: 'https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer/0',
    where: "LICENSESTATUS = 'Active' AND BUSINESSACTIVITY IN ('General Contractor/Construction Manager (A, B, C,', 'Home Improvement Contractor')",
    outFields: 'OBJECTID,CUSTOMERNUMBER,LICENSESTATUS,LICENSETYPE,LICENSESTARTDATE,LICENSEENDDATE,INITIALISSUEDATE,BUSINESSACTIVITY,PREMISEADDRESS,BILLINGADDRESS,ENTITYNAME,ENTITYTRADENAME,ENTITYTYPE,BUSINESSOWNERFIRSTNAME,BUSINESSOWNERLASTNAME',
    recordsKind: 'licenses',
    pageSize: 1000,
    maxRows: 50000,
    knownGaps: 'Active General Contractors and Home Improvement Contractors from DLCP BBL. Trade-specific occupational licenses (Board of Industrial Trades: plumbing, electrical, HVAC) are maintained in a separate DLCP register.',
    mapAttributes: (a) => {
      const legalName = (a.ENTITYNAME || a.ENTITYTRADENAME || '').trim()
      if (!legalName || !a.CUSTOMERNUMBER) return null
      const dbaName = a.ENTITYTRADENAME && a.ENTITYTRADENAME.trim() !== legalName ? a.ENTITYTRADENAME.trim() : null
      const addr = parseUsAddress(a.PREMISEADDRESS || a.BILLINGADDRESS)
      const ownerName = [a.BUSINESSOWNERFIRSTNAME, a.BUSINESSOWNERLASTNAME].filter(Boolean).join(' ').trim() || null
      const isHic = /home improvement/i.test(a.BUSINESSACTIVITY || '')
      return {
        businessName: legalName,
        dbaNames: dbaName ? [dbaName] : [],
        contactName: ownerName,
        address: addr.street,
        city: addr.city || 'Washington',
        state: addr.state || 'DC',
        zip: addr.zip,
        licenseNumber: String(a.CUSTOMERNUMBER).trim(),
        licenseType: a.BUSINESSACTIVITY || 'General Contractor',
        trades: isHic ? ['home-improvement'] : ['general'],
        status: a.LICENSESTATUS || 'Active',
        issuedOn: msToIso(a.LICENSESTARTDATE || a.INITIALISSUEDATE),
        expiresOn: msToIso(a.LICENSEENDDATE),
        entityKind: /sole proprietor/i.test(a.ENTITYTYPE || '') ? 'individual' : 'company',
      }
    },
  })
  console.log('DC BBL Result:', bblOut)

  // 3. Ingest DC Building Permits 2026 (full year)
  console.log('\n=== 2/2: Ingesting DC Building Permits 2026 (DOB) ===')
  const permitOut = await runArcgisAdapter(db, {
    sourceId: 'dc-building-permits-2026',
    jurisdictionPath: 'dc',
    layerUrl: 'https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer/18',
    where: '1=1',
    outFields: 'OBJECTID,PERMIT_ID,ISSUE_DATE,PERMIT_TYPE_NAME,PERMIT_SUBTYPE_NAME,PERMIT_CATEGORY_NAME,APPLICATION_STATUS_NAME,FULL_ADDRESS,DESC_OF_WORK,SSL,MARADDRESSREPOSITORYID,ZONING,PERMIT_APPLICANT,OWNER_NAME,ZIPCODE,LATITUDE,LONGITUDE,WARD',
    recordsKind: 'permits',
    pageSize: 1000,
    maxRows: 80000,
    knownGaps: '2026 DC Building Permits from Open Data DC (layer 18). DC permit feed lists applicant/owner names without contractor license numbers; contractor links use normalized business name matching.',
    mapAttributes: (a) => {
      if (!a.PERMIT_ID) return null
      const { name: contractorName, isOwner } = extractContractorFromApplicant(a.PERMIT_APPLICANT, a.OWNER_NAME)
      const addr = parseUsAddress(a.FULL_ADDRESS)
      const parcelId = a.SSL ? String(a.SSL).replace(/\s+/g, ' ').trim() : null
      const lat = Number(a.LATITUDE)
      const lng = Number(a.LONGITUDE)
      const tradeSlug = inferDcTrade(a.PERMIT_SUBTYPE_NAME, a.PERMIT_TYPE_NAME, a.DESC_OF_WORK)
      const eventType = inferDcEventType(a.APPLICATION_STATUS_NAME, a.DESC_OF_WORK, a.PERMIT_SUBTYPE_NAME)
      const zoning = String(a.ZONING || '').toUpperCase()
      const propertyType = /^R[F\-0-9]/.test(zoning) ? 'residential' : /^(MU|D|C|NC)/.test(zoning) ? 'commercial' : /^(PDR|M)/.test(zoning) ? 'industrial' : null
      const parentJob = extractParentJob(a.DESC_OF_WORK, a.PERMIT_ID)
      const buildingId = a.MARADDRESSREPOSITORYID ? String(a.MARADDRESSREPOSITORYID).trim() : null
      return {
        permitNumber: String(a.PERMIT_ID).trim(),
        fullFilingNumber: String(a.PERMIT_ID).trim(),
        parentJobNumber: parentJob,
        parentRefOrigin: parentJob ? 'description_regex' : null,
        contractorName,
        isOwnerBuilder: isOwner,
        permitType: [a.PERMIT_TYPE_NAME, a.PERMIT_SUBTYPE_NAME].filter(Boolean).join(' - ') || null,
        workDescription: a.DESC_OF_WORK ? String(a.DESC_OF_WORK).slice(0, 1000) : null,
        siteAddress: addr.street || a.FULL_ADDRESS || null,
        rawAddress: a.FULL_ADDRESS || null,
        city: 'Washington',
        zip: a.ZIPCODE ? String(a.ZIPCODE).slice(0, 5) : addr.zip,
        status: a.APPLICATION_STATUS_NAME || 'issued',
        issuedOn: msToIso(a.ISSUE_DATE),
        originalIssuedOn: eventType === 'renewal' ? null : msToIso(a.ISSUE_DATE),
        eventType,
        contractorRole: isOwner ? 'owner' : (contractorName ? 'applicant' : 'unknown'),
        tradeSlug,
        parcelId,
        buildingId,
        siteKey: buildingId ? `dc-mar:${buildingId}` : (parcelId ? `dc-ssl:${parcelId}` : null),
        geoConfidence: buildingId ? 'building' : (parcelId ? 'parcel' : (addr.street ? 'address' : 'unknown')),
        siteLat: Number.isFinite(lat) && lat > 38 && lat < 40 ? lat : null,
        siteLng: Number.isFinite(lng) && lng > -78 && lng < -76 ? lng : null,
        propertyType,
      }
    },
  })
  console.log('DC Permits 2026 Result:', permitOut)
  db.close()
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  main().catch(err => { console.error(err); process.exit(1) })
}
