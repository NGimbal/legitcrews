# Cloudbreak 08 · January 1, 2027

The campaign owner approved the four cuts and requested production publication with Woodstock as the fallback. The [production homepage](https://legitcrews.nicolas-a28.workers.dev/) runs on the existing Cloudflare Worker. Both legitcrews.com and www.legitcrews.com failed DNS resolution during deployment.

| Film link | Fictional crew | Automatic match in the US | Search scope |
| --- | --- | --- | --- |
| [Woodstock](https://legitcrews.nicolas-a28.workers.dev/?film=woodstock) | Excelsior Painters | Default, including other New York locations | [Ulster County](https://legitcrews.nicolas-a28.workers.dev/search/?place=ny/ulster) |
| [Washington, DC](https://legitcrews.nicolas-a28.workers.dev/?film=dc) | Capitol Contractors | District of Columbia | [Washington, DC](https://legitcrews.nicolas-a28.workers.dev/search/?place=dc) |
| [Buffalo](https://legitcrews.nicolas-a28.workers.dev/?film=buffalo) | Nickel City Builders | Buffalo, NY or a 142xx ZIP when city is missing | [Buffalo](https://legitcrews.nicolas-a28.workers.dev/search/?place=ny/erie/buffalo) |
| [New York City](https://legitcrews.nicolas-a28.workers.dev/?film=nyc) | Big Apple Builders | NYC, its five boroughs and their postal areas | [New York City](https://legitcrews.nicolas-a28.workers.dev/search/?place=ny/new-york-city) |

The [Worker](../../worker/home.js) selects a complete prebuilt homepage once per request. The film selector uses a shareable query string and no cookies. An explicit film takes priority. Unknown choices, missing location, international requests and failed local page lookups use Woodstock. The legacy state parameter recognizes DC and defaults to Woodstock everywhere else. The [manifest](../../src/lib/films.mjs) keeps the fictional examples separate from directory data. Woodstock retains the Take 06 Westchester van lettering and Yonkers example. Its directory link covers the county containing Woodstock.

## Production handoff

- The [local source and review package](../../animation/localities-v8/README.md) contains the Baku 0.7.5 scenes, Bloodshot timelines, render scripts, geographic inputs, frame sequences, five-frame grids and QA reports. Preserve this ignored directory alongside the earlier source folders listed there. Each film runs 288 frames at 24 fps with a 1440-square master. Take 06 camera and sticker timing, the F104 light and F252 landing are shared. The scenery, flight and lettering vary.
- The [published media](../../public/film/) include 720p and 1080p H.264, 1440p AV1 and seven WebP stills per edition. [Web checksums](../../tests/film-assets.json) cover all 40 files. Keep previous URLs intact for open tabs. Use new version paths for revised cuts.
- Lidar and mapped data credits are in the expandable film credits and media metadata. The optional Google viewer, API keys, production sources and full-resolution review movies are excluded from the website.

## Release and checks

Cloudflare version `a3ac5b95-8bf8-40a3-b47e-c22b448d04ea` received 100% of production traffic at 20:24 EST. The previous working version was `7bb1672a-3bb4-4c14-8db9-c4d2e6b71974`. The release build used project revision `48940c5a` plus the campaign files. It excluded concurrent unpublished directory edits. No directory imports, migrations or DNS changes were part of this release.

Astro reported zero diagnostics and all 34 tests passed. The [routing tests](../../tests/films.test.mjs) cover simulated Cloudflare locations, overrides, invalid selections, missing pages, byte ranges and package integrity. On the live Worker, switching editions returned private, non-storable HTML. All 40 media checksums matched. All 12 video range requests and the previous video URL returned the expected partial content. The four search pages and their API queries returned results. Chrome and WebKit played, sought and looped the films, including mobile viewport tests. Chrome reduced-motion tests used stills without fetching video. Physical devices and visits from every city were not tested.

For a rollback, check the current deployment first. If this release is still current, the previous Worker version restores the previous homepage and assets. If unrelated releases have followed, preserve those changes and roll back just the campaign. Recheck all four search paths and film choices after the next production deployment.
