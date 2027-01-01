# Plan 04 — Directory search and lookup

## Current objective

Make a record easy to find by license, name, trade or location. The [Worker](../../worker/index.js) already serves search, autocomplete, business results and profiles. Improve these directory paths first. [Plan 13](13-directory-to-recommendations.md) reserves project briefs and ranked shortlists for a separate future experience.

## Historical issues to keep in the regression suite

The original search tests exposed four problems to guard against as coverage grows.

1. **Timeouts and 800–1,400 ms latency.** The original search scanned entire tables and repeated license and permit counts per result. Check latency and query plans on the largest markets after each major import.
2. **Trade and place queries.** Earlier searches missed `plumber new york` when the trade and location were stored in different fields.
3. **Punctuation in business names.** Ampersands in names such as `j&j sass` need consistent tokenization in the index and query.
4. **Noisy source data.** Catch PDF headers or street addresses parsed as company names and check that count updates appear after corrections.

---

## Search architecture

### 1. Indexed lookup

Keep the [existing search migration](../../migrations/0002_search_and_service_areas.sql) and [index builder](../../scripts/ingest/build-search-index.mjs) in sync with published profiles. Recompute the following business fields after ingestion and corrections.
- `license_count INTEGER NOT NULL DEFAULT 0`
- `active_license_count INTEGER NOT NULL DEFAULT 0`
- `permit_count INTEGER NOT NULL DEFAULT 0`

Use the existing FTS5 table for multi-term lookup and prefix matching. Include verified aliases and public place labels in the indexed text. Keep a separate exact path for license identifiers.
```sql
CREATE VIRTUAL TABLE businesses_fts USING fts5(
  business_id UNINDEXED,
  legal_name,
  trades,
  location,
  license_numbers,
  contacts,
  tokenize = 'unicode61 remove_diacritics 2'
);
```
Test multi-term queries such as `plumb* AND buffalo*`, prefix autocomplete such as `maz*` and punctuation in names such as `j&j sass`.

### 2. Parsing and synonyms

Parse license numbers, trades and places before full-text lookup. Treat punctuation as literal user input and test names that contain FTS5 operators. Use a consistent synonym list for the index and the search form.
  - `plumber` / `plumbers` / `plumbing` → `plumbing`
  - `electrician` / `electricians` / `electrical` / `electric` → `electrical`
  - `hvac` / `heating` / `cooling` / `air conditioning` / `ac` → `hvac`
  - `roofer` / `roofing` / `roof` → `roofing`
  - `remodel` / `remodeling` / `handyman` / `hic` / `home improvement` → `home-improvement`
  - `gc` / `general contractor` / `builder` → `general`
  - `mold` → `mold`

Resolve place names against `/search-places.json`, including aliases such as NYC, Brooklyn and Long Island. For `plumber buffalo`, surface Buffalo, New York and apply `trade=plumbing` and `place=ny/erie/buffalo`. Explain inferred filters and make them editable. If the result is empty, offer a separate broader search without changing the original criteria.

Use indexed `licenses.normalized_license_number` for exact and prefix lookup. Show the issuing authority and class for each candidate.

### 3. Directory ordering

The Worker uses one query, in [`worker/directory.js`](../../worker/directory.js), for `/search/`, `/api/search` and `/api/businesses`.

1. Put an exact business name or license number match first. A high permit count never displaces a precise identity match.
2. Then put businesses that have at least one active license and at least one matching permit in the past 12 months.
3. Then sort by the number of matching permits in the past 12 months. A permit matches when it fits the place, trade and project type filters. End with license counts, legal name and ID so pages stay stable.

Sparse records stay in the list, lower down. The median permit value uses the same matching permits and skips values under $100, because filers type $1 when they don't give a value. Project types come from the generated `permits.project_type` column in [migration 0011](../../migrations/0011_permit_project_type.sql).

| Parameter | Meaning |
| --- | --- |
| `q`, `place`, `trade`, `segment` | Text, place path, trade slug and work segment |
| `project` | Project type slug. Repeat it to match any of several |
| `min_value`, `max_value` | Range for the median permit value. Accepts `25000`, `$25,000` and `25k` |
| `unpriced=1` | With a value range, also keep crews whose matching permits have no value |
| `licensed=1`, `permits=1` | Require an active license, or a matching permit in the past 12 months |
| `sort` | `permits` (default), `match`, `newest`, `value-high` or `value-low` |
| `limit`, `offset` | Paging on `/api/businesses` |

Both APIs answer 503 with `directory_unavailable` when D1 fails.

The directory answers who matches the query. Preserve the same interpretation in HTML and JSON. [Optional score sorts](09-contractor-scores.md#public-and-ai-access) can be evaluated later without changing default lookup.

### 4. Search experience

Group suggestions by place, license and contractor. Support arrow keys, Enter and Escape. Include trade and location for disambiguation. Preserve place, trade, segment and permit filters in shareable links. Show what permit coverage exists before someone uses the “Has permits” filter. Link every profile to the record source and a way to report an error.

---

## Release checks

1. Check the expected record and resolved filters on `electric`, `westchester`, `plumber new york`, `plumbing buffalo`, `j&j sass`, `ELEC21-338` and `mazone`. Add a known alias, an inactive license, a sparse record, a duplicate number across authorities and an individual without an employer.
2. Check that autocomplete, full search and the API agree on intent, links and ordering where filters match. Distinguish a coverage gap, a legitimate zero and an unavailable database. Do not return an outage as a successful empty search.
3. Recheck keyboard navigation, shareable filters, stable pagination, incomplete sources, corrections and refreshes. Compare first-result accuracy and response latency with the previous release. Keep the 50 ms search target as a performance objective to measure.
