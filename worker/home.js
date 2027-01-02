import { fallback, films, homePath } from '../src/lib/films.mjs'

const boroughs = new Set(['new york', 'new york city', 'nyc', 'manhattan', 'brooklyn', 'bronx', 'the bronx', 'queens', 'staten island'])

export function selectFilm(params, cf) {
  // A shareable choice always wins, including a deliberate return to Woodstock.
  if (params.has('film')) {
    const id = params.get('film').trim().toLowerCase()
    return Object.hasOwn(films, id) ? id : fallback
  }
  if (params.has('state')) return params.get('state').toUpperCase() === 'DC' ? 'dc' : fallback
  if (cf?.country !== 'US') return fallback
  if (cf.regionCode === 'DC') return 'dc'
  if (cf.regionCode !== 'NY') return fallback
  const city = (cf.city || '').trim().toLowerCase()
  if (city === 'buffalo') return 'buffalo'
  if (boroughs.has(city)) return 'nyc'
  // New York IP records often name a Queens neighborhood instead of the borough.
  const zip = cf.postalCode || ''
  if (/^(?:10[0-4]|11[1-4]|116)\d{2}$|^1100[45]$/.test(zip)) return 'nyc'
  if (!city && /^142\d{2}$/.test(zip)) return 'buffalo'
  return fallback
}

export async function homepage(request, env) {
  const url = new URL(request.url)
  const id = selectFilm(url.searchParams, request.cf)
  // Never forward a prior edition’s validator or query string to the asset store.
  const page = key => env.ASSETS.fetch(new Request(new URL(homePath(key), url), { method: request.method }))
  let response = await page(id)
  if (id !== fallback && !response.ok) {
    await response.body?.cancel()
    response = await page(fallback)
  }
  const headers = new Headers(response.headers)
  headers.set('Cache-Control', 'private, no-store')
  headers.delete('ETag')
  headers.delete('Last-Modified')
  return new Response(response.body, { status: response.status, headers })
}
