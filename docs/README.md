# crewlegit directory and product roadmap

Start with [Plan 13 — From contractor directory to project recommendations](plans/13-directory-to-recommendations.md). **The current product is the directory.** Help people find the right company or individual, inspect a public record, contact a business and correct errors. Recommendations are a longer-term goal with their own evaluation and release decision.

## Current work

1. Build coverage with [licensing](plans/01-licensing-ingestion.md), [permits](plans/02-permitting-ingestion.md) and [business websites](plans/03-website-ingestion.md). Preserve the source of every fact.
2. Make the directory useful through [search and profile lookup](plans/04-search-architecture.md). Show coverage limits and give users a correction path.
3. Keep results accurate with [continual ingestion](plans/05-continual-ingestion-architecture.md) and [market expansion](plans/06-50-state-30-day-efficiency-plan.md). Track directory quality by place and trade alongside volume.
4. Use the [locality launch checklist](launches/README.md) and [launch record template](launches/template.md) for each new place and trade. Revisit the same record when coverage changes.

## Proposed pilot

[Plan 14 — Paid search pilot: NYC plumbing](plans/14-paid-search-pilot.md) proposes one private matching search, then credits and MCP access if GCs find it useful. It also covers rate limits, masked fields and other abuse controls.

## Later comparisons and recommendations

[Plan 09 — Seven scores for choosing a contractor](plans/09-contractor-scores.md) describes possible comparisons. Scores, project briefs and personalized shortlists are outside the initial directory release.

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

[Cloudbreak by state](plans/06-cloudbreak-localization.md) covers art direction, offline rendering and homepage delivery. The [film decision](launches/README.md#3-decide-what-happens-to-the-film) explains when to reuse a state film or propose a new one. See [Cloudbreak 09](launches/cloudbreak-09.md) for the live films, routing and release checks.

## Original source inventory

These planning counts describe sources and place pages. Use [Plan 13’s directory measures](plans/13-directory-to-recommendations.md#what-to-measure-each-week) to assess searchable coverage.

| Asset | Count | Notes |
| --- | --- | --- |
| Confirmed states | 50 / 50 | All 50 state licensing frameworks & statutes vetted in `places/<st>/index.md`. |
| Confirmed places | 300 | 50 states + all 138 counties with local license offices + major local-licensing cities + NY. |
| Vetted license sources | 600 | 51 CSV, 23 API, 138 PDF, 15 document, 306 portal, 60 web-page, 7 dashboard. |
| Vetted permit sources | 598 | 92 API, 21 CSV, 30 PDF, 6 document, 419 portal, 16 web-page, 14 dashboard. |
| Housing market coverage | 3,064 counties + 50 states | 6-year Census BPS (units, SF/MF, valuation) + FHFA HPI in `places/market.json`. |
