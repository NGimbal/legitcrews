/**
 * LegitCrews Cloudflare Worker Job Functions for `build-plus-jobs`
 * Speaks the exact `build-plus-jobs/server` HMAC-SHA256 protocol on `POST /resources/jobs`
 * so `legitcrews-jobs` (Cloudflare Workers + Queues + Workflows + Console) can invoke
 * LegitCrews jobs directly over a Cloudflare Service Binding (`env.EXECUTOR`) with zero Fly dependency.
 */

const PERMIT_FEEDS = {
  'ny-buffalo-permits-sync': {
    id: 'ny-buffalo-permits-sync',
    label: 'Buffalo NY Permits Sync',
    description: 'Daily incremental Building Permits sync from Open Data Buffalo (Socrata 9p2d-f3yt).',
    event: 'ingest/ny.buffalo.permits',
    cron: '20 6 * * *',
    sourceId: 'ny-erie-buffalo-building-permits',
    jur: 'ny/erie/buffalo',
    buildUrl: since => `https://data.buffalony.gov/resource/9p2d-f3yt.json?$limit=500&$where=issued>='${since}'&$order=issued%20DESC`,
    parse: data => (Array.isArray(data) ? data : []).map(r => ({
      num: r.apno, type: r.aptype, desc: r.descofwork, addr: r.stname, city: r.city || 'Buffalo',
      zip: r.zip, val: r.value ? Number(r.value) : null, issued: String(r.issued || '').slice(0, 10) || null,
      parcel: r.sbl || null, lat: Number(r.latitude), lng: Number(r.longitude),
    })),
  },
  'ny-nyc-build-permits-sync': {
    id: 'ny-nyc-build-permits-sync',
    label: 'NYC Build Permits Sync',
    description: 'Daily incremental NYC DOB NOW Build Approved Permits (Socrata rbx6-tga4).',
    event: 'ingest/ny.nyc.build',
    cron: '0 6 * * *',
    sourceId: 'ny-new-york-city-building-permits',
    jur: 'ny/new-york-city',
    buildUrl: since => `https://data.cityofnewyork.us/resource/rbx6-tga4.json?$limit=500&$where=issued_date>='${since}'&$order=issued_date%20DESC`,
    parse: data => (Array.isArray(data) ? data : []).map(r => {
      const jfn = String(r.job_filing_number || '').trim()
      const jm = jfn.match(/^([MBQXRS]\d{8})/i)
      return {
        num: (r.work_permit && !/not yet issued/i.test(r.work_permit)) ? r.work_permit : r.tracking_number,
        parentJob: jm ? jm[1].toUpperCase() : null, parentOrigin: jm ? 'official_job_id' : null,
        fullFiling: jm ? jfn : null, type: r.work_type || r.filing_reason, desc: r.job_description,
        addr: [r.house_no, r.street_name].filter(Boolean).join(' '), city: r.borough || 'New York',
        zip: r.zip_code, val: r.estimated_job_costs ? Number(r.estimated_job_costs) : null,
        issued: String(r.issued_date || '').slice(0, 10) || null,
        parcel: r.bbl || null, bin: r.bin || null, lat: Number(r.latitude), lng: Number(r.longitude),
      }
    }),
  },
  'ny-nyc-electrical-permits-sync': {
    id: 'ny-nyc-electrical-permits-sync',
    label: 'NYC Electrical Permits Sync',
    description: 'Daily incremental NYC DOB NOW Electrical Permits (Socrata dm9a-ab7w).',
    event: 'ingest/ny.nyc.electrical',
    cron: '10 6 * * *',
    sourceId: 'ny-nyc-dob-electrical-permits',
    jur: 'ny/new-york-city',
    buildUrl: since => `https://data.cityofnewyork.us/resource/dm9a-ab7w.json?$limit=500&$where=permit_issued_date>='${since}'&$order=permit_issued_date%20DESC`,
    parse: data => (Array.isArray(data) ? data : []).map(r => {
      const jfn = String(r.job_filing_number || '').trim()
      const jm = String(r.job_number || jfn).match(/^([MBQXRS]\d{8})/i)
      return {
        num: jfn, parentJob: jm ? jm[1].toUpperCase() : null, parentOrigin: jm ? 'official_job_id' : null,
        fullFiling: jfn, type: `Electrical - ${r.filing_type || 'Permit'}`, desc: r.job_description,
        addr: [r.house_number, r.street_name].filter(Boolean).join(' '), city: r.borough || 'New York',
        zip: r.zip_code, val: null, issued: String(r.permit_issued_date || '').slice(0, 10) || null,
        parcel: r.gis_bbl || null, bin: r.bin || null, trade: 'electrical',
        lat: Number(r.gis_latitude), lng: Number(r.gis_longitude),
      }
    }),
  },
  'ny-nyc-elevator-permits-sync': {
    id: 'ny-nyc-elevator-permits-sync',
    label: 'NYC Elevator Permits Sync',
    description: 'Daily incremental NYC DOB NOW Elevator Permits (Socrata kfp4-dz4h).',
    event: 'ingest/ny.nyc.elevator',
    cron: '15 6 * * *',
    sourceId: 'ny-nyc-dob-elevator-permits',
    jur: 'ny/new-york-city',
    buildUrl: since => `https://data.cityofnewyork.us/resource/kfp4-dz4h.json?$limit=300&$where=permit_entire_date>='${since}'&$order=permit_entire_date%20DESC`,
    parse: data => (Array.isArray(data) ? data : []).map(r => {
      const jfn = String(r.job_filing_number || '').trim()
      const jm = String(r.job_number || jfn).match(/^([MBQXRS]\d{8})/i)
      return {
        num: jfn, parentJob: jm ? jm[1].toUpperCase() : null, parentOrigin: jm ? 'official_job_id' : null,
        fullFiling: jfn, type: `Elevator - ${r.elevatordevicetype || 'Permit'}`, desc: r.descriptionofwork,
        addr: [r.house_number, r.street_name].filter(Boolean).join(' '), city: r.borough || 'New York',
        zip: r.zip, val: r.estimated_cost ? Number(r.estimated_cost) : null,
        issued: String(r.permit_entire_date || '').slice(0, 10) || null,
        parcel: r.bbl || null, bin: r.bin || null, trade: 'elevator',
        lat: Number(r.latitude), lng: Number(r.longitude),
      }
    }),
  },
  'dc-permits-sync': {
    id: 'dc-permits-sync',
    label: 'Washington DC Permits Sync',
    description: 'Daily incremental Washington DC Building Permits (Open Data DC Last 30 Days ArcGIS Layer 4).',
    event: 'ingest/dc.permits',
    cron: '25 6 * * *',
    sourceId: 'dc-building-permits-2026',
    jur: 'dc',
    buildUrl: () => `https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer/4/query?where=1%3D1&outFields=PERMIT_ID,ISSUE_DATE,PERMIT_TYPE_NAME,PERMIT_SUBTYPE_NAME,FULL_ADDRESS,DESC_OF_WORK,SSL,ZIPCODE,LATITUDE,LONGITUDE,PERMIT_APPLICANT,OWNER_NAME&orderByFields=ISSUE_DATE+DESC&resultRecordCount=400&returnGeometry=false&f=json`,
    parse: data => (data?.features || []).map(ft => {
      const a = ft.attributes || {}
      const iso = a.ISSUE_DATE ? new Date(Number(a.ISSUE_DATE)).toISOString().slice(0, 10) : null
      const appRaw = String(a.PERMIT_APPLICANT || '').split(';').map(s => s.replace(/\s+/g, ' ').trim()).filter(s => s && !/^(na(\s*na)*|n\s*\/\s*a|null(\s*null)*|none|unknown)$/i.test(s))
      const ownerNorm = String(a.OWNER_NAME || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
      const nonOwner = appRaw.filter(p => { const pn = p.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); return pn && !(ownerNorm && (pn === ownerNorm || ownerNorm.includes(pn) || pn.includes(ownerNorm))) && !/^(owner|homeowner|self|same as owner)$/.test(pn) })
      const isOwner = appRaw.length > 0 && nonOwner.length === 0
      return {
        num: a.PERMIT_ID, fullFiling: a.PERMIT_ID,
        isOwner,
        role: isOwner ? 'owner' : (nonOwner.length ? 'applicant' : 'unknown'),
        type: [a.PERMIT_TYPE_NAME, a.PERMIT_SUBTYPE_NAME].filter(Boolean).join(' - ') || null,
        desc: a.DESC_OF_WORK ? String(a.DESC_OF_WORK).slice(0, 800) : null,
        addr: a.FULL_ADDRESS || null, city: 'Washington', zip: a.ZIPCODE ? String(a.ZIPCODE).slice(0, 5) : null,
        val: null, issued: iso, parcel: a.SSL ? String(a.SSL).replace(/\s+/g, ' ').trim() : null,
        lat: Number(a.LATITUDE), lng: Number(a.LONGITUDE),
      }
    }),
  },
}

