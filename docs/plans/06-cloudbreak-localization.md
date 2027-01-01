# Cloudbreak by state

**Status · On hold for revisions to the New York film.** Take 06 is the working reference. Start localization only after the revised film has been approved as the master. Until then, leave the renderer, state artwork, website and routing alone.

The goal is for someone to recognize a familiar landscape during the descent, before they can read the van. Render each 12-second film offline. When someone visits the homepage, serve one finished film and the matching fictional crew record.

## 1. Finish the example first

Use the [current film](../../animation/tangent/Cloudbreak-Tangent.mp4) and [frame review board](../../animation/tangent/Cloudbreak%20-%20The%20Tangent.tldraw) for the next round of direction. Keep the existing stills and comments intact. Put the revision beside Take 06, with the same 58 views at five-frame intervals from F000 through F285. Include the actual last frame, F287, for the loop check.

Review the cut at full speed in the desktop and phone hero crops. Use the frame grid to inspect specific notes. Carry these checks forward unless the new direction changes them.

| Moment in Take 06 | What to watch for |
| --- | --- |
| 0–4 s · Through the clouds | Keep a distant landmark visible through gaps in the vapor. The near clouds should pass at different speeds. The geese fly into view with continuous wing motion. |
| 4–6 s · Down to the street | Puddles stay fixed to the pavement as reflections move. The pigeon looks along its escape path before lifting off. |
| 6–9 s · Around the van | The turn and camera settle into the same direction of travel. Check the side lettering at phone size. |
| 9–12 s · Onto the door | The sticker catches the light, flexes and lands. The silver badge keeps the simple heart opening in the sticker’s proportions. Check the final hold and replay. |

**Approval record** — Once approved, record the take ID, dated approval, master file and checksum, source revision, camera and timing, render settings and review board link here. The approved revision supersedes the timings and visual notes above wherever they differ.

## 2. Choose the next state

### Recommended rollout · Follow the records

Start with the revised New York film. As new records reach search, choose one state at a time. Let the strongest local coverage in that state suggest the setting and trade. One well-covered county can justify a film. Name the county in the homepage copy so visitors know where records are available.

| When | What to do |
| --- | --- |
| A new source comes online | After indexing, compare the latest [place counts](../../places/counts.json) with the previous export. Look for new localities and growth in distinct businesses by trade. |
| A locality looks promising | Try the featured trade in public search. Open several profiles, follow their sources and check how recently the records were refreshed. Favor places where visitors can compare several relevant crews with evidence of local work or licensing. |
| A state moves into production | Record the state, featured locality, trade, search link, evidence reviewed and review date. If multiple states are ready, favor the one with broader local coverage and a reliable refresh schedule. |
| The film is ready | Recheck the search link, review the film and fictional example together, then enable that state. Keep real records searchable while the film is in production. A scrape alone never publishes a film. |
| More localities come online | Update the coverage copy and search links. Keep the state film until another area warrants its own edition. |

The [counts export](../../scripts/ingest/export-place-counts.mjs) can include the same business in several places. A town can inherit county matches. Use the state's distinct business count, and check original license or permit jurisdictions before describing town-level coverage.

For example, if Austin roofing records become useful before Tampa Bay pool records, produce Texas next. A Texas visitor could see the Hill Country film and a link to “Explore roofing records in Austin.” A later Dallas launch could add a second link without another render.

### Alternative rollout · Five-film creative pilot

If the priority is testing the visual range of the shared camera, compare New York with Florida first, then produce three more studies. Keep these studies in preview until their local records are ready. Under either approach, the settings below are creative options.

| Setting | What appears through the clouds | What carries through at street level | Example trade |
| --- | --- | --- | --- |
| NY · Westchester | Hudson bend and wooded ridge | Fieldstone walls, wet maple leaves | Painting |
| FL · Tampa Bay | Low coastline and canals catching the light | Screened porches, palm shadows, rain spilling off a roof | Pool service |
| CA · Pasadena | Foothills behind a street grid | Stucco courts, clay tile, long shadows after a shower | Solar installation |
| TX · Hill Country | Limestone shelves and a creek crossing | Live oaks, pale stone, broad rooflines | Roofing |
| CO · Front Range | A mountain ridge rising from the plains | Cottonwoods, deep eaves, bright light under a storm shelf | HVAC |

