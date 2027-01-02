import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { films, homePath } from '../src/lib/films.mjs'

const siteDir = new URL('../dist/', import.meta.url)
const read = file => readFileSync(new URL(file, siteDir), 'utf8')
const pages = globSync('**/*.html', { cwd: siteDir })
const pageUrl = file => `/${file.replace(/index\.html$/, '')}`
const urls = new Set(pages.map(pageUrl))
// Prebuilt editions are alternate representations of the homepage.
const homePages = new Set(Object.keys(films).map(homePath))
const canonical = file => homePages.has(pageUrl(file)) ? '/' : pageUrl(file)
const isHidden = html => html.includes('name="robots" content="noindex"')

test('the sitemap lists every public page and no hidden page', () => {
  const listed = [...read('sitemap.xml').matchAll(/<loc>https:\/\/crewlegit\.com([^<]+)/g)].map(([, path]) => path).sort()
  const open = [...new Set(pages.filter(file => !isHidden(read(file))).map(canonical))].sort()
  assert.deepEqual(listed, open)
})

test('every page has a title, description, heading, canonical link and working links', () => {
  for (const file of pages) {
    const html = read(file)
    assert.match(html, /<title>[^<]+<\/title>/, file)
    assert.match(html, /name="description" content="[^"]+"/, file)
    assert.equal(html.match(/<h1/g)?.length, 1, `${file} needs one h1`)
    if (file !== '404.html') assert.ok(html.includes(`rel="canonical" href="https://crewlegit.com${canonical(file)}"`), `${file} has the wrong canonical link`)
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      assert.ok(urls.has(path) || (!path.endsWith('/') && existsSync(new URL(`.${path}`, siteDir))), `${file} links to ${path}`)
    }
  }
})

test('the security policy lets the header search run and submit', () => {
  const policy = read('_headers')
  for (const rule of ["script-src 'self'", "connect-src 'self'", "form-action 'self'"]) assert.ok(policy.includes(rule), `missing ${rule}`)
  for (const file of pages) {
    const inline = [...read(file).matchAll(/<script(?![^>]*(?:\ssrc=|ld\+json))[^>]*>/g)]
    assert.equal(inline.length, 0, `${file} has an inline script, which the policy blocks`)
  }
})

test('every page has the same header', () => {
  const header = html => html.match(/<header class="bar">.*?<\/header>/s)?.[0]
  const home = header(read('index.html'))
  assert.ok(home?.includes('data-global-search'))
  for (const file of pages) assert.equal(header(read(file)), home, file)
})

test('the logo, wordmarks and public page metadata use the same lowercase brand', () => {
  for (const file of globSync('wordmark*.svg', { cwd: siteDir })) {
    assert.match(read(file), /aria-label="crewlegit"><title>crewlegit<\/title>/, file)
  }
  for (const file of pages) {
    const html = read(file)
    assert.equal(html.match(/<img src="\/logo\.webp[^"]*" alt="crewlegit"/g)?.length, 2, file)
    assert.match(html, /property="og:site_name" content="crewlegit"/, file)
    assert.doesNotMatch(html, /\blegit ?crews\b/i, file)
  }
})
