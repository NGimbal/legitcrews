import { getCollection, type CollectionEntry } from 'astro:content'
import { countiesIn, countyFips, nearbyCounties, slug } from './maps.mjs'
import { states } from './states.mjs'

type StateCode = keyof typeof states
type Entry = CollectionEntry<'places'>

const entries = await getCollection('places')
const sources = await getCollection('sources')

const toPlace = (entry: Entry) => ({ ...entry.data, path: entry.id, state: entry.id.split('/')[0] as StateCode, entry })
export type Place = ReturnType<typeof toPlace>
export const places = entries.map(toPlace).sort((a, b) => a.path.localeCompare(b.path))

const byPath = new Map(places.map(place => [place.path, place]))
export function getPlace(path: string) {
  const place = byPath.get(path)
  if (!place) throw new Error(`No place at ${path}`)
  return place
}

export const stateName = (place: Place) => states[place.state].name
export const sourcesFor = (place: Place) => sources.filter(source => source.id.startsWith(`${place.path}/sources/`)).map(source => source.data)
export const marketKey = (place: Place): string => countyFips(place)
export const localitiesOf = (place: Place) => place.kind === 'state' ? [] : places.filter(other => other.path.startsWith(`${place.path}/`))
export const licenserOf = (place: Place) => place.licensed_by ? getPlace(place.licensed_by) : place
export const officesFor = (place: Place, topic: Place['offices'][number]['topic']) => [...new Set([place, licenserOf(place), ...localitiesOf(place)])]
  .flatMap(source => source.offices.filter(office => office.topic === topic))
  .sort((a, b) => Number(b.name === place.place) - Number(a.name === place.place) || a.name.localeCompare(b.name))
export const localitiesInCounty = (place: Place) => places.filter(other => other.county && other.county === place.county && other.state === place.state && other.kind !== 'county')

export function parentsOf(place: Place) {
  const parts = place.path.split('/')
  return parts.slice(0, -1).map((_, i) => getPlace(parts.slice(0, i + 1).join('/')))
}

export function countyLinks(place: Place) {
  if (place.kind === 'state') return places.filter(other => other.kind === 'county' && other.state === place.state)
  if (place.kind !== 'county') return []
  return (nearbyCounties(place) as string[]).map(name => getPlace(`${place.state}/${slug(name)}`))
}

export function titleFor(place: Place) {
  const sharesName = places.some(other => other !== place && other.place === place.place && other.state === place.state && other.county === place.county)
  return `Contractor licenses in ${sharesName ? `the ${capitalize(place.kind)} of ${place.place}` : place.place}`
}

export const capitalize = (word: string) => word[0].toUpperCase() + word.slice(1)

const ids = sources.map(source => source.data.id)
const repeated = ids.find((id, i) => ids.indexOf(id) !== i)
if (repeated) throw new Error(`Two sources use the ID ${repeated}`)

for (const place of places) {
  if (place.licensed_by) getPlace(place.licensed_by)
  if (place.reviewed && sourcesFor(place).some(source => source.checked === 'unverified')) throw new Error(`Verify every source for ${place.path} before you mark it reviewed`)
}
for (const [code, state] of Object.entries(states)) {
  for (const county of countiesIn(code) as { name: string, label: string }[]) {
    if (getPlace(`${code}/${slug(county.name)}`).county !== county.name) throw new Error(`${county.label}, ${state.name} needs its own page`)
  }
}