For each new place, collect local references and draw three frames in tldraw first. Show the first clear view below the clouds, the curb approach and the van turn. Hide the lettering and ask a local reviewer what feels familiar or wrong. Resolve those notes before rendering the whole shot. Compare the first new film with New York in sync before producing the next one.

## 3. Render offline from the approved master

1. **Reproduce New York.** Use the [Baku and Bloodshot workflow](../../animation/tangent/README.md) in a separate output directory. Save the camera path, sticker motion, van timing, badge, framing and grade as shared inputs. Confirm the rebuild matches the approved film before varying the scene.
2. **Separate the local details.** Give each state a versioned description of its horizon, terrain, buildings, trees, weather, bird species, street furniture, plate, van lettering and fictional crew. Start with [neighborhood.cjs](../../animation/tangent/neighborhood.cjs), [draw.cjs](../../animation/tangent/draw.cjs) and [lettering.cjs](../../animation/tangent/lettering.cjs). Recompute shadows, reflections and occlusion against the new scenery.
3. **Package each edition.** Archive the master, settings, five-frame review grid and QA reports offline. Extend [delivery](../../animation/tangent/deliver.sh) to produce all three current web encodes, a poster, a reduced-motion still, the matching homepage illustrations and accessible descriptions. Run continuity and Bloodshot picture checks on every encode. Review warnings in motion.
4. **Publish complete sets only.** Generate a manifest mapping each enabled state to one version of its media and example record. Verify every file before enabling that state. Keep the crew clearly fictional and outside search and licensing data. Check the trade, town and issuing authority for consistency. Keep real service availability accurate regardless of which film plays.

The current web videos total 13.8 MB per edition, about 69 MB for five and 690 MB for fifty, excluding stills and production files. Measure render time, disk use and review work on the first new edition to estimate the cost of each additional state.

## 4. Select once per homepage request

Add `/` to the [Worker-first routes](../../wrangler.jsonc). Have the [Worker](../../worker/index.js) select an edition before returning the [homepage](../../src/pages/index.astro), using Cloudflare’s [request metadata](https://developers.cloudflare.com/workers/runtime-apis/request/) and [selective routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/).

| Request | Edition |
| --- | --- |
| Visitor explicitly chooses a state, e.g. `/?state=fl` | Use that edition if released. Otherwise show the default. |
| No selection, US request, released `request.cf.regionCode` | Use that state's edition. |
| Unknown location, international visitor, unreleased state or disabled localization | Show the approved New York film labeled as a Westchester example. |

Treat the inferred state as a hint. Provide a small “Change state” link that works without JavaScript or cookies. Keep the choice in the URL. Use only approved manifest entries and never build file paths from raw input. Explain the approximate state selection in the [privacy notice](../../src/pages/privacy.md). Avoid retaining IP addresses for this feature.

Return the film sources, stills, descriptions and example record together in the initial HTML. Keep personalized HTML out of shared caches. Give each media file a stable, versioned URL such as `/film/fl/v1/tangent.mp4`. Preserve the existing byte-range handler so Safari can seek within the same file throughout playback.

## 5. Release and expand

- **Preview** each edition by URL. Test overrides, missing state codes, non-US requests and incomplete packages. Alternate two states against the same cache and confirm that the film, poster and example record stay together.
- **Check playback** in mobile Safari and desktop browsers. Test reduced motion, autoplay blocked, slow connections, seeking and looping. Compare first-frame time and transferred bytes with the existing homepage. Confirm the browser requests media for only one edition.
- **Release** each state independently. Test that a state with searchable records and no film still has working local search links alongside the default film. If coverage lapses, correct the availability copy and links. Withdraw an edition if its featured example would mislead visitors. Retain the previous files for open tabs.
- **Expand** toward 50 states as coverage grows. Reuse scenery where it fits, then review each setting locally. Defer metro editions until the state workflow is repeatable and visitors can select a more specific place.
