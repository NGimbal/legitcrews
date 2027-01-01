const format = number => Math.round(number).toLocaleString('en-US')

function formatDollars(n) {
  if (!Number.isFinite(n) || n <= 0) return '$0'
  if (n >= 1e9) return `$${(n / 1e9).toFixed(n >= 10e9 ? 1 : 2)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(n >= 100e6 ? 0 : 1)}M`
  if (n >= 1e3) return `$${Math.round(n / 1e3)}K`
  return `$${Math.round(n)}`
}

function formatCompact(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e4) return `${(n / 1e3).toFixed(0)}K`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return format(n)
}

function formatPct(pct, signed = true) {
  const rounded = Math.round(pct * 10) / 10
  const val = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1)
  return signed && rounded > 0 ? `+${val}%` : `${val}%`
}

// Normalize both legacy [year, units] and v2 [year, units, sf, mf, value] permit tuples
function normalizePermits(permits) {
  if (!permits?.length) return null
  return permits.map(row => ({
    year: row[0],
    units: row[1],
    sf: row.length >= 4 ? row[2] : row[1],
    mf: row.length >= 4 ? row[3] : 0,
    value: row.length >= 5 ? row[4] : 0,
  }))
}

function niceMax(max) {
  if (max <= 0) return 10
  const exp = Math.pow(10, Math.floor(Math.log10(max)))
  const frac = max / exp
  const nice = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 2.5 ? 2.5 : frac <= 5 ? 5 : 10
  return nice * exp
}

function escapeAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function trendSentence(name, rows) {
  const latest = rows.at(-1)
  const earlier = rows.slice(-6, -1).map(r => r.units)
  const average = earlier.length ? Math.round(earlier.reduce((sum, count) => sum + count, 0) / earlier.length) : 0
  const change = average > 0 ? Math.round((latest.units / average - 1) * 100) : 0
  const approved = `Local offices in ${name} approved ${format(latest.units)} new ${latest.units === 1 ? 'home' : 'homes'} in ${latest.year}`
  if (average < 20) return `${approved}. The area builds few new homes, so small changes move the numbers a lot.`
  if (Math.abs(change) < 5) return `${approved}, about the same as the average for the five years before.`
  return `${approved}, ${Math.abs(change)}% ${change > 0 ? 'above' : 'below'} the average for the five years before.`
}

