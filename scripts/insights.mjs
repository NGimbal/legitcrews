const format = number => number.toLocaleString('en-US')

function trendSentence(name, permits) {
  const [year, units] = permits.at(-1)
  const earlier = permits.slice(-6, -1).map(([, count]) => count)
  const average = Math.round(earlier.reduce((sum, count) => sum + count, 0) / earlier.length)
  const change = Math.round((units / average - 1) * 100)
  const approved = `Local offices in ${name} County approved ${format(units)} new ${units === 1 ? 'home' : 'homes'} in ${year}`
  if (average < 20) return `${approved}. The county builds few new homes, so small changes move the numbers a lot.`
  if (Math.abs(change) < 5) return `${approved}, about the same as the average for the five years before.`
  return `${approved}, ${Math.abs(change)}% ${change > 0 ? 'above' : 'below'} the average for the five years before.`
}

function permitChart(name, permits) {
  const [width, height, base] = [640, 240, 204]
  const step = width / permits.length
  const max = Math.max(...permits.map(([, units]) => units), 1)
  const highest = permits.findIndex(([, units]) => units === max)
  const bars = permits.map(([year, units], i) => {
    const barHeight = Math.max(units / max * 164, units ? 2 : 0)
    const x = i * step + step / 2
    const isLast = i === permits.length - 1
    const value = isLast || i === highest ? `<text class="value" x="${x}" y="${base - barHeight - 8}">${format(units)}</text>` : ''
    return `<g><title>${year}: ${format(units)} homes</title><rect class="hit" x="${i * step}" y="0" width="${step}" height="${base}"/><rect class="${isLast ? 'bar latest' : 'bar'}" x="${x - 18}" y="${base - barHeight}" width="36" height="${barHeight}"/>${value}<text x="${x}" y="${base + 24}">${year}</text></g>`
  }).join('')
  return `<svg class="bars" viewBox="0 0 ${width} ${height}" role="img" aria-label="New homes approved each year in ${name} County, ${permits[0][0]} to ${permits.at(-1)[0]}">${bars}<line x1="0" x2="${width}" y1="${base}" y2="${base}"/></svg>`
}

export function marketInsights(name, homesYear, { medianYearBuilt, homes, homesBefore1940, permits }) {
  const oldShare = Math.round(homesBefore1940 / homes * 100)
  const ageKnown = medianYearBuilt > 0 && homes > 0
  const age = ageKnown ? `<div class="insight"><h3>The typical home dates from ${medianYearBuilt}</h3><p>About ${oldShare}% of homes in ${name} County went up before 1940. ${oldShare >= 25 ? 'Ask contractors about their experience with old wiring, plumbing and plaster.' : 'Tell contractors the age of your home when you ask for a quote.'}</p></div>` : ''
  if (!permits && !ageKnown) return ''
  const rows = (permits ?? []).map(([year, units]) => `<tr><td>${year}</td><td>${format(units)}</td></tr>`).join('')
  const building = permits ? `<div class="insight"><h3>New homes approved each year</h3><p>${trendSentence(name, permits)}</p>${permitChart(name, permits)}<details><summary>Show the numbers</summary><table><thead><tr><th>Year</th><th>Homes approved</th></tr></thead><tbody>${rows}</tbody></table></details></div>` : ''
  return `${age}${building}<p class="date">Source: U.S. Census Bureau, <a href="https://www.census.gov/programs-surveys/acs">American Community Survey</a> (${homesYear - 4} to ${homesYear}) and <a href="https://www.census.gov/construction/bps/">Building Permits Survey</a>.</p>`
}
