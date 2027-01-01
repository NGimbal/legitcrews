# Continual Ingestion & Self-Healing Architecture

> How LegitCrews scales scraping across 300+ U.S. jurisdictions at near-zero marginal LLM cost while keeping permit activity fresh and license rosters accurate.

The current objective is to keep the [directory](13-directory-to-recommendations.md#build-the-directory) accurate. Use source lifecycle and audit records (planned in `migrations/0010_source_catalog_lifecycle.sql`) to distinguish discovery, review, successful imports and failures. A discovered source is a lead for review. Only searchable records count toward directory coverage.

## 1. Three-Tier Model & Execution Split

| Tier | Who Runs It | Cost / Run | Responsibility |
|---|---|---|---|
| **Tier 1: Discovery & First Scrape** | **Frontier Model** (high-reasoning) | One-time per source | Research new jurisdiction portals, reverse-engineer tricky protocols (Oracle APEX, Airtable MessagePack, ASP.NET ViewState, ArcGIS FeatureServer, scanned PDF OCR), write the deterministic adapter + scraping notes, and validate against the permit-without-license QA gate. |
| **Tier 2: Continual Ingestion** | **Deterministic Code** (Cron / GitHub Actions / Worker Cron) | **$0 LLM cost** | Execute the vetted adapters on schedule. Every run hashes raw payloads (`content_sha256`), skips unchanged blobs, and upserts only deltas. No LLM in the hot loop. |
| **Tier 3: Drift Detection & Self-Healing** | **Low-Cost Model** (e.g. Helium / Flash) | Only on failure | Triggered automatically when a Tier 2 run fails (HTTP 404 from a renamed dated PDF, changed column header, HTML selector drift, or a spike in `permit_count > 0 AND license_count = 0`). Reads the source's YAML + scraping notes via a **single shared `repair-source` skill**, patches the adapter, runs tests, and opens a PR. |

### Why One Shared Skill + Per-Source Playbooks (Not One Skill Per Source)
- Writing 300–1,000 separate skills bloats agent skill discovery and duplicates boilerplate.
- Instead, maintain **two reusable skills** (`add-source-adapter` for Tier 1, `repair-source-adapter` for Tier 3) paired with **declarative per-source metadata** (`places/**/sources/*.yaml`) and **state scraping playbooks** (`docs/plans/<state>-portal-scraping-notes.md`).
- When a source breaks, the orchestrator hands the low-cost model **only** that source's YAML, its section of the playbook, the error log, and the adapter file.

---

## 2. Optimized Cadences by Record Type & Format

Permits are high-velocity event streams (new jobs every day); licenses are slow-moving state tables (renewals happen monthly/annually).

| Feed Class | Cadence | Sync Mode | Examples |
|---|---|---|---|
| **Open-Data Permit APIs** (Socrata / ArcGIS) | **Daily** (overnight) | **Incremental watermark** (`WHERE issued_date >= max_seen_date - 3 days`) — fetches only ~50–500 new rows/day in <2 seconds. | NYC DOB NOW (`rbx6-tga4`), Buffalo (`9p2d-f3yt`) |
| **Portal / Scraped Permit Feeds** | **Weekly** | Incremental date-range query | Municipal Accela / EnerGov / iWorQ permit portals |
| **Open-Data License APIs** (Socrata / CSV) | **Weekly** | Full snapshot + `content_sha256` skip if unchanged | NY DOL Public Work, Mold, Elevator, Home Inspectors, NYC DOB, NYC DCWP |
| **Browser / Playwright License Portals** | **Bi-weekly or Monthly** | Scheduled GitHub Actions runner (Playwright + Chrome), diffed against prior blob hash | Nassau APEX CSV, Rockland Airtable MessagePack, Westchester Trades |
| **PDF / OCR License Rosters** | **Monthly** | HEAD/ETag check first; only re-download & OCR if `Last-Modified` / `ETag` / `Content-Length` changed | Putnam 13 PDFs, Ulster, Schenectady OCR, Upstate city PDFs |
| **Blocked / FOIL Sources** | **Quarterly** (or weekly health ping for maintenance) | Automated HTTP status check + quarterly FOIL renewal | Suffolk DCA (`403` maintenance), Orange County (Cloudflare `403`) |

---

## 3. Automated Quality Gates (After Every Run)

1. **Volume check.** Compare like-for-like full snapshots. Investigate an unexpected empty snapshot or a drop above 30% before publishing. An empty incremental update may simply mean nothing changed. Preserve the last good data and its actual date on failure.
2. **Permit-without-license monitor:** Track `% of permit-holding businesses with license_count = 0` per jurisdiction. A jump signals either a missing license status (like NYC DCWP's `Ready for Renewal`), a broken license feed, or an entity-resolution regression.
3. **Zero-downtime search sync:** Never `DELETE` live FTS5/service-area rows before replacement chunks finish uploading; use incremental upserts (`INSERT OR REPLACE` / per-business FTS5 updates) or swap tables in production.
4. **License status.** Preserve and display the issuing authority’s exact status and check date. Test that a direct lookup still finds an expired, suspended or revoked credential. Use [directory ordering](04-search-architecture.md#3-directory-ordering) for browse results.
5. **Directory regression checks.** Compare distinct entities, confirmed company links, public contact coverage and known lookup results by place and trade. Audit surprising changes with the planned integrity checks in `scripts/ingest/audit-integrity.mjs`. Suppress a disputed link while reviewing it. Confirm corrections propagate to profiles, search and APIs. No recommendation service is needed for refresh or recovery.