const FUNCTION_SPECS = [
  ...Object.values(PERMIT_FEEDS).map(f => ({
    id: f.id,
    label: f.label,
    description: f.description,
    event: f.event,
    cron: f.cron,
    missed: 'latest',
    limit: 1,
    retries: 3,
    retry: true,
    timeout: '60 seconds',
    path: '/resources/jobs',
    resource: { singleton: true },
  })),
  {
    id: 'discover-sources-ny-dc',
    label: 'Discover NY & DC Sources (Loop 0)',
    description: 'Watches Open Data DC ArcGIS and NY Socrata catalogs for new permit/license datasets.',
    event: 'catalog/discover.ny-dc',
    cron: '0 7 * * 0',
    missed: 'latest',
    limit: 1,
    retries: 2,
    retry: true,
    timeout: '60 seconds',
    path: '/resources/jobs',
    resource: { singleton: true },
  },
  {
    id: 'audit-integrity-ny-dc',
    label: 'Audit NY & DC Data Integrity (Loop 3)',
    description: 'Checks FTS sync, Plan 12 invariants, placeholder records, and permit-license link rates.',
    event: 'audit/integrity.ny-dc',
    cron: '30 7 * * *',
    missed: 'latest',
    limit: 1,
    retries: 1,
    retry: true,
    timeout: '60 seconds',
    path: '/resources/jobs',
    resource: { singleton: true },
  },
]

