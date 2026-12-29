import cities from 'all-the-cities'
import { geoContains, geoMercator, geoPath } from 'd3-geo'
import { readFileSync } from 'node:fs'
import { feature, neighbors } from 'topojson-client'
import { states } from './states.mjs'

const atlas = JSON.parse(readFileSync(new URL('../node_modules/us-atlas/counties-10m.json', import.meta.url), 'utf8'))
const atlases = Object.fromEntries(Object.entries(states).map(([code, { fips }]) => {
  const geometries = atlas.objects.counties.geometries.filter(county => county.id.startsWith(fips))
  return [code, { counties: feature(atlas, { type: 'GeometryCollection', geometries }).features, adjacent: neighbors(geometries) }]
}))
const size = 640
const boroughs = ['Bronx', 'Kings', 'New York', 'Queens', 'Richmond']

export const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const countyNames = state => atlases[state].counties.map(county => county.properties.name).sort()
export const countyFips = ({ state, county }) => atlases[state].counties.find(shape => shape.properties.name === county).id

export function nearbyCounties({ state, county }) {
  const { counties, adjacent } = atlases[state]
  const index = counties.findIndex(shape => shape.properties.name === county)
  return adjacent[index].map(i => counties[i].properties.name).sort()
}

function locate({ place, county, state }) {
  const shape = atlases[state].counties.find(candidate => candidate.properties.name === county)
  return cities.find(city => city.country === 'US' && city.adminCode === state.toUpperCase() && city.name === place && geoContains(shape, city.loc.coordinates))?.loc.coordinates
}

function countyShapes(state, path, isSelected, currentPath) {
  return atlases[state].counties.map(county => {
    const outline = path(county)
    if (!outline) return ''
    const { name } = county.properties
    const href = `/${state}/${slug(name)}/`
    const shape = `<path class="${isSelected(name) ? 'county selected' : 'county'}" d="${outline}"><title>${name} County</title></path>`
    return href === currentPath ? shape : `<a href="${href}" aria-label="${name} County">${shape}</a>`
  }).join('')
}

export function stateMap({ state }) {
  const path = geoPath(geoMercator().fitSize([size, size * 0.78], { type: 'FeatureCollection', features: atlases[state].counties }), null).digits(1)
  return `<svg class="map" viewBox="0 0 ${size} ${size * 0.78}" role="group" aria-label="Map of ${states[state].name} counties">${countyShapes(state, path, () => true)}</svg>`
}

export function placeMap(place, localities) {
  const isSelected = name => place.path === 'ny/new-york-city' ? boroughs.includes(name) : name === place.county
  const selected = { type: 'FeatureCollection', features: atlases[place.state].counties.filter(county => isSelected(county.properties.name)) }
  const height = size * 0.78
  const projection = geoMercator().fitExtent([[70, 50], [size - 70, height - 50]], selected)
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
