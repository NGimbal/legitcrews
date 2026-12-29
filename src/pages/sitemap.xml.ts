import { getCollection } from 'astro:content'
import type { APIContext } from 'astro'
import { places } from '../lib/places'

export async function GET({ site }: APIContext) {
  const guides = await getCollection('guides')
  const pages = [
    ...['', 'blog/', 'privacy/', 'terms/'].map(path => ({ path, date: null })),
    ...guides.map(guide => ({ path: `blog/${guide.id}/`, date: guide.data.updated })),
    ...places.filter(place => place.reviewed).map(place => ({ path: `${place.path}/`, date: place.researched })),
  ]
  const urls = pages.map(({ path, date }) => `<url><loc>${new URL(path, site)}</loc>${date ? `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
}