// Chart 1: Bostock-style stacked bar chart (Single-family vs Multi-family housing starts)
function permitChart(name, rows) {
  const [width, height] = [640, 244]
  const [mTop, mRight, mBottom, mLeft] = [28, 12, 30, 48]
  const plotW = width - mLeft - mRight
  const plotH = height - mTop - mBottom
  const base = mTop + plotH
  const maxVal = niceMax(Math.max(...rows.map(r => r.units), 1))
  const ticks = [0, maxVal * 0.5, maxVal]
  const hasSplit = rows.some(r => r.mf > 0)
  const step = plotW / rows.length
  const barW = Math.min(44, step * 0.56)
  const peakIdx = rows.reduce((best, r, i) => (r.units > rows[best].units ? i : best), 0)

  const grid = ticks.map(t => {
    const y = base - (t / maxVal) * plotH
    return `<g class="axis-tick"><line x1="${mLeft}" x2="${width - mRight}" y1="${y}" y2="${y}" class="${t === 0 ? 'baseline' : 'gridline'}"/><text x="${mLeft - 8}" y="${y + 4}" text-anchor="end">${t === 0 ? '0' : formatCompact(t)}</text></g>`
  }).join('')

  const bars = rows.map((r, i) => {
    const x = mLeft + i * step + step / 2
    const totalH = r.units ? Math.max((r.units / maxVal) * plotH, 2) : 0
    const sfH = r.units ? (r.sf / r.units) * totalH : 0
    const mfH = totalH - sfH
    const isLast = i === rows.length - 1
    const showLabel = isLast || i === peakIdx
    const tip = hasSplit
      ? `${r.year}: ${format(r.units)} homes (${format(r.sf)} single-family, ${format(r.mf)} multi-family)${r.value ? ` · ${formatDollars(r.value)}` : ''}`
      : `${r.year}: ${format(r.units)} homes${r.value ? ` · ${formatDollars(r.value)}` : ''}`
    const label = showLabel ? `<text class="value" x="${x}" y="${base - totalH - 7}">${formatCompact(r.units)}</text>` : ''
    const mfRect = mfH > 0 ? `<rect class="bar bar-mf" x="${x - barW / 2}" y="${base - totalH}" width="${barW}" height="${mfH}" rx="1.5"/>` : ''
    const sfRect = sfH > 0 ? `<rect class="${isLast ? 'bar latest' : 'bar'}" x="${x - barW / 2}" y="${base - sfH}" width="${barW}" height="${sfH}" rx="1.5"/>` : ''
    return `<g class="chart-col" tabindex="0" data-tip="${escapeAttr(tip)}"><title>${escapeAttr(tip)}</title><rect class="hit" x="${mLeft + i * step}" y="${mTop - 16}" width="${step}" height="${plotH + 20}"/>${mfRect}${sfRect}${label}<text class="x-label" x="${x}" y="${base + 20}">${r.year}</text></g>`
  }).join('')

  const latest = rows.at(-1)
  const defaultReadout = hasSplit
    ? `${latest.year}: ${format(latest.units)} homes (${format(latest.sf)} SF · ${format(latest.mf)} MF)`
    : `${latest.year}: ${format(latest.units)} homes`
  const legend = hasSplit
    ? `<span class="chart-legend"><span><i class="swatch swatch-sf"></i>Single-family</span><span><i class="swatch swatch-mf"></i>Multi-family</span></span>`
    : ''

  return `<div class="chart-card" data-chart>
    <div class="chart-head">
      <div><h4>New housing units permitted</h4>${legend}</div>
      <output class="chart-readout" data-default="${escapeAttr(defaultReadout)}">${defaultReadout}</output>
    </div>
    <svg class="viz bars" viewBox="0 0 ${width} ${height}" role="img" aria-label="New homes approved each year in ${escapeAttr(name)}, ${rows[0].year} to ${latest.year}">${grid}${bars}</svg>
  </div>`
}

