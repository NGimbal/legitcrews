# Plan 06 — 48 Continental States + Washington, DC in 30 Days: Cost, Tooling & Throughput Optimization

> How to scale LegitCrews from 1 state (NY: 77,750 pros, 85,576 licenses, 36,456 permits) to **48 continental U.S. states + Washington, DC in 30 days** (de-prioritizing **Hawaii** and **Alaska** to post-30-day backlog) without blowing LLM quotas, Firecrawl credits, Reducto credits, or Cloudflare D1 storage limits.

## 0. What counts as directory expansion

Use the 30-day schedule as a source acquisition target. A jurisdiction can offer useful license lookup even when permits or websites are missing. Track each trade separately as official lookup links only, searchable directory records or searchable records with additional work history. Show the dates and known gaps for each source. [Plan 13](13-directory-to-recommendations.md) sets the product priorities. No score, shortlist or complete project history is required to open a directory market.

1. **Reuse existing fields.** Map permit events, roles, site evidence, dates and original identifiers where supplied in the [ingestion pipeline](../../scripts/ingest/pipeline.mjs). Preserve missing values as unknown.
2. **Track coverage.** Use [source coverage](../../migrations/0007_permit_events_and_coverage.sql) and [lifecycle records](05-continual-ingestion-architecture.md). Distinguish full rosters, capped imports, failed updates and unreviewed sources.
3. **Review one market end to end.** Use the existing [DC adapter](../../scripts/ingest/run-dc.mjs) to test source links, entity classification, search and updates. Apply the [locality launch checklist](../launches/README.md) to each subsequent batch and record the directory and film decisions separately.
4. **Preserve source records.** Keep compact extractions and retain a retrievable original observation. Size storage and export work from measured batches.

---

## 1. The Core Insight: Platform Clustering (7 Adapters, Not 500 Scrapers)

New York took ~2 days because we built the entire foundation (D1 schema, FTS5 search, service areas, UI, Playwright, OCR, Firecrawl, RDAP, logos, work-type classification) from scratch. Across the remaining 49 states (`1,198` vetted sources already in `places/**/sources/*.yaml`), **~80% of all U.S. contractor volume sits on just 7 reusable platforms**:

| Platform Family | Est. Share of U.S. Volume | Adapter Strategy | LLM / Paid API Cost per Run |
|---|---|---|---|
| **1. Bulk State CSV / TXT / XLSX Downloads** (CA CSLB, FL DBPR, TX TDLR, WA L&I, OR CCB, AZ ROC, NJ DCA, CT DCP, MN DLI, NC, VA, UT, NV) | ~55% | Single parameterized `csv-bulk` runner + Zod column map | **$0** |
| **2. Socrata Open Data APIs** (NYC, Buffalo, Chicago, Seattle, Austin, San Francisco, LA, WA, CT, NY, etc.) | ~15% | Single generic `socrata` runner (`places/**/sources/*.yaml` config) | **$0** |
| **3. ArcGIS FeatureServer APIs** (hundreds of county/city permit & contractor feeds) | ~10% | Single generic `arcgis` runner (auto-paginates `resultOffset`) | **$0** |
| **4. Vendor Portals** (Accela Citizen Access, EnerGov, iWorQ, MyGovernmentOnline, Tyler) | ~8% | 1 reusable Playwright/HTTP template per vendor | **$0** |
| **5. ASP.NET WebForms / Oracle APEX / Airtable** (already proven on Westchester, Nassau, Rockland) | ~6% | Reuse existing Playwright templates (`run-ny-westchester-trades-pw.mjs`, `run-ny-nassau-csv.mjs`, `run-ny-rockland.mjs`) | **$0** |
| **6. Government PDFs** (county/city rosters) | ~4% | **3-tier waterfall** (below) — Reducto ONLY for the ~10% gnarly scans | Near-$0 |
| **7. Contractor Websites** | Enrichment | Use HTTP and Firecrawl to close business contact gaps across markets and trades. | Capped |

---

## 2. Strict Cost-Optimization Rules by Tool

