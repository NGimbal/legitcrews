import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import test from 'node:test'

const siteDir = new URL('../dist/', import.meta.url)
const read = file => readFileSync(new URL(file, siteDir), 'utf8')
const pages = globSync('**/*.html', { cwd: siteDir })
const pageUrl = file => `/${file.replace(/index\.html$/, '')}`
const urls = new Set(pages.map(pageUrl))
const isHidden = html => html.includes('name="robots" content="noindex"')

test('the sitemap lists every public page and no hidden page', () => {
  const listed = [...read('sitemap.xml').matchAll(/<loc>https:\/\/legitcrews\.com([^<]+)/g)].map(([, path]) => path).sort()
  const open = pages.filter(file => !isHidden(read(file))).map(pageUrl).sort()
  assert.deepEqual(listed, open)
})

test('every page has a title, description, heading, canonical link and working links', () => {
  for (const file of pages) {
    const html = read(file)
    assert.match(html, /<title>[^<]+<\/title>/, file)
    assert.match(html, /name="description" content="[^"]+"/, file)
    assert.equal(html.match(/<h1/g)?.length, 1, `${file} needs one h1`)
    if (file !== '404.html') assert.ok(html.includes(`rel="canonical" href="https://legitcrews.com${pageUrl(file)}"`), `${file} has the wrong canonical link`)
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      assert.ok(urls.has(path) || (!path.endsWith('/') && existsSync(new URL(`.${path}`, siteDir))), `${file} links to ${path}`)
    }
  }
})
