import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { buildSitemap } from '../scripts/sitemap.mjs'

const publicDir = new URL('../public/', import.meta.url)
const read = file => readFileSync(new URL(file, publicDir), 'utf8')
const pages = globSync('**/*.html', { cwd: publicDir })
const pageUrl = file => `/${file.replace(/(index)?\.html$/, '')}`
const urls = new Set(pages.map(pageUrl))

test('sitemap matches the pages', () => {
  assert.equal(read('sitemap.xml'), buildSitemap(), 'Run npm run sitemap')
})

for (const file of pages) {
  test(file, () => {
    const html = read(file)
    assert.match(html, /<title>[^<]+<\/title>/)
    assert.match(html, /name="description" content="[^"]+"/)
    assert.equal(html.match(/<h1/g)?.length, 1, 'Each page needs one h1')
    if (!html.includes('content="noindex"')) {
      assert.ok(html.includes(`rel="canonical" href="https://legitcrews.com${pageUrl(file)}"`), 'Canonical must match the file path')
    }
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      assert.ok(urls.has(path) || (path !== '/' && existsSync(new URL(`.${path}`, publicDir)) && !path.endsWith('/')), `Broken link: ${path}`)
    }
  })
}
