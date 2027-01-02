import { mediaPath } from './films.mjs'

// The picture people see when someone shares a page. Rebuild the files with `npm run og`.
// Apps cache these by address, so move to a new folder when the artwork changes.
export const OG_DIR = '/og/v2'

const pitch = "Your business's verified track record, built for AI visibility"
export const cards = {
  'home-woodstock': { text: pitch, art: mediaPath('woodstock') + '/van-wide', size: 'long' },
  'home-dc': { text: pitch, art: mediaPath('dc') + '/van-wide', size: 'long' },
  'home-buffalo': { text: pitch, art: mediaPath('buffalo') + '/van-wide', size: 'long' },
  'home-nyc': { text: pitch, art: mediaPath('nyc') + '/van-wide', size: 'long' },
  dc: { text: "Who's licensed to work in Washington, DC?", art: mediaPath('dc') + '/town' },
  nyc: { text: "Who's licensed to work in New York City?", art: mediaPath('nyc') + '/town' },
  buffalo: { text: "Who's licensed to work in Buffalo?", art: mediaPath('buffalo') + '/town' },
  places: { text: 'Who licenses contractors near you?', art: mediaPath('woodstock') + '/town' },
  search: { text: 'Find a crew and check their record', art: mediaPath('nyc') + '/town' },
  company: { text: "Check this crew's licenses and permits", art: mediaPath('nyc') + '/mark' },
  guides: { text: 'Learn how to check a crew, or get yours found', art: mediaPath('buffalo') + '/crew' },
  'check-contractor-license-westchester-county': { text: "How to check a contractor's license in Westchester County", art: mediaPath('woodstock') + '/crew', size: 'longer' },
  'get-chatgpt-to-recommend-your-trade-business': { text: 'How to get ChatGPT to recommend your trade business', art: mediaPath('dc') + '/crew', size: 'long' },
}

/** Picks the card for a place page. Buffalo's card is for the city, not the rest of Erie County. */
export function placeCard(path) {
  if (path === 'dc') return 'dc'
  if (/^ny\/(new-york-city|new-york|kings|queens|bronx|richmond)(\/|$)/.test(path)) return 'nyc'
  if (path === 'ny/erie/buffalo') return 'buffalo'
  return 'places'
}

const escapeAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** The image tags for a page head. Sharing apps need a full address. */
export function ogImageTags(name, site = 'https://crewlegit.com') {
  const card = Object.hasOwn(cards, name) ? name : 'search'
  return `<meta property="og:image" content="${new URL(`${OG_DIR}/${card}.jpg`, site).href}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escapeAttr(`crewlegit: ${cards[card].text}`)}">
<meta name="twitter:card" content="summary_large_image">`
}