// Chart 2: Bostock-style area + line chart for Private Residential Construction Spend ($)
function spendChart(name, rows) {
  const withVal = rows.filter(r => r.value > 0)
  if (withVal.length < 2) return ''
  const [width, height] = [640, 224]
  const [mTop, mRight, mBottom, mLeft] = [28, 22, 30, 56]
  const plotW = width - mLeft - mRight
  const plotH = height - mTop - mBottom
  const base = mTop + plotH
  const maxVal = niceMax(Math.max(...rows.map(r => r.value), 1))
  const ticks = [0, maxVal * 0.5, maxVal]
  const stepX = rows.length > 1 ? plotW / (rows.length - 1) : plotW
  const peakIdx = rows.reduce((best, r, i) => (r.value > rows[best].value ? i : best), 0)

  const pts = rows.map((r, i) => ({
    ...r,
    x: mLeft + i * stepX,
    y: base - (r.value / maxVal) * plotH,
  }))

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L${pts.at(-1).x.toFixed(1)},${base} L${pts[0].x.toFixed(1)},${base} Z`

  const grid = ticks.map(t => {
    const y = base - (t / maxVal) * plotH
    return `<g class="axis-tick"><line x1="${mLeft}" x2="${width - mRight}" y1="${y}" y2="${y}" class="${t === 0 ? 'baseline' : 'gridline'}"/><text x="${mLeft - 8}" y="${y + 4}" text-anchor="end">${t === 0 ? '$0' : formatDollars(t)}</text></g>`
  }).join('')

  const hitW = Math.max(36, plotW / rows.length)
  const dots = pts.map((p, i) => {
    const isLast = i === pts.length - 1
    const showVal = i === 0 || isLast || i === peakIdx
    const avg = p.units > 0 ? ` · ${formatDollars(p.value / p.units)}/unit` : ''
    const tip = `${p.year}: ${formatDollars(p.value)} private housing spend${avg}`
    const label = showVal ? `<text class="value" x="${p.x}" y="${p.y - 10}">${formatDollars(p.value)}</text>` : ''
    return `<g class="chart-col" tabindex="0" data-tip="${escapeAttr(tip)}"><title>${escapeAttr(tip)}</title><rect class="hit" x="${p.x - hitW / 2}" y="${mTop - 16}" width="${hitW}" height="${plotH + 20}"/><line class="hover-rule" x1="${p.x}" x2="${p.x}" y1="${mTop}" y2="${base}"/><circle class="${isLast ? 'dot latest' : 'dot'}" cx="${p.x}" cy="${p.y}" r="${isLast ? 4.5 : 3.5}"/>${label}<text class="x-label" x="${p.x}" y="${base + 20}">${p.year}</text></g>`
  }).join('')

  const latest = rows.at(-1)
  const defaultReadout = `${latest.year}: ${formatDollars(latest.value)}${latest.units ? ` (${formatDollars(latest.value / latest.units)}/unit)` : ''}`

  return `<div class="chart-card" data-chart>
    <div class="chart-head">
      <h4>Private residential construction spend</h4>
      <output class="chart-readout" data-default="${escapeAttr(defaultReadout)}">${defaultReadout}</output>
    </div>
    <svg class="viz line-viz" viewBox="0 0 ${width} ${height}" role="img" aria-label="Private residential construction valuation in ${escapeAttr(name)}, ${rows[0].year} to ${latest.year}">${grid}<path class="area" d="${areaPath}"/><path class="line-primary" d="${linePath}"/>${dots}</svg>
  </div>`
}

// Chart 3: Bostock-style multi-series indexed line chart (FHFA HPI, base year = 100)
function hpiChart(name, localHpi, stateName, stateHpi, usHpi) {
  if (!localHpi || localHpi.length < 2) return ''
  const baseYear = localHpi[0][0]
  const indexSeries = pts => {
    if (!pts?.length) return null
    const map = new Map(pts)
    const baseVal = map.get(baseYear)
    if (!baseVal) return null
    return localHpi.map(([yr]) => {
      const v = map.get(yr)
      return v ? [yr, Math.round((v / baseVal) * 1000) / 10] : null
    }).filter(Boolean)
  }

  const localIdx = indexSeries(localHpi)
  const stateIdx = stateName ? indexSeries(stateHpi) : null
  const usIdx = indexSeries(usHpi)
  if (!localIdx || localIdx.length < 2) return ''

  const allVals = [...localIdx, ...(stateIdx ?? []), ...(usIdx ?? [])].map(([, v]) => v)
  const minVal = Math.floor(Math.min(95, ...allVals) / 10) * 10
  const maxVal = Math.ceil((Math.max(...allVals) + 5) / 10) * 10
  const span = Math.max(maxVal - minVal, 10)

  const [width, height] = [640, 232]
  const [mTop, mRight, mBottom, mLeft] = [24, 96, 30, 44]
  const plotW = width - mLeft - mRight
  const plotH = height - mTop - mBottom
  const base = mTop + plotH
  const years = localIdx.map(([yr]) => yr)
  const xFor = yr => mLeft + (years.indexOf(yr) / Math.max(years.length - 1, 1)) * plotW
  const yFor = val => base - ((val - minVal) / span) * plotH
  const pathFor = series => series.map(([yr, v], i) => `${i === 0 ? 'M' : 'L'}${xFor(yr).toFixed(1)},${yFor(v).toFixed(1)}`).join(' ')

  const midTick = Math.round((minVal + maxVal) / 2 / 5) * 5
  const ticks = [...new Set([minVal, 100, midTick, maxVal])].filter(t => t >= minVal && t <= maxVal).sort((a, b) => a - b)
  const grid = ticks.map(t => {
    const y = yFor(t)
    return `<g class="axis-tick"><line x1="${mLeft}" x2="${width - mRight}" y1="${y}" y2="${y}" class="${t === 100 ? 'baseline' : 'gridline'}"/><text x="${mLeft - 8}" y="${y + 4}" text-anchor="end">${t}</text></g>`
  }).join('')

  const endLabel = (series, label, cls, dy = 0) => {
    const [yr, v] = series.at(-1)
    const pct = formatPct(v - 100)
    return `<text class="end-label ${cls}" x="${xFor(yr) + 8}" y="${yFor(v) + 4 + dy}">${escapeAttr(label)} ${pct}</text>`
  }

  // Prevent overlapping end labels
  const lEnd = yFor(localIdx.at(-1)[1])
  const sEnd = stateIdx ? yFor(stateIdx.at(-1)[1]) : null
  const uEnd = usIdx ? yFor(usIdx.at(-1)[1]) : null
  const sDy = sEnd !== null && Math.abs(sEnd - lEnd) < 13 ? (sEnd >= lEnd ? 11 : -11) : 0
  const uDy = uEnd !== null && (Math.abs(uEnd - lEnd) < 13 || (sEnd !== null && Math.abs(uEnd - (sEnd + sDy)) < 13)) ? 13 : 0

  const stateMap = new Map(stateIdx ?? [])
  const usMap = new Map(usIdx ?? [])
  const hitW = Math.max(36, plotW / years.length)
  const cols = localIdx.map(([yr, v], i) => {
    const x = xFor(yr)
    const y = yFor(v)
    const isLast = i === localIdx.length - 1
    const parts = [`${yr}: ${name} ${formatPct(v - 100)}`]
    if (stateMap.has(yr)) parts.push(`${stateName} ${formatPct(stateMap.get(yr) - 100)}`)
    if (usMap.has(yr)) parts.push(`U.S. ${formatPct(usMap.get(yr) - 100)}`)
    const tip = parts.join(' · ')
    return `<g class="chart-col" tabindex="0" data-tip="${escapeAttr(tip)}"><title>${escapeAttr(tip)}</title><rect class="hit" x="${x - hitW / 2}" y="${mTop - 12}" width="${hitW}" height="${plotH + 16}"/><line class="hover-rule" x1="${x}" x2="${x}" y1="${mTop}" y2="${base}"/><circle class="${isLast ? 'dot latest' : 'dot'}" cx="${x}" cy="${y}" r="${isLast ? 4.5 : 3}"/><text class="x-label" x="${x}" y="${base + 20}">${yr}</text></g>`
  }).join('')

  const latestChange = formatPct(localIdx.at(-1)[1] - 100)
  const defaultReadout = `${baseYear}–${years.at(-1)}: ${latestChange} (${baseYear} = 100)`

  return `<div class="chart-card" data-chart>
    <div class="chart-head">
      <div><h4>Home price index (${baseYear} = 100)</h4><span class="chart-legend"><span><i class="swatch swatch-sf"></i>${escapeAttr(name)}</span>${stateIdx ? `<span><i class="swatch swatch-state"></i>${escapeAttr(stateName)}</span>` : ''}${usIdx ? `<span><i class="swatch swatch-us"></i>U.S.</span>` : ''}</span></div>
      <output class="chart-readout" data-default="${escapeAttr(defaultReadout)}">${defaultReadout}</output>
    </div>
    <svg class="viz line-viz" viewBox="0 0 ${width} ${height}" role="img" aria-label="Home price index trajectory for ${escapeAttr(name)}, ${baseYear} to ${years.at(-1)}">${grid}${usIdx ? `<path class="line-us" d="${pathFor(usIdx)}"/>${endLabel(usIdx, 'U.S.', 'end-us', uDy)}` : ''}${stateIdx ? `<path class="line-state" d="${pathFor(stateIdx)}"/>${endLabel(stateIdx, stateName, 'end-state', sDy)}` : ''}<path class="line-primary" d="${pathFor(localIdx)}"/>${endLabel(localIdx, 'Local', 'end-primary')}${cols}</svg>
  </div>`
}

function kpiStrip(name, rows, localHpi, data) {
  const cards = []
  if (rows?.length) {
    const latest = rows.at(-1)
    const earlier = rows.slice(-6, -1).map(r => r.units)
    const avg = earlier.length ? earlier.reduce((s, c) => s + c, 0) / earlier.length : 0
    const delta = avg >= 10 ? formatPct((latest.units / avg - 1) * 100) : null
    const sfPct = latest.units > 0 ? Math.round((latest.sf / latest.units) * 100) : 0
    cards.push(`<div class="kpi"><span class="kpi-label">New homes (${latest.year})</span><strong class="kpi-value">${format(latest.units)}</strong><span class="kpi-sub">${delta ? `${delta} vs. 5-yr avg` : `${sfPct}% single-family`}</span></div>`)

    const totalSpend = rows.reduce((s, r) => s + r.value, 0)
    if (latest.value > 0) {
      cards.push(`<div class="kpi"><span class="kpi-label">Private housing spend (${latest.year})</span><strong class="kpi-value">${formatDollars(latest.value)}</strong><span class="kpi-sub">${formatDollars(totalSpend)} over ${rows.length} yrs</span></div>`)
    }
  }
  if (localHpi?.length >= 2) {
    const pct = ((localHpi.at(-1)[1] / localHpi[0][1]) - 1) * 100
    cards.push(`<div class="kpi"><span class="kpi-label">Home prices (${localHpi[0][0]}–${localHpi.at(-1)[0]})</span><strong class="kpi-value">${formatPct(pct)}</strong><span class="kpi-sub">FHFA repeat-sales index</span></div>`)
  }
  if (data.medianRent > 0) {
    const rentDelta = data.rent?.length >= 2 ? ` (${formatPct(((data.rent.at(-1)[1] / data.rent[0][1]) - 1) * 100)} 5-yr)` : ''
    cards.push(`<div class="kpi"><span class="kpi-label">Median gross rent</span><strong class="kpi-value">$${format(data.medianRent)}/mo</strong><span class="kpi-sub">ACS 5-yr${rentDelta}</span></div>`)
  } else if (rows?.length && rows.at(-1).units > 0 && rows.at(-1).value > 0) {
    const latest = rows.at(-1)
    cards.push(`<div class="kpi"><span class="kpi-label">Avg. spend per new home</span><strong class="kpi-value">${formatDollars(latest.value / latest.units)}</strong><span class="kpi-sub">${latest.year} permit valuation</span></div>`)
  }
  return cards.length ? `<div class="market-kpis">${cards.join('')}</div>` : ''
}

export function marketInsights(name, homesYear, data, context = {}) {
  if (!data) return ''
  const { medianYearBuilt, homes, homesBefore1940, permits: rawPermits, hpi } = data
  const rows = normalizePermits(rawPermits)
  const oldShare = homes > 0 ? Math.round((homesBefore1940 / homes) * 100) : 0
  const ageKnown = medianYearBuilt > 0 && homes > 0
  const hasHpi = hpi?.length >= 2

  if (!rows && !ageKnown && !hasHpi) return ''

  const kpis = kpiStrip(name, rows, hpi, data)

  const age = ageKnown
    ? `<div class="insight"><h3>The typical home dates from ${medianYearBuilt}</h3><p>About ${oldShare}% of homes in ${name} went up before 1940. ${oldShare >= 25 ? 'Ask contractors about their experience with old wiring, plumbing and plaster.' : 'Tell contractors the age of your home when you ask for a quote.'}${data.ownerOccupiedPct ? ` Roughly ${Math.round(data.ownerOccupiedPct)}% of occupied homes are owner-occupied.` : ''}</p></div>`
    : ''

  const building = rows ? (() => {
    const hasVal = rows.some(r => r.value > 0)
    const tableRows = rows.map(r => `<tr><td>${r.year}</td><td>${format(r.units)}</td>${hasVal ? `<td>${format(r.sf)}</td><td>${format(r.mf)}</td><td>${formatDollars(r.value)}</td>` : ''}</tr>`).join('')
    return `<div class="insight"><h3>New homes approved each year</h3><p>${trendSentence(name, rows)}</p><div class="viz-grid">${permitChart(name, rows)}${spendChart(name, rows)}</div><details><summary>Show the numbers</summary><table><thead><tr><th>Year</th><th>Homes approved</th>${hasVal ? '<th>Single-family</th><th>Multi-family</th><th>Valuation</th>' : ''}</tr></thead><tbody>${tableRows}</tbody></table></details></div>`
  })() : ''

  const prices = hasHpi ? (() => {
    const pct = ((hpi.at(-1)[1] / hpi[0][1]) - 1) * 100
    const usHpi = context.nationalData?.hpi
    const usPct = usHpi?.length >= 2 ? ((usHpi.at(-1)[1] / usHpi[0][1]) - 1) * 100 : null
    const compare = usPct !== null
      ? (Math.abs(pct - usPct) < 3 ? `, tracking the U.S. pace (${formatPct(usPct)}).` : `, ${pct > usPct ? 'outpacing' : 'trailing'} the U.S. average (${formatPct(usPct)}).`)
      : '.'
    const hpiRows = hpi.map(([yr, v]) => `<tr><td>${yr}</td><td>${v.toFixed(1)}</td><td>${formatPct(((v / hpi[0][1]) - 1) * 100)}</td></tr>`).join('')
    return `<div class="insight"><h3>Home price strength (${hpi[0][0]}–${hpi.at(-1)[0]})</h3><p>Repeat-sales home prices in ${name} moved ${formatPct(pct)} from ${hpi[0][0]} to ${hpi.at(-1)[0]}${compare}</p>${hpiChart(name, hpi, context.stateName, context.stateData?.hpi, usHpi)}<details><summary>Show the index values</summary><table><thead><tr><th>Year</th><th>FHFA HPI</th><th>Since ${hpi[0][0]}</th></tr></thead><tbody>${hpiRows}</tbody></table></details></div>`
  })() : ''

  const fredLink = context.fips
    ? `<a href="https://fred.stlouisfed.org/series/ATNHPIUS${context.fips}A">FRED county HPI</a>`
    : context.stateCode
      ? `<a href="https://fred.stlouisfed.org/series/${context.stateCode.toUpperCase()}STHPI">FRED state HPI</a>`
      : `<a href="https://fred.stlouisfed.org/series/TLRESCONS">FRED residential spend</a>`

  const sourceParts = [
    rows && `<a href="https://www.census.gov/construction/bps/">U.S. Census Building Permits Survey</a>`,
    hasHpi && `<a href="https://www.fhfa.gov/data/hpi">FHFA House Price Index</a> (${fredLink})`,
    ageKnown && `<a href="https://www.census.gov/programs-surveys/acs">American Community Survey</a> (${homesYear - 4} to ${homesYear})`,
  ].filter(Boolean)

  return `${kpis}${age}${building}${prices}<p class="date">Sources: ${sourceParts.join(' · ')} · <a href="https://fred.stlouisfed.org/series/TLRESCONS">FRED private residential construction</a>.</p>`
}