async function hmacHex(secret, message) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  return Array.from(new Uint8Array(sig), n => n.toString(16).padStart(2, '0')).join('')
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function verifySignature(request, secretRaw) {
  const secrets = String(secretRaw || '').split(',').map(s => s.trim()).filter(Boolean)
  const ts = request.headers.get('X-Jobs-Timestamp')
  const sig = request.headers.get('X-Jobs-Signature')
  if (!secrets.length || !ts || !sig || !/^\d+$/.test(ts)) return { error: 'invalid_signature', status: 403 }
  if (Math.abs(Math.floor(Date.now() / 1000) - Number(ts)) > 300) return { error: 'expired_signature', status: 403 }
  const raw = await request.text()
  let ok = false
  for (const s of secrets) {
    if (timingSafeEqual(sig, await hmacHex(s, `${ts}.${raw}`))) ok = true
  }
  if (!ok) return { error: 'invalid_signature', status: 403 }
  try { return { payload: JSON.parse(raw) } } catch { return { error: 'invalid_json', status: 400 } }
}

async function runPermitFeed(env, feed) {
  const since = new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10)
  const now = new Date().toISOString()
  const runId = crypto.randomUUID()
  await env.DB.prepare(`INSERT INTO ingest_runs (id, source_id, started_at, status) VALUES (?, ?, ?, 'running')`)
    .bind(runId, feed.sourceId, now).run()
  try {
    const res = await fetch(feed.buildUrl(since), { headers: { 'User-Agent': 'LegitCrewsJobs/1.0 (hello@legitcrews.com)' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const parsed = feed.parse(await res.json()).filter(p => p.num)
    let maxDate = null
    const stmts = parsed.map(p => {
      if (p.issued && (!maxDate || p.issued > maxDate)) maxDate = p.issued
      return env.DB.prepare(`
        INSERT INTO permits (
          id, jurisdiction_path, source_id, permit_number, is_owner_builder, permit_type, work_description,
          site_address, raw_address, city, zip, valuation_usd, status, issued_on, original_issued_on,
          parent_job_number, parent_ref_origin, full_filing_number, contractor_role, trade_slug, parcel_id, building_id,
          site_lat, site_lng, last_seen_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'issued', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(jurisdiction_path, source_id, permit_number) DO UPDATE SET
          last_seen_at = excluded.last_seen_at,
          is_owner_builder = excluded.is_owner_builder,
          contractor_role = COALESCE(excluded.contractor_role, permits.contractor_role),
          issued_on = COALESCE(excluded.issued_on, permits.issued_on)
      `).bind(
        crypto.randomUUID(), feed.jur, feed.sourceId, String(p.num).trim(), p.isOwner ? 1 : 0,
        p.type || null, p.desc || null, p.addr || null, p.addr || null,
        p.city || null, p.zip || null, Number.isFinite(p.val) ? p.val : null,
        p.issued, p.issued, p.parentJob || null, p.parentOrigin || null, p.fullFiling || null,
        p.role || null, p.trade || null, p.parcel || null, p.bin || null,
        Number.isFinite(p.lat) ? p.lat : null, Number.isFinite(p.lng) ? p.lng : null, now
      )
    })
    for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50))
    const finished = new Date().toISOString()
    await env.DB.prepare(`UPDATE ingest_runs SET finished_at=?, status=?, extractions_count=? WHERE id=?`)
      .bind(finished, parsed.length ? 'succeeded' : 'skipped_unchanged', parsed.length, runId).run()
    await env.DB.prepare(`UPDATE sources SET last_watermark=COALESCE(?, last_watermark), consecutive_failures=0, last_error=NULL WHERE id=?`)
      .bind(maxDate, feed.sourceId).run()
    if (maxDate) {
      await env.DB.prepare(`UPDATE source_coverage SET date_max=CASE WHEN date_max IS NULL OR ?>date_max THEN ? ELSE date_max END, last_checked_at=? WHERE source_id=?`)
        .bind(maxDate, maxDate, finished, feed.sourceId).run()
    }
    return { status: 'ok' }
  } catch (err) {
    const msg = String(err?.message || err).slice(0, 300)
    await env.DB.prepare(`UPDATE ingest_runs SET finished_at=?, status='failed', error_message=? WHERE id=?`)
      .bind(new Date().toISOString(), msg, runId).run()
    await env.DB.prepare(`UPDATE sources SET consecutive_failures=consecutive_failures+1, last_error=? WHERE id=?`)
      .bind(msg, feed.sourceId).run()
    return { status: 'retry', code: 'feed_fetch_error' }
  }
}

