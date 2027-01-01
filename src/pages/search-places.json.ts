import { places, stateName } from '../lib/places'

const [countsFile] = Object.values(import.meta.glob<any>('../../places/counts.json', { eager: true, import: 'default' }))

export function GET() {
  const index = places.map(p => ({
    path: p.path,
    label: p.kind === 'state' ? p.place : `${p.place}, ${stateName(p)}`,
    kind: p.kind,
    confirmed: p.status === 'confirmed',
    businesses: countsFile?.places?.[p.path]?.businesses ?? 0,
  }))
  return new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
