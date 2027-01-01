# Plan 04 — Fast, High-Relevance Global Search (D1 FTS5 + Query Understanding)

## Diagnosis of Current Search Failures

Live testing against `https://legitcrews.nicolas-a28.workers.dev` revealed four concrete root causes:

1. **500 errors & 800–1,400ms latency**: `worker/index.js` currently runs `LIKE '%q%'` full-table scans over 54,133 `businesses` + correlated `EXISTS` / `COUNT(*)` subqueries against 53,992 `licenses` and 8,944 `permits` on every search. Under Cloudflare D1's query budget, complex queries time out or return `500`.
2. **Multi-word `<trade> <location>` queries return 0 results**: Queries like `"plumber new york"` or `"plumbing buffalo"` fail completely because `LIKE '%plumber new york%'` expects the entire phrase to appear verbatim inside a single column.
3. **Punctuation & special characters break matching**: Queries like `"j&j sass"` fail or crash when combined with `LIKE` / `EXISTS` scans and unnormalized ampersands.
4. **No denormalized ranking signals or PDF name cleanup**: Ranking requires recomputing license/permit counts on the fly, and a handful of PDF-parsed rows still contain trailing street addresses or header fragments.

---

## Architecture for Super-Good Search (< 20ms on Cloudflare D1)

### 1. Precomputed Rollup Columns + SQLite FTS5 Virtual Table (`migrations/0002_search_fts.sql`)
Add denormalized columns to `businesses` (kept in sync by ingestion & a fast backfill SQL):
- `license_count INTEGER NOT NULL DEFAULT 0`
- `active_license_count INTEGER NOT NULL DEFAULT 0`
- `permit_count INTEGER NOT NULL DEFAULT 0`
- `search_text TEXT` (denormalized searchable blob: `legal_name`, `dba_names`, `trades`, `city`, `state`, `zip`, `jurisdiction_labels`, `license_numbers`, `license_types`, `contact_names`)

Create a native **SQLite FTS5** index in D1:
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
- **Why FTS5 on D1?** Native inverted index inside SQLite: multi-term `AND` queries (`plumb* AND buffalo*`), prefix autocomplete (`maz*`), punctuation-safe tokenization (`j&j sass` → `j` `j` `sass`), and built-in **BM25 relevance scoring** in **5–15ms** instead of 1,400ms full scans.

### 2. Lightweight Query Parser & Synonym Expansion (in `worker/index.js`)
Parse every user query into structured intents before hitting FTS5:
- **Sanitize & tokenize**: Strip FTS5 operator characters (`"`, `*`, `^`, `&`, `:`, `(`, `)`) so no user input can ever cause a SQL/FTS syntax 500!
- **Trade synonym expansion**:
  - `plumber` / `plumbers` / `plumbing` → `plumbing`
  - `electrician` / `electricians` / `electrical` / `electric` → `electrical`
  - `hvac` / `heating` / `cooling` / `air conditioning` / `ac` → `hvac`
  - `roofer` / `roofing` / `roof` → `roofing`
  - `remodel` / `remodeling` / `handyman` / `hic` / `home improvement` → `home-improvement`
  - `gc` / `general contractor` / `builder` → `general`
  - `mold` → `mold`
- **Place detection**: Match tokens against `/search-places.json` (plus aliases like `nyc` → `ny/new-york-city`, `bk`/`brooklyn` → `ny/kings`, `long island` → `ny/nassau` + `ny/suffolk`). When a user types `"plumber buffalo"`, we automatically:
  1. Surface **Buffalo, New York** in the Places section, AND
  2. Query FTS5 + filter by `trade = plumbing` & `place = ny/erie/buffalo` (with graceful fallback to full FTS5 `AND` if strict filter is empty)!
- **License-number detection**: Exact/prefix match on `licenses.normalized_license_number` (indexed!) so typing a license number like `ELEC21-338` jumps straight to the exact contractor.

### 3. Composite Ranking Formula
Rank results cleanly by combining:
1. Exact license-number match (top)
2. FTS5 `bm25(businesses_fts, 0, 10.0, 5.0, 4.0, 8.0, 3.0)` (weighting business name > license # > trade > location > contact)
3. Verification & activity boost: `+ active_license_count * 2 + log(1 + permit_count) * 3` so active, permit-pulling contractors always outrank stale or unlinked records.

### 4. Instant UX Polish
- **Zero-crash error handling** in `/api/search` and `/search/` (never return raw Cloudflare 500 HTML).
- **Rich instant dropdown** in the global search bar: grouped into **Places**, **Licenses**, and **Contractors** with keyboard navigation (`↑` / `↓` / `Enter` / `Esc`), trade badges, and city/state.
- **Filter chips & facets** on `/search/`: one-click trade pills (`Electricians`, `Plumbers`, `Home improvement`, `HVAC`, `Mold`, `Public work`), county/city selector, and `Has permits` toggle.
- **PDF data hygiene pass**: Clean out stray header/address-only rows from PDF rosters so top search results are 100% real contractor names.

---

## Rollout Order
1. Apply `migrations/0002_search_fts.sql` (add denormalized counts + `businesses_fts` virtual table + populate in local & remote D1).
2. Run a quick cleanup pass on noisy PDF-parsed business names.
3. Upgrade `worker/index.js` with FTS5 queries, safe tokenizer, trade/place query parser, and composite ranking.
4. Upgrade the header autocomplete dropdown (keyboard nav + grouped results) & `/search/` filter chips.
5. Deploy to Cloudflare Workers and verify all test queries (`electric`, `westchester`, `plumber new york`, `plumbing buffalo`, `j&j sass`, `ELEC21-338`, `mazone`) return **200 OK in < 50ms**!
