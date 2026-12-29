# Contractor licensing by place

Each state, county, city, town and village has one Markdown file. The front matter drives scraping. The body becomes the public page.

```text
places/ny/statewide.md            State records
places/ny/new-york-city.md        All five boroughs
places/ny/ulster.md               A county
places/ny/ulster/kingston.md      A locality inside the county
```

## Front matter

| Field | Meaning |
| --- | --- |
| `status` | `confirmed` or `unconfirmed`. Unconfirmed means we haven't proved who licenses contractors there |
| `reviewed` | A person checked the facts. Publish a page to Google only when this is `true` |
| `licensed_by` | Another place file that handles licensing here |
| `sources` | Lists and portals to scrape. Each source becomes one row in the sources table |
| `rules` | The law or office page that requires the license |
| `todo` | Open questions |

Each source also has these fields:

| Field | Meaning |
| --- | --- |
| `id` | Permanent ID. Never change it after the first scrape |
| `url`, `parent_url` | The list, and the page that links to it. Follow the parent page when a file address changes |
| `format` | `api`, `csv`, `dashboard`, `document`, `pdf`, `portal` or `web-page` |
| `schedule` | `weekly`, `monthly` or `manual` |
| `access` | `unchecked`, `allowed` or `blocked`. Set `allowed` after you read the site's terms and robots.txt |
| `checked` | `opened` means we read the source or its catalog page. `seen` means we only found the link |
| `enabled` | The scheduler may run it. Tests refuse `true` until access is allowed and the source is opened |

The sync step will copy sources into the database. Jobs read the database and never read these files.

## Scrape in this order

1. State, New York City and Buffalo open data
2. Westchester, Putnam, Rockland, Ulster, Dutchess, Sullivan and Greene
3. City PDF lists
4. Orange County and other offices that need a request

## List with no known owner

A frequently updated [contractor and plumber PDF](https://irp.cdn-website.com/ee6ee291/files/uploaded/Contractors-c9b0f18e.pdf) names no municipality. Don't load it until we know who issues it.
