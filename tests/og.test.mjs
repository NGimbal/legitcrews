import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { OG_DIR, cards, placeCard } from '../src/lib/og.mjs'
import worker from '../worker/index.js'

const dist = new URL('../dist/', import.meta.url)
const imageOf = html => [...html.matchAll(/property="og:image" content="https:\/\/crewlegit\.com([^"]+)"/g)].map(m => m[1])

// Reads width and height from the JPEG itself.
function size(buf) {
  for (let i = 2; i < buf.length;) {
    const marker = buf[i + 1]
    if (marker >= 0xc0 && marker <= 0xc2) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)]
    i += 2 + buf.readUInt16BE(i + 2)
  }
}

test('every card is a 1200 by 630 JPEG small enough to share', () => {
  for (const name of Object.keys(cards)) {
    const buf = readFileSync(new URL(`.${OG_DIR}/${name}.jpg`, dist))
    assert.deepEqual(size(buf), [1200, 630], name)
    assert.ok(buf.length < 300_000, `${name} is ${buf.length} bytes`)
  }
})

test('every page names one sharing image that exists', () => {
  const known = new Set(Object.keys(cards).map(name => `${OG_DIR}/${name}.jpg`))
  for (const file of globSync('**/*.html', { cwd: dist })) {
    const images = imageOf(readFileSync(new URL(file, dist), 'utf8'))
    assert.equal(images.length, 1, file)
    assert.ok(known.has(images[0]), `${file} uses ${images[0]}`)
  }
  const image = file => imageOf(readFileSync(new URL(file, dist), 'utf8'))[0]
  assert.equal(image('index.html'), `${OG_DIR}/home-woodstock.jpg`)
  assert.equal(image('dc/index.html'), `${OG_DIR}/dc.jpg`)
})

test('places share the right city', () => {
  assert.equal(placeCard('ny/new-york-city'), 'nyc')
  assert.equal(placeCard('ny/kings'), 'nyc')
  assert.equal(placeCard('ny/erie/buffalo'), 'buffalo')
  assert.equal(placeCard('ny/erie'), 'places')
  assert.equal(placeCard('ny'), 'places')
})

test('search and missing company pages have a sharing image', async () => {
  const stmt = { bind: () => stmt, all: async () => ({ results: [] }), first: async () => null }
  const env = { ASSETS: { fetch: async () => Response.json([]) }, DB: { prepare: () => stmt } }
  const html = async path => (await worker.fetch(new Request(`https://crewlegit.com${path}`), env)).text()
  assert.deepEqual(imageOf(await html('/search/')), [`${OG_DIR}/search.jpg`])
  assert.deepEqual(imageOf(await html('/search/?place=dc')), [`${OG_DIR}/dc.jpg`])
  assert.deepEqual(imageOf(await html('/businesses/none/')), [`${OG_DIR}/search.jpg`])
})
