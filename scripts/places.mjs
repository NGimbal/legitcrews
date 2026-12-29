import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { parse } from 'yaml'

const placesDir = new URL('../places/', import.meta.url)
const read = file => readFileSync(new URL(file, placesDir), 'utf8')

export function loadPlaces() {
  return globSync('**/index.md', { cwd: placesDir }).sort().map(file => {
    const path = dirname(file)
    const [, frontMatter, body] = read(file).match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/) ?? []
    if (!frontMatter) throw new Error(`${file} needs front matter`)
    const sources = globSync(`${path}/sources/*.yaml`, { cwd: placesDir }).sort().map(source => parse(read(source)))
    const photo = `${path}/photo.jpg`
    return { path, state: path.split('/')[0], resources: [], ...parse(frontMatter), sources, photoFile: existsSync(new URL(photo, placesDir)) ? new URL(photo, placesDir) : null, body: body.trim() }
  })
}
