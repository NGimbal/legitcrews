import { globSync, readFileSync } from 'node:fs'
import { parse } from 'yaml'

const placesDir = new URL('../places/', import.meta.url)

export function loadPlaces() {
  return globSync('ny/**/*.md', { cwd: placesDir }).sort().map(file => {
    const [, frontMatter, body] = readFileSync(new URL(file, placesDir), 'utf8').match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/) ?? []
    if (!frontMatter) throw new Error(`${file} needs front matter`)
    return { file, ...parse(frontMatter), body: body.trim() }
  })
}
