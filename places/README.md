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

`npm run build` turns each folder into a page at the same address, such as `/ny/ulster/kingston/`. The build adds the map, lookups, nearby counties and statewide resources.

## Front matter

| Field | Meaning |
| --- | --- |
| `status` | `confirmed` or `unconfirmed`. Unconfirmed means we haven't proved who licenses contractors there |
| `reviewed` | A person checked the facts. Publish a page to Google only when this is `true` |
| `licensed_by` | Another place file that handles licensing here |
| `rules` | The law or office page that requires the license |
| `resources` | Extra local links. Each needs a name, link and description |
| `photo` | Credit for `photo.jpg`: `alt`, `author`, `license`, `license_url` and `source_url` |
| `todo` | Open questions |

## Source files

Each source becomes one row in the sources table.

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
