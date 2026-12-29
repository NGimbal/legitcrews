import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { marked } from 'marked'
import { marketInsights } from './insights.mjs'
import { countyFips, nearbyCounties, placeMap, slug, stateMap } from './maps.mjs'
import { loadPlaces } from './places.mjs'
import { buildSitemap } from './sitemap.mjs'
import { states } from './states.mjs'

const publicDir = new URL('../public/', import.meta.url)
const [shellTop, shellBottom] = readFileSync(new URL('404.html', publicDir), 'utf8').split(/<main id="main">[\s\S]*<\/main>/)
const places = loadPlaces()
const marketFile = new URL('../places/market.json', import.meta.url)
const market = existsSync(marketFile) ? JSON.parse(readFileSync(marketFile, 'utf8')) : null
const tradeNames = {
  contractor: 'Contractors', 'construction-trades': 'Construction trades', electrical: 'Electricians', 'fire-protection': 'Fire protection contractors',
  gas: 'Gas contractors', general: 'General contractors', handyman: 'Handyman contractors', 'home-improvement': 'Home improvement contractors',
  hvac: 'Heating and cooling contractors', landscaping: 'Landscapers', 'light-commercial': 'Light commercial contractors', 'low-voltage': 'Low-voltage technicians',
  mold: 'Mold contractors', plumbing: 'Plumbers', roofing: 'Roofers', 'public-work': 'Public work contractors', 'registered-installer': 'Registered installers',
  'state-occupations': 'Other state-licensed work', unknown: 'Contractors',
}
const formatNames = { api: 'Open data', csv: 'Data download', dashboard: 'Online lookup', document: 'Document', pdf: 'PDF list', portal: 'Online lookup', 'web-page': 'Web page' }

const escape = text => text.replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`)
const longDate = date => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const link = (url, text) => `<a href="${escape(url)}">${escape(text)}</a>`
const section = (title, content) => content && `<section class="wrap split"><h2>${title}</h2><div>${content}</div></section>`
const list = items => items.length ? `<ul class="posts">${items.map(item => `<li>${item}</li>`).join('')}</ul>` : ''
const trades = item => item.trades.map(trade => tradeNames[trade]).join(', ')

function titleFor(place) {
  const sameName = places.some(other => other !== place && other.place === place.place && other.state === place.state && other.county === place.county)
  const name = sameName ? `the ${place.kind[0].toUpperCase()}${place.kind.slice(1)} of ${place.place}` : place.place
  return `Contractor licenses in ${name}`
}

function breadcrumbs(place) {
  const parts = place.path.split('/')
  const parents = parts.slice(0, -1).map((_, i) => places.find(other => other.path === parts.slice(0, i + 1).join('/')))
  return parents.length ? `<nav class="crumbs" aria-label="Breadcrumb">${parents.map(parent => link(`/${parent.path}/`, parent.place)).join('<span aria-hidden="true">/</span>')}</nav>` : ''
}

function photo(place) {
  if (!place.photoFile) return ''
  const { alt, author, license, license_url, source_url } = place.photo
  return `<figure class="wrap photo"><img src="/${place.path}/photo.jpg" alt="${escape(alt)}" loading="lazy"><figcaption>Photo by ${link(source_url, author)}, ${link(license_url, license)}</figcaption></figure>`
}

function render(place) {
  const state = places.find(other => other.path === place.state)
  const localities = place.kind === 'state' ? [] : places.filter(other => other.path !== place.path && (other.path.startsWith(`${place.path}/`)))
  const siblings = place.kind === 'county' ? localities : places.filter(other => other.state === place.state && other.county === place.county && !['county', 'state'].includes(other.kind) && other.county)
  const map = place.kind === 'state' ? stateMap(place) : placeMap(place, siblings)
  const licensing = place.licensed_by ? places.find(other => other.path === place.licensed_by) : place
  const resources = [...new Set([...place.resources, ...(place.kind === 'state' ? [] : licensing === place ? [] : licensing.resources), ...state.resources])]
  const countyLinks = place.kind === 'state' ? places.filter(other => other.kind === 'county' && other.state === place.state).map(county => county.county) : place.kind === 'county' ? nearbyCounties(place) : []
  return `
<div class="wrap place-top">
<div class="place-text">
${breadcrumbs(place)}
<h1>${titleFor(place)}</h1>
<div class="prose">${marked.parse(place.body)}</div>
${place.reviewed ? '' : '<p class="draft">This page is a draft. We\'re still checking the rules, so confirm them with the local office.</p>'}
</div>
<figure class="map-box">${map}<figcaption>County lines from the U.S. Census Bureau. Town locations from <a href="https://www.geonames.org/">GeoNames</a>.</figcaption></figure>
</div>
${photo(place)}
${section('Look up a license', list(licensing.sources.map(source => `<h3>${link(source.parent_url ?? source.url, source.name)}</h3><p>${trades(source)}</p><p class="date">${formatNames[source.format]}</p>`)))}
${section('Read the local rules', list(place.rules.map(rule => `<h3>${link(rule.url, trades(rule))}</h3>`)))}
${section('Cities, towns and villages', list(localities.map(locality => `<h3>${link(`/${locality.path}/`, locality.place)}</h3><p>${locality.kind[0].toUpperCase()}${locality.kind.slice(1)}</p>`)))}
${section('Local market', market && place.kind === 'county' ? marketInsights(place.county, market.homesYear, market.counties[countyFips(place)]) : '')}
${section('Check before you hire', list(resources.map(resource => `<h3>${link(resource.url, resource.name)}</h3><p>${escape(resource.description)}</p>`)))}
${section(place.kind === 'state' ? `All ${states[place.state].counties} counties` : 'Nearby counties', countyLinks.length && `<ul class="county-links">${countyLinks.map(name => `<li>${link(`/${place.state}/${slug(name)}/`, `${name} County`)}</li>`).join('')}</ul>`) || ''}
<p class="wrap researched">${place.researched ? `Researched ${longDate(place.researched)}. ` : ''}<a href="mailto:hello@legitcrews.com?subject=${encodeURIComponent(`Correction: ${place.place}`)}">Tell us about a mistake</a>.</p>`
}

function page(place) {
  const title = titleFor(place)
  const description = `Find out who licenses contractors in ${place.kind === 'state' ? place.place : `${place.place}, ${states[place.state].name}`}, and where to look up a license.`
  const head = shellTop
    .replace(/<title>.*<\/title>/, `<title>${title} | LegitCrews</title>`)
    .replace(/(name="description" content=")[^"]*/, `$1${description}`)
    .replace('<meta name="robots" content="noindex">', `${place.reviewed ? '' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="https://legitcrews.com/${place.path}/">`)
  return `${head}<main id="main">${render(place)}\n</main>${shellBottom}`
}

for (const state of Object.keys(states)) rmSync(new URL(`${state}/`, publicDir), { recursive: true, force: true })
for (const place of places) {
  const directory = new URL(`${place.path}/`, publicDir)
  mkdirSync(directory, { recursive: true })
  writeFileSync(new URL('index.html', directory), page(place))
  if (place.photoFile) copyFileSync(place.photoFile, new URL('photo.jpg', directory))
}
writeFileSync(new URL('sitemap.xml', publicDir), buildSitemap())
