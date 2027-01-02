# Cloudbreak 09 · January 2, 2027

The campaign owner approved the lowercase **crewlegit** artwork and all four films for [production](https://crewlegit.com/). The [location rules](../../worker/home.js) from [Cloudbreak 08](cloudbreak-08.md) are unchanged. Each film link overrides automatic selection for that page visit.

| Film | Fictional crew | Automatic selection |
| --- | --- | --- |
| [Woodstock](https://crewlegit.com/?film=woodstock) | Excelsior Painters | All other visitors, including unknown locations |
| [Washington, DC](https://crewlegit.com/?film=dc) | Capitol Contractors | District of Columbia |
| [Buffalo](https://crewlegit.com/?film=buffalo) | Nickel City Builders | Buffalo, NY or a 142xx ZIP when the city is missing |
| [New York City](https://crewlegit.com/?film=nyc) | Big Apple Builders | NYC, its five boroughs and their postal areas |

## Handoff

The [local production package](../../animation/localities-v9/README.md) contains the masters, Baku scenes, Bloodshot timelines, original glyphs, sticker and [frame comparisons](../../animation/localities-v9/review/revision-checks.json). Across 1,152 lossless frames, changes stayed inside the sticker, shadows and reflections with a four-pixel resampling margin. The master files, editable sources and Google reference viewer remain local.

The [manifest](../../src/lib/films.mjs) selects three MP4 formats and seven WebP images per edition. The [checksums](../../tests/film-assets.json) cover all 40 assets. Preserve prior media paths for open tabs. The [logo](../../public/logo.webp) and [wordmark](../../public/wordmark-sticker.svg) use the same approved art. For the next release, update the film versions, bump the sharing image directory in [og.mjs](../../src/lib/og.mjs) and run `npm run og` before building.

## Release checks

Cloudflare sent 100% of traffic to version `37b0efae-c7d3-4e6d-87a0-1969633dbbbc` at 12:09 EST from revision `6f98d5f9`. Both crewlegit.com and www.crewlegit.com served the new homepage. If a rollback is needed, check whether another deployment has followed before restoring the previous version `56117748-f11e-4a9d-abd2-16e627b3efa9`.

Astro reported zero diagnostics and all 53 tests passed, including simulated geographic routing. The initial live check encountered a 404 on a Woodstock still and a failed New York City seek. A full repeat passed on the same deployment. All 40 media files, five SVGs, logo and 13 sharing cards matched the local build. Every new video served byte ranges. The four directory links returned results. Chrome and WebKit played, sought and looped the live films. Chrome showed stills without fetching video in reduced-motion mode. Phone tests used mobile viewports. The live checks used the film links. Physical devices and visits from each city were outside the test.
