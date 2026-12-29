import { globSync, readFileSync, writeFileSync } from 'node:fs'

const publicDir = new URL('../public/', import.meta.url)

export function buildSitemap() {
  const urls = globSync('**/*.html', { cwd: publicDir }).sort().flatMap(file => {
    const html = readFileSync(new URL(file, publicDir), 'utf8')
    if (html.includes('name="robots" content="noindex"')) return []
    const loc = html.match(/rel="canonical" href="([^"]+)"/)?.[1]
    if (!loc) throw new Error(`${file} needs a canonical link`)
    const date = html.match(/article:modified_time" content="([^"]+)"/)?.[1]
    return [`  <url><loc>${loc}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`]
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  writeFileSync(new URL('sitemap.xml', publicDir), buildSitemap())
}