### A. LLMs (Frontier Subscriptions vs. Low-Cost Models vs. Zero-LLM)
- **Rule 1 — Never put an LLM in the row-processing loop.** Every adapter is deterministic Node/TypeScript calling `ingestNormalizedLicenses()` from `scripts/ingest/pipeline.mjs`.
- **Rule 2 — Frontier models (Antigravity / ChatGPT Plus / Claude) ONLY for:**
  1. Reverse-engineering a genuinely new portal protocol (1× per platform family, NOT per city).
  2. Writing the 7 generic, Zod-validated adapters.
  3. Unblocking tricky auth/pagination/schema edge cases.
- **Rule 3 — Low-cost / fast models (Helium, Flash, GPT-4o-mini) ONLY for:**
  1. Generating declarative per-source config mappings (mapping column names `LIC_NO`, `BUS_NAME`, `EXP_DT` to our strict Zod schema — TypeScript + Zod catches any mistake at compile/run time!).
  2. Self-healing broken adapters when a Tier 2 cron fails (using one shared `repair-source-adapter` skill + the state's scraping notes).
- **Rule 4 — Parallelize across quota resets:** Split states into independent batches (2–3 states in parallel per session/subscription) using the exact same `pipeline.mjs` contract so every session produces drop-in SQLite/D1-ready data.

### B. Firecrawl (Target: `< 1.5` credits per enriched contractor)
- **Never use Firecrawl for:** Government CSV/Socrata/ArcGIS feeds, static HTML pages fetchable with plain `fetch()`, RDAP/WHOIS (`$0`), or logo extraction (`$0`).
- **Use Firecrawl ONLY for:**
  1. Allocate the planned website discovery sample across markets and trades with contact gaps. Include small firms and records without permits when government identifiers allow independent verification. Measure the share of new, correctly attributed contact paths.
  2. **Mandatory multi-business domain filter BEFORE scraping:** Automatically drop any host appearing across `>= 3` unrelated businesses (saved us ~40% of scrape credits in NY!).
  3. **Direct HTTP first for homepage scrapes, Firecrawl fallback only on JS-rendered / 403 sites:** Fetching the 471 NY candidate homepages with plain Node `fetch()` first resolves ~70% for `$0`, cutting Firecrawl spend per contractor from `1.78` credits down to **`~0.6–0.9` credits**!
  4. **Use `maxAge: 604800000`** on `firecrawl_batch_create` scrapes and export as `zip` (free re-export, full markdown + links).

### C. Reducto (Strict 3-Tier PDF Waterfall — Target: `< 10%` of PDFs hit Reducto)
Never send clean text PDFs to Reducto:
1. **Tier 1 (`$0`):** `pdftotext` / macOS PDFKit (`/tmp/pdftext`) — handles ~75% of government PDFs in milliseconds.
2. **Tier 2 (`$0`):** Local macOS Vision OCR (`/tmp/pdfocr`) or `tesseract` — handles ~15% of clean scanned tables (already proved on Schenectady Master Plumbers: `55/55` parsed cleanly for `$0`).
3. **Tier 3 (Reducto):** Route ONLY the remaining ~10% of multi-column, rotated, merged-cell, or low-DPI scanned PDFs where Tier 1 & Tier 2 fail row-count/schema validation. Always check `ETag`/`Last-Modified` before re-parsing on monthly runs so you never pay twice for an unchanged PDF!

### D. Cloudflare Infrastructure (D1 + R2 + Workers + Cron)
1. **Solve D1's 10 GB ceiling BEFORE scaling to 50 states:**
   - NY is currently `622 MB` in D1 because `extractions.payload_json` (raw Socrata JSON) and `claims` live inside D1.
   - **Immediate optimization:** Store raw observation blobs & full extraction payloads in **Cloudflare R2** (`$0.015/GB-month`, zero egress!), keeping only compact metadata + `storage_uri` + `record_sha256` in D1 (`pipeline.mjs` already emits compact extraction payloads!). That shrinks NY from `622 MB` → `~180 MB`.
   - **50-state storage plan:** Either **shard D1 by region** (e.g., 5 D1 bindings `DB_NE`, `DB_SE`, `DB_MW`, `DB_SW`, `DB_W` — 50 GB total on the `$5/mo` Workers Paid plan!) OR migrate to **PlanetScale Postgres** once multi-state permit volume exceeds 2M+ rows.
2. **Cloudflare Workers Cron (`scheduled()`):**
   - Run **daily** incremental open-data permit APIs (Socrata/ArcGIS `WHERE issued_date >= max_date - 3d`) natively inside the Worker writing directly to D1 + R2 — zero SQL chunk uploads, zero search downtime.
   - Run **weekly/monthly** Playwright + OCR adapters on GitHub Actions, posting normalized JSON batches to an authenticated Worker `/api/ingest` endpoint.
3. **Typesafe / Low-Cost Local Tooling:**
   - **TypeScript + Zod** (`src/lib/ingest-schema.ts`): Define a single strict `NormalizedLicenseSchema` and `NormalizedPermitSchema`. Low-cost models (Helium/Flash) can then write per-state mappers with immediate type/schema validation — zero silent field bugs.
   - **DuckDB / local SQLite staging:** Stage massive state bulk CSVs (CA CSLB ~280k rows, FL DBPR ~400k rows, TX TDLR ~200k rows) locally in SQLite/DuckDB first for fast deduplication, work-segment classification, and QA checks before syncing to production D1/Postgres.
   - **Typesense (optional future search tier):** If FTS5 across 2M+ nationwide contractors ever hits D1 latency limits, a single small Typesense node (~`$20–30/mo` or self-hosted) handles 5M+ geo+text contractor queries in `<10ms`.

---

## 3. Proposed 30-day acquisition schedule for 48 states and DC

| Week | Target Jurisdictions | Strategy & Reusable Adapters Built | Expected Volume |
|---|---|---|---|
| **Week 1 (Days 1–7)** | **CA, FL, TX, WA, OR, AZ, NJ, CT, MN, VA** | Reuse the shared ingestion pipeline across CSV, Socrata and ArcGIS sources. Test the new listings by authority, trade and place. | **~1.2M+ businesses** |
| **Week 2 (Days 8–14): Next 14 Statewide Markets + Washington, DC** | **DC, NC, SC, GA, TN, AL, LA, AR, NV, UT, NM, ID, MT, WV** | Reuse `csv-bulk` / `arcgis` / Open Data DC / ASP.NET Playwright templates; batch 2–3 states/day with low-cost models writing YAML/column maps. | **~450k+ businesses** |
| **Week 3 (Days 15–21): Mid-Tier & Hybrid States** | **MA, MD, PA, OH, MI, IL, WI, IA, KY, MS, OK, DE, RI, ME, VT, NH** | Statewide specialty trades (electrical/plumbing/HVAC/HIC) + top-metro local rosters (Chicago, Philadelphia, Detroit, Boston, Baltimore). | **~400k+ businesses** |
| **Week 4 (Days 22–30)** | **CO, MO, KS, NE, IN, ND, SD, WY**, 50 metro permit APIs and a sample of 10,000 websites | Cover the remaining local licensing markets, refresh 25 high-volume feeds daily and prioritize website discovery where business contact details are missing. | **~2.2M+ total businesses across 48 states + DC** |
| **Post-30-Day Backlog** | **HI, AK** | Deferred out of the 30-day sprint to focus quota & budget on continental metros. | ~40k businesses |

### Weekly QA Checkpoints (Every Friday)
Record the [directory measures](13-directory-to-recommendations.md#what-to-measure-each-week) for each market. Review missing entities, stale feeds and failed lookups before prioritizing additional enrichment.

1. **Zero-orphan provenance:** `100%` of licenses have `observations → extractions → claims`.
2. **Permit-without-license audit:** Investigate any metro where `> 40%` of recent permit holders lack a linked license.
3. **Selective indexing.** Use `is_indexable` for search engine discovery. Confirm that a sparse but valid record remains findable in the directory regardless of this flag.