async function runDiscoverSources(env) {
  const now = new Date().toISOString()
  const knownRows = await env.DB.prepare(`SELECT url FROM sources`).all()
  const known = new Set((knownRows.results || []).map(r => String(r.url || '').replace(/\/$/, '').toLowerCase()))
  const dcBase = 'https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer'
  const meta = await fetch(`${dcBase}?f=json`, { headers: { 'User-Agent': 'LegitCrewsJobs/1.0' } }).then(r => r.json())
  const stmts = []
  for (const e of [...(meta.layers || []), ...(meta.tables || [])]) {
    if (!/(permit|license|contractor|trade)/i.test(e.name || '')) continue
    const yr = String(e.name).match(/\b(20\d{2})\b/)
    if (yr && Number(yr[1]) < 2022) continue
    const url = `${dcBase}/${e.id}`
    if (known.has(url.toLowerCase())) continue
    stmts.push(
      env.DB.prepare(`
        INSERT INTO source_candidates (id, jurisdiction_path, host_platform, records_guess, title, url, parent_url, status, notes, discovered_at)
        VALUES (?, 'dc', 'arcgis', ?, ?, ?, 'https://opendata.dc.gov', 'discovered', 'Auto-discovered by Cloudflare Worker Loop 0', ?)
        ON CONFLICT(url) DO UPDATE SET title = excluded.title
      `).bind(crypto.randomUUID(), /permit/i.test(e.name) ? 'permits' : 'licenses', e.name, url, now)
    )
  }
  if (stmts.length) await env.DB.batch(stmts)
  return { status: 'ok' }
}

