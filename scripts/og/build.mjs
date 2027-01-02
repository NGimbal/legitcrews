// Draws every sharing image in src/lib/og.mjs with Chrome. Run `npm run og`, or `npm run og dc nyc` for a few.
import { execFile, execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { OG_DIR, cards } from '../../src/lib/og.mjs'

const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const pub = new URL('../../public/', import.meta.url)
const out = fileURLToPath(new URL(`.${OG_DIR}/`, pub))
const work = mkdtempSync(join(tmpdir(), 'og-'))
mkdirSync(out, { recursive: true })

const html = ({ text, art, size }) => {
  const kind = art.split('/').pop()
  return `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Overpass; src: url("${pub}fonts/overpass.woff2"); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; display: grid; grid-template-columns: 560px 640px; overflow: hidden; background: #fcf1d6; color: #10312b; font-family: Overpass; }
.say { display: flex; flex-direction: column; justify-content: space-between; padding: 52px 40px 48px 56px; }
.logo { height: 168px; align-self: flex-start; margin-left: -6px; }
h1 { font-weight: 900; font-size: ${{ long: 54, longer: 50 }[size] || 62}px; line-height: 1.04; letter-spacing: -0.03em; text-wrap: balance; }
p { font-weight: 700; font-size: 26px; }
.art { position: relative; overflow: hidden; border-left: 8px solid #ff6fa3; }
.art img { position: absolute; display: block; }
/* The town frames have black bars, so zoom past them. */
.town img { height: 1090px; top: -230px; left: -250px; }
.van-wide img { height: 700px; top: -70px; left: -40px; }
.crew img { height: 640px; top: 0; left: 0; filter: brightness(1.45) saturate(1.1); }
.mark img { height: 760px; top: -75px; left: -64px; }
</style><div class="say">${kind === 'mark' ? '<span></span>' : `<img class="logo" src="${pub}logo.webp">`}<h1>${text.replace('New York City', 'New\u00a0York\u00a0City').replace('Washington, DC', 'Washington,\u00a0DC').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '’')}</h1><p>crewlegit.com</p></div>
<div class="art ${kind}"><img src="${new URL(`.${art}.webp`, pub)}"></div>`
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(cards)
const draw = async name => {
  const page = join(work, `${name}.html`)
  const png = join(work, `${name}.png`)
  writeFileSync(page, html(cards[name]))
  await promisify(execFile)(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(work, `profile-${name}`)}`, '--window-size=1200,630', '--virtual-time-budget=3000', `--screenshot=${png}`, `file://${page}`])
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', png, '--out', join(out, `${name}.jpg`)], { stdio: 'ignore' })
}
try {
  for (let i = 0; i < names.length; i += 3) await Promise.all(names.slice(i, i + 3).map(draw))
  console.log(`Drew ${names.length} images in public${OG_DIR}/`)
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
