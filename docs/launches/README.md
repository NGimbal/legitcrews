# Launch a locality

Use this checklist when a new source, a refresh or a correction changes what visitors can find for a **place and trade**. Make two decisions separately. What can the directory claim today? Should this locality be featured in its state's Cloudbreak film?

**Current status** — The homepage uses one Westchester film. State selection and the edition manifest are planned. Keep film production and routing on hold until the revised New York master is [approved](../plans/06-cloudbreak-localization.md#1-finish-the-example-first). Directory work can proceed independently.

## Start a launch record

Copy the [template](template.md) to `docs/launches/<place path>/<trade>.md` using the path under [places](../../places/README.md) and the trade key used by search. Reopen the same file on a refresh. Keep the latest decision at the top and append changes to the history. Store public evidence links and review outcomes here. Leave raw imports, private references and run logs in their original systems.

From the repository root, set the place and trade once for both commands. The copy preserves an existing record.

```sh
place=ny/erie/buffalo
trade=plumbing
mkdir -p "docs/launches/$place"
if [ ! -e "docs/launches/$place/$trade.md" ]; then
  cp docs/launches/template.md "docs/launches/$place/$trade.md"
fi
```

## 1. Check what changed

1. Find the issuing authority and source IDs in the [source registry](../../places/README.md#source-files). Include relevant county and state sources. Record the last successful check, dates covered, import caps, omissions and next refresh. A source link alone supports an official lookup.
2. After the market's import and [search indexing](../plans/04-search-architecture.md), compare [place counts](../../places/counts.json) with the previous successful snapshot. The [exporter](../../scripts/ingest/export-place-counts.mjs) counts distinct profile IDs per place. A town may inherit county matches and a profile can appear in several towns. Never add town totals to estimate statewide reach.
3. Inspect original records for the trade and jurisdiction. A headquarters address, a website claim and a permit site each support different wording. Check that the featured work actually occurred locally before describing it as local work history.

This read-only check uses the current export and prints the two paths to test. A missing count means the export has no entry for that key. Check the source and the deployed directory before drawing conclusions.

```sh
node --input-type=module - "$place" "$trade" <<'JS'
import { readFileSync } from 'node:fs'
const [, , place, trade] = process.argv
if (!place || !trade) throw new Error('Set place and trade first.')
const { generated, places } = JSON.parse(readFileSync('places/counts.json', 'utf8'))
const entry = places[place]
console.log({ generated, place, trade, profiles: entry?.businesses, matches: entry?.trades?.[trade] })
const filters = new URLSearchParams({ place, trade })
console.log('/search/?' + filters)
console.log('/api/businesses?' + filters + '&limit=25')
JS
```

**Worked example** — In the January 1, 2027 export at `3e7fbff`, Buffalo had 4,804 matched profiles, including 832 tagged plumbing. That makes plumbing worth reviewing. The number alone cannot establish 832 city-issued plumbing licenses. Even if the Buffalo review passes, the existing New York film can stay in place.

## 2. Verify the directory

Use the same target environment for the place page, HTML search and JSON checks. For a local preview, use `npm run preview` with a populated local database. Repeat the checks against published data before advertising a new search link.

- Open the place page and both filtered paths above. Check the place, trade, total and identities on the first page. Inspect the JSON for an `error` even on HTTP 200. Investigate differences between the export and the site.
- Look up a known license, a name or alias, a sparse record and a query expected to return no matches. Open profiles, follow the original sources and verify the holder, role, status, dates and locality. Check the correction path without sending a test message to a real business.
- Record the narrowest supported claim for each trade. Use the [directory measures](../plans/13-directory-to-recommendations.md#what-to-measure-each-week) for ongoing checks. A valid listing can be useful even when there are few results or no permits.

| Evidence | What visitors should see |
| --- | --- |
| Official portal only | A link to that authority and a note about the gap in our directory. |
| Dated, traceable records pass lookup checks | A link to that place and trade in search, with known gaps stated. |
| Permit evidence also confirms the role and location | Add the supported work history and its date range. |
| Import, attribution or retrieval fails | Hold the affected claim. Keep valid records accessible with the last reliable date and explain the limitation. |

## 3. Decide what happens to the film

| Situation | Action |
| --- | --- |
| Master approval pending, coverage limited or edition still in production | Leave the default film in place. Publish independently verified directory links as they become useful. |
| A state already has an appropriate film | Reuse it. Link to the original edition record, add the new locality's search link and update the coverage wording. |
| First strong locality in a new state, after master approval | Propose that locality and trade for the next offline edition. Prioritize demonstrated local evidence, useful search results and dependable refreshes. A single county can be featured by name. |
| New localities change the story substantially | Revisit the existing state brief. Reserve a separate metro film for a distinct creative need. |

For a new edition, use the featured locality's launch record as the shared production record. Follow the [Cloudbreak plan](../plans/06-cloudbreak-localization.md) for visual direction, offline rendering, delivery and routing. Review three drawings with lettering hidden, then check the full take and the five-frame grid against the approved master. Keep the fictional crew out of the directory. Show real coverage in the accompanying links and copy.

## 4. Release and revisit

- Run `npm run check` and `npm test` for site changes. Record the test environment, release revision and previous working version. After publishing, repeat the filtered search, profile and source checks. Confirm the launch copy names only covered places.
- For a new film, run the [playback and fallback checks](../plans/06-cloudbreak-localization.md#5-release-and-expand) before enabling the edition. Keep the previous version available. A failed film check leaves directory links intact.
- At the next scheduled refresh, repeat the saved searches and compare source dates and coverage. On failure, follow the [refresh checks](../plans/05-continual-ingestion-architecture.md#3-automated-quality-gates-after-every-run). Narrow the claim or restore the official lookup link. If a featured example becomes misleading, revert that edition to the default. Record the owner, reason and next review.