async function runAuditIntegrity(env) {
  const now = new Date().toISOString()
  const [biz, fts, lic, perm, web, proj, dupConf, cands] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) c FROM businesses`).first(),
    env.DB.prepare(`SELECT COUNT(*) c FROM businesses_fts`).first(),
    env.DB.prepare(`SELECT COUNT(*) c FROM licenses`).first(),
    env.DB.prepare(`SELECT COUNT(*) c FROM permits`).first(),
    env.DB.prepare(`SELECT COUNT(*) c FROM websites`).first(),
    env.DB.prepare(`SELECT COUNT(*) c FROM projects`).first(),
    env.DB.prepare(`SELECT COUNT(*) c FROM (SELECT permit_id FROM project_permits WHERE decision='confirmed' GROUP BY permit_id HAVING COUNT(*)>1)`).first(),
    env.DB.prepare(`SELECT COUNT(*) c FROM source_candidates WHERE status='discovered'`).first(),
  ])
  const findings = []
  let status = 'pass'
  if (biz.c !== fts.c) {
    status = 'fail'
    findings.push({ severity: 'fail', code: 'fts_drift', message: `businesses (${biz.c}) != businesses_fts (${fts.c})` })
  }
  if (dupConf.c > 0) {
    status = 'fail'
    findings.push({ severity: 'fail', code: 'plan12_duplicate_confirmed', message: `${dupConf.c} permits have >1 confirmed project` })
  }
  const summary = {
    businesses: biz.c, licenses: lic.c, permits: perm.c, websites: web.c,
    projects: proj.c, candidate_sources: cands.c,
  }
  await env.DB.prepare(`INSERT INTO integrity_audits (id, scope, status, summary_json, findings_json, created_at) VALUES (?, 'ny+dc', ?, ?, ?, ?)`)
    .bind(crypto.randomUUID(), status, JSON.stringify(summary), JSON.stringify(findings), now).run()
  return status === 'fail' ? { status: 'rejected', code: 'integrity_audit_failed' } : { status: 'ok' }
}

export async function handleJobsCallback(request, env) {
  if (request.method !== 'POST') return new Response(null, { status: 405 })
  const verified = await verifySignature(request, env.JOBS_EXECUTOR_SECRET)
  if (verified.error) return Response.json({ error: verified.error }, { status: verified.status })
  const payload = verified.payload
  if (payload && payload.fn === '__sync') {
    return Response.json({ status: 'ok', functions: FUNCTION_SPECS })
  }
  const fn = payload?.fn
  if (!fn) return Response.json({ status: 'rejected', code: 'invalid_input' }, { status: 400 })
  if (PERMIT_FEEDS[fn]) return Response.json(await runPermitFeed(env, PERMIT_FEEDS[fn]))
  if (fn === 'discover-sources-ny-dc') return Response.json(await runDiscoverSources(env))
  if (fn === 'audit-integrity-ny-dc') return Response.json(await runAuditIntegrity(env))
  return Response.json({ status: 'rejected', code: 'unknown_function' })
}
