import cities from 'all-the-cities'
import { geoConicEqualArea, geoContains, geoMercator, geoPath } from 'd3-geo'
import { feature, neighbors } from 'topojson-client'
import atlas from 'us-atlas/counties-10m.json' with { type: 'json' }
import { states } from './states.mjs'

const boroughSuffix = {
  Juneau: 'City and Borough', Sitka: 'City and Borough', Wrangell: 'City and Borough', Yakutat: 'City and Borough',
  'Aleutians West': 'Census Area', Bethel: 'Census Area', Dillingham: 'Census Area', 'Hoonah-Angoon': 'Census Area', Kusilvak: 'Census Area', Nome: 'Census Area', 'Prince of Wales-Hyder': 'Census Area',
  'Southeast Fairbanks': 'Census Area', 'Valdez-Cordova': 'Census Area', 'Yukon-Koyukuk': 'Census Area',
}

function nameCounty({ id, properties: { name } }, names) {
  const isCity = Number(id.slice(2)) >= 510 && ['24', '29', '32', '51'].includes(id.slice(0, 2))
  if (isCity) {
    const cityName = names.filter(other => other === name).length > 1 ? `${name} City` : name
    return { name: cityName, label: cityName }
  }
  if (id.startsWith('11')) return { name, label: name }
  if (id.startsWith('22')) return { name, label: `${name} Parish` }
  if (['Anchorage', 'Skagway'].includes(name)) return { name, label: `Municipality of ${name}` }
  if (id.startsWith('02')) return { name, label: `${name} ${boroughSuffix[name] ?? 'Borough'}` }
  return { name, label: `${name} County` }
}

const atlases = Object.fromEntries(Object.entries(states).map(([code, { fips }]) => {
  const geometries = atlas.objects.counties.geometries.filter(county => county.id.startsWith(fips))
  const names = geometries.map(county => county.properties.name)
  for (const county of geometries) county.properties = nameCounty(county, names)
  return [code, { counties: feature(atlas, { type: 'GeometryCollection', geometries }).features, adjacent: neighbors(geometries) }]
}))
const size = 640
const boroughs = ['Bronx', 'Kings', 'New York', 'Queens', 'Richmond']

const projectionFor = state => state === 'ak' ? geoConicEqualArea().rotate([154, 0]).center([0, 63]).parallels([55, 65]) : geoMercator()

