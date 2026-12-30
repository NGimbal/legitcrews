# Contractor licensing by place

Each place has a folder. `index.md` holds the page. The `sources` folder holds one file per portal or list, because one place can use several.

```text
places/ny/index.md                              New York State page
places/ny/sources/public-work-registry.yaml     A state data source
places/ny/ulster/index.md                       Ulster County page
places/ny/ulster/sources/licensee-list.yaml     A county list
places/ny/ulster/kingston/index.md              City of Kingston page
places/ny/ulster/kingston/photo.jpg             Optional photo
```

Astro turns each folder into a page at the same address, such as `/ny/ulster/kingston/`. The build adds the map, lookups, nearby counties and statewide resources. It checks every file against `src/content.config.ts` and names the field that needs a fix.

## What we know so far

New York has real research behind it. The page text for the other 49 states is a first draft from general knowledge, with an empty `researched` date. Check the state sources first, because each one covers a whole state.

The office links and state rules come from two searches on December 29, 2026: Firecrawl's government search and one web search per county. A script matched each result to its place with the federal .gov registry, ZIP codes and area codes. We saw almost every link in search results only, so open a link before you rely on it. In hand checks of random links, a few in every 100 pointed to the wrong office. Phone numbers come from the same results. Counties with no permit link need a manual search next. Keep near-identical county pages out of Google until local numbers make them different.

## Front matter

| Field | Meaning |
| --- | --- |
| `place`, `kind`, `county` | Name, type and county. Types are `state`, `county`, `city`, `town` and `village`. Parishes, boroughs, census areas and independent cities use `county` too |
| `wikipedia` | Wikipedia article for the place |
| `wikimedia_search` | Wikimedia Commons image search. Use it to find `photo.jpg` |
| `status` | `confirmed` or `unconfirmed`. Unconfirmed means we haven't proved who licenses contractors there |
| `researched` | Date of the research. Empty means the text is a first draft from general knowledge |
| `reviewed` | A person checked the facts. Publish a page to Google only when this is `true` |
| `licensed_by` | The path of the place that handles licensing here, such as `ca` or `ny/new-york-city` |
| `rules` | The law or office page that requires the license. An optional `note` states the rule in one or two sentences. County pages show the state rules too |
| `website` | The official website of the place |
| `offices` | Local offices. Each has a `name`, a `topic` and a `url`. Topics are `permits`, `licenses` and `portal`, which means an online permit system. `phone` and a one-sentence `note` are optional. A page also lists the offices from its towns and from the place that licenses contractors there |
| `resources` | Extra local links. Each needs a name, link and description |
| `photo` | `file` (`./photo.jpg`), `alt`, `author`, `license`, `license_url` and `source_url`. Astro resizes the image |
| `todo` | Open questions |

## Source files

Git is the source registry for now. A scraper or an LLM can read these files directly.

| Field | Meaning |
| --- | --- |
| `records` | `licenses` or `permits`. Empty means `licenses` |
| `name`, `trades`, `notes` | Label, trades covered and anything the scraper should know |
| `id` | Permanent ID. Never change it after the first scrape |
| `url`, `parent_url` | The list, and the page that links to it. Follow the parent page when a file address changes |
| `format` | `api`, `csv`, `dashboard`, `document`, `pdf`, `portal` or `web-page` |
| `schedule` | `weekly`, `monthly` or `manual` |
| `access` | `unchecked`, `allowed` or `blocked`. Set `allowed` after you read the site's terms and robots.txt |
| `checked` | `opened` means we read the source or its catalog page. `seen` means we only found the link. `unverified` means nobody has looked yet |
| `enabled` | The scheduler may run it. The build refuses `true` until access is allowed and the source is opened |

Keep run history, failures and last-fetched times in the database, because they change on every run. Move the source definitions there only when Git gets in the way, such as when people outside engineering add sources.

## Market data

`npm run market` downloads home ages and building permits from the U.S. Census Bureau into `places/market.json`. County pages show a Local market section once that file exists. Run the command once a year. Set `CENSUS_API_KEY` if the Census Bureau asks for a key.

## Scrape New York in this order

1. State, New York City and Buffalo open data
2. Westchester, Putnam, Rockland, Ulster, Dutchess, Sullivan and Greene
3. City PDF lists
4. Orange County and other offices that need a request

## List with no known owner

A frequently updated [contractor and plumber PDF](https://irp.cdn-website.com/ee6ee291/files/uploaded/Contractors-c9b0f18e.pdf) names no municipality. Don't load it until we know who issues it.
