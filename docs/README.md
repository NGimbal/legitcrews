# LegitCrews architecture, data and contractor scores

This directory documents the LegitCrews data layer, provenance model, and ingestion plans that turn our Git-versioned source registry (`places/**/sources/*.yaml`) into verified contractor profiles, permit histories, and local market pages.

## Contractor scores

Start with [Plan 09 — Seven scores for choosing a contractor](plans/09-contractor-scores.md). It maps each score to a decision and defines the shared data, rollout, public search and AI access.

| Calculation plan | What it covers |
| --- | --- |
| [Plan 07 — Profile Score](plans/07-profile-scoring.md) | Permit recency, government phone confirmation, website history and free corrections. |
| [Plan 08 — Network Score and project connections](plans/08-permit-project-network.md) | Shared projects, repeat business pairs and the NYC PageRank experiment. |
| [Plan 10 — Work history scores](plans/10-work-history-scores.md) | Activity, Experience, Specialization and Local Experience, with a side-by-side comparison. |
| [Plan 11 — Project Match](plans/11-project-match.md) | Rank contractors against a specific brief and explain the comparable projects. |

## Architecture and ingestion

| Document | Scope |
| --- | --- |
| [Data Architecture & Schema Review](data-architecture.md) | Review of the current Astro content schema and specification of the 4-layer provenance & entity model (`observations` → `extractions` → `claims` → `businesses`, `contacts`, `contact_business_links`, `licenses`, `permits`, `websites`). |
| [Plan 01 — Licensing Data Ingestion](plans/01-licensing-ingestion.md) | Phased ingestion of all **600** vetted state and local license sources across bulk CSV/API, PDF/document rosters, and shared municipal SaaS portals. |
| [Plan 02 — Permitting Data Ingestion](plans/02-permitting-ingestion.md) | Phased ingestion of all **598** vetted permit sources across high-volume open-data APIs (ArcGIS, Socrata, Carto, CKAN), shared municipal SaaS portals, and monthly permit reports, plus permit-to-contractor resolution. |
| [Plan 03 — Contractor Website Ingestion](plans/03-website-ingestion.md) | Discovery, crawling, structured extraction, and government-claim cross-verification for contractor websites. |
| [Plan 12 — Grouping Permits into Construction Projects](plans/12-permit-project-grouping.md) | Property and project tables, matching by official job or site and date, NYC benchmarks, review and corrections. |

## Film and homepage

[Plan 06 — Cloudbreak by state](plans/06-cloudbreak-localization.md) recommends releasing one film at a time as local contractor records become searchable. It also outlines a five-film creative pilot. Localization is on hold until the revised New York film is approved.

## Current Repository Inventory (Baseline)

| Asset | Count | Notes |
| --- | --- | --- |
| Confirmed states | 50 / 50 | All 50 state licensing frameworks & statutes vetted in `places/<st>/index.md`. |
| Confirmed places | 300 | 50 states + all 138 counties with local license offices + major local-licensing cities + NY. |
| Vetted license sources | 600 | 51 CSV, 23 API, 138 PDF, 15 document, 306 portal, 60 web-page, 7 dashboard. |
| Vetted permit sources | 598 | 92 API, 21 CSV, 30 PDF, 6 document, 419 portal, 16 web-page, 14 dashboard. |
| Housing market coverage | 3,064 counties + 50 states | 6-year Census BPS (units, SF/MF, valuation) + FHFA HPI in `places/market.json`. |