export const slug = name => name.normalize('NFD').replace(/[\u0300-\u036f']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const countiesIn = state => atlases[state].counties.map(county => county.properties)
export const countyFips = ({ state, county }) => (
  state === 'dc' && !county
    ? atlases.dc.counties[0].id
    : atlases[state].counties.find(shape => shape.properties.name === county).id
)

export function nearbyCounties({ state, county }) {
  const { counties, adjacent } = atlases[state]
  const index = counties.findIndex(shape => shape.properties.name === county)
  return adjacent[index].map(i => counties[i].properties.name).sort()
}

function locate({ place, county, state }) {
  const shape = atlases[state].counties.find(candidate => candidate.properties.name === county)
  return cities.find(city => city.country === 'US' && city.adminCode === state.toUpperCase() && city.name === place && geoContains(shape, city.loc.coordinates))?.loc.coordinates
}

const fmtTrade = t => t.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase())
const coverageTier = n => {
  if (!n || n <= 0) return 0
  if (n < 150) return 1
  if (n < 500) return 2
  if (n < 2000) return 3
  return 4
}

function countyShapes(state, path, isSelected, currentPath, counts = null) {
  const pathFor = name => state === 'dc' ? 'dc' : `${state}/${slug(name)}`
  const hasCoverage = Boolean(counts && atlases[state].counties.some(c => counts[pathFor(c.properties.name)]?.businesses > 0))
  return atlases[state].counties.map(county => {
    const outline = path(county)
    if (!outline) return ''
    const { name, label } = county.properties
    const placePath = pathFor(name)
    const href = `/${placePath}/`
    if (hasCoverage) {
      const c = counts[placePath]
      const n = c?.businesses ?? 0
      const tier = coverageTier(n)
      const topTrades = c?.trades
        ? Object.entries(c.trades).slice(0, 3).map(([t, v]) => `${fmtTrade(t)}: ${v.toLocaleString('en-US')}`).join(', ')
        : ''
      const tip = n > 0
        ? `${label} — ${n.toLocaleString('en-US')} pros${topTrades ? ` (${topTrades})` : ''}`
        : `${label} — 0 local pros indexed yet`
      const safeTip = tip.replace(/"/g, '&quot;')
      const shape = `<path class="county cov-${tier}" d="${outline}" data-tip="${safeTip}"><title>${tip}</title></path>`
      return href === currentPath ? shape : `<a href="${href}" aria-label="${safeTip}" data-tip="${safeTip}">${shape}</a>`
    }
    const shape = `<path class="${isSelected(name) ? 'county selected' : 'county'}" d="${outline}"><title>${label}</title></path>`
    return href === currentPath ? shape : `<a href="${href}" aria-label="${label}">${shape}</a>`
  }).join('')
}

export function stateMap({ state }, counts = null) {
  const path = geoPath(projectionFor(state).fitSize([size, size * 0.78], { type: 'FeatureCollection', features: atlases[state].counties })).digits(1)
  const counties = atlases[state].counties
  const pathFor = name => state === 'dc' ? 'dc' : `${state}/${slug(name)}`
  const coveredCounties = counts ? counties.filter(c => counts[pathFor(c.properties.name)]?.businesses > 0).length : 0
  const svg = `<svg class="map${coveredCounties > 0 ? ' map-cov' : ''}" viewBox="0 0 ${size} ${size * 0.78}" role="group" aria-label="Map of ${states[state].name}"${coveredCounties > 0 ? ' data-coverage-map' : ''}>${countyShapes(state, path, () => true, state === 'dc' ? '/dc/' : null, counts)}</svg>`
  if (coveredCounties === 0) return svg
  const summary = `${coveredCounties} of ${counties.length} ${states[state].divisions} with local pro records · hover any county for count & trades`
  return `${svg}<div class="map-coverage"><p class="map-readout" data-default="${summary}">${summary}</p><div class="map-legend" aria-label="Pros per county legend"><span><i class="swatch cov-0"></i>0</span><span><i class="swatch cov-1"></i>1–149</span><span><i class="swatch cov-2"></i>150–499</span><span><i class="swatch cov-3"></i>500–1.9k</span><span><i class="swatch cov-4"></i>2k+</span></div></div>`
}

export function placeMap(place, localities) {
  const isSelected = name => place.path === 'ny/new-york-city' ? boroughs.includes(name) : name === place.county
  const selected = { type: 'FeatureCollection', features: atlases[place.state].counties.filter(county => isSelected(county.properties.name)) }
  const height = size * 0.78
  const projection = projectionFor(place.state).fitExtent([[70, 50], [size - 70, height - 50]], selected)
  projection.clipExtent([[0, 0], [size, height]])
  const points = localities.flatMap(locality => {
    const coordinates = locate(locality)
    return coordinates ? [{ locality, point: projection(coordinates).map(Math.round) }] : []
  }).toSorted((a, b) => (b.locality.path === place.path) - (a.locality.path === place.path))
  const labels = []
  const isClear = ({ x, y, width }, dotRow) =>
    x > 0 && x + width < size
    && !labels.some(other => x < other.x + other.width && x + width > other.x && Math.abs(y - other.y) < 22)
    && !points.some(({ point: [dotX, dotY] }) => dotX > x - 8 && dotX < x + width + 8 && Math.abs(dotY - dotRow) < 18)
  const dots = points.map(({ locality, point: [x, y] }) => {
    const width = locality.place.length * 10
    const label = [x + 14, x - 14 - width].map(boxX => ({ x: boxX, y: y - 11, width })).find(box => isClear(box, y))
    if (label) labels.push(label)
    const text = label ? `<text x="${label.x < x ? x - 14 : x + 14}" y="${y + 6}"${label.x < x ? ' text-anchor="end"' : ''}>${locality.place}</text>` : ''
    const mark = `<circle class="${locality.path === place.path ? 'dot current' : 'dot'}" cx="${x}" cy="${y}" r="7"><title>${locality.place}</title></circle>${text}`
    return locality.path === place.path ? mark : `<a href="/${locality.path}/" aria-label="${locality.place}">${mark}</a>`
  }).join('')
  return `<svg class="map" viewBox="0 0 ${size} ${height}" role="group" aria-label="Map of ${place.place}">${countyShapes(place.state, geoPath(projection).digits(1), isSelected, `/${place.path}/`)}${dots}</svg>`
}
