# Plan 08 — Projects and contractor connections

**Directory release.** Use confirmed project membership to explain a firm’s own permit history. Keep unverified participants separate. The [directory roadmap](13-directory-to-recommendations.md) defers public connections, ranked networks and recommendations. A company with no connections is still eligible for a listing.

**Later question.** Someone researching a general contractor might ask “Which plumbers appear on this contractor’s jobs most often?” A count of shared projects answers that question directly. PageRank can answer a broader question about how connected a firm is across a market.

Keep three measures distinct.

| Question | Measure | Public use |
| --- | --- | --- |
| How well documented is this business? | [Profile Score](07-profile-scoring.md) | Sort eligible profiles and explain each point. |
| How often do these two firms appear on the same job? | Distinct shared projects, with dates and roles | Explore connections from either business and sort by shared projects. |
| How central is this firm in the local network? | Experimental PageRank | Test against simpler counts before publishing a separate network percentile. |

## A project can have several permits

Start with New York City. [NYC Buildings explains how DOB NOW groups filings](https://www.nyc.gov/site/buildings/industry/dob-now-build-faqs.page). The job number ties together an initial filing, additional scopes and amendments. Each filing can have its own permits. Use the jurisdiction, issuing system and official job number as the project key. Preserve the complete filing and permit numbers as evidence.

For example, a job could have the following records.

| Job | Filing | Permit record | Business |
| --- | --- | --- | --- |
| M00000001 | I1 | General construction | A |
| M00000001 | S1 | Plumbing | B |
| M00000001 | S1 | Plumbing renewal | B |
| M00000001 | S2 | Electrical | C |

The result is one project, three businesses and three pairs (A–B, A–C, B–C). The renewal adds no connection. If A and B also appear on another official job, their shared count rises to two. Use “Listed on the same project” because the records alone cannot establish who hired whom, direct collaboration, endorsement or work quality.

### Data model

[Plan 12](12-permit-project-grouping.md) details how to resolve properties, group permits, evaluate address and time windows, and correct project memberships before building the network.

| Record | Fields and rules |
| --- | --- |
| `projects` | Stable ID, jurisdiction, issuing system, official job number, observed date range and grouping method. Make the official key unique within the system and jurisdiction. |
| `project_permits` | Project ID, permit ID, full filing identifier, source extraction and match status. Preserve revisions. Allow one confirmed project per permit within a system. |
| `project_participants` | Project, business, permit, trade, documented role, evidence IDs, match method and review status. Preserve multiple roles, count a business once per project. |
| `business_project_connections` | Derived unordered business pair, project ID and activity date. Unique by pair and project, with links back to the participants. Rebuild after corrections, merges and splits. |

Keep projects with one business. Only generate connections from at least two distinct, confirmed contractor businesses. Require source-specific evidence of role and a reliable business match. Exclude owner-builders, filing agents, applicant-only records, replaced contractors without evidence of participation and unresolved identities. Never infer a directed referral or subcontract from job membership.

Where a city provides a parent permit or explicit related job ID, validate that link before grouping. Buffalo’s current feed has a parcel identifier and permit number. A parcel, similar scope and nearby dates can nominate a match for review. An address alone could combine years of unrelated work in the same building. Keep inferred groups out of public connections and scoring until verified.

## What the local NYC data supports

The [read-only pilot](../../scripts/analysis/nyc-project-network.mjs) used local permits issued November 17 through December 29, 2026. It checked the filing prefix against the original extracted record, excluded owner-builder and unlinked rows, and counted each canonical business once per group. The imported business links are **candidates** pending role and identity review.

| Grouping test | Permit records | Groups | Groups with multiple businesses | Connected businesses | Distinct pairs | Pairs seen together more than once |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| DOB job number | 16,472 | 13,554 | 940 | 1,033 | 956 | 130 |
| Full filing number | 16,472 | 16,039 | 53 | 73 | 41 | 8 |
| DOB job number, exact linked license only | 9,515 | 8,218 | 60 | 95 | 53 | 7 |

Grouping by the parent job reveals cross-trade connections that disappear at the filing level. The last row shows how sensitive the network is to identity matching. It requires every observed applicant license on issued records for a work permit to match the linked license on the same business. Those matches still require role verification.

Two issues need attention before launch. Some plumbing permits have six-digit, zero-padded numbers while the roster has shorter numbers. Test normalization **within license type and issuing authority** and reject ambiguous matches. The [NYC importer](../../scripts/ingest/run-ny.mjs) can also create a business from a person's name. Establish the license holder’s relationship to the firm at the time of the permit before crediting that firm.

## Does straight PageRank help?

Build a graph with one node per participating business and one undirected edge per pair sharing at least one job. Treat each edge as two directions with equal weight. For [standard PageRank](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.pagerank_alg.pagerank.html), follow a connection 85% of the time and restart at a uniformly selected business 15% of the time. A connection to a firm with few neighbors receives a larger share of that firm's rank. Exclude businesses without connections from the calculation and show “Insufficient network data.”

Test a weighted variant too. A project with `n` businesses adds `1 / (n − 1)` to each participating pair. Each business contributes one unit across its neighbors per project. This lets repeat projects matter while limiting the effect of a single large job.

**Initial result.** Plumbing was the most common permit type for nine of the top ten businesses under straight PageRank. To test usefulness, build the graph through December 8, then ask which of its 493 businesses appear on a different shared job first observed December 9–29. Of those businesses, 136 did.

| Early signal | Ability to predict another shared job (ROC AUC) |
| --- | ---: |
| Permit count | 0.717 |
| Weighted PageRank | 0.674 |
| Number of distinct connected businesses | 0.655 |
| Straight PageRank | 0.649 |

An AUC of 0.717 means permit count put the business that appeared again ahead of one that did not in about 72% of such comparisons, with half credit for ties. This test measures future appearances in the feed. Six weeks of incomplete records and business links resolved using the full snapshot limit what we can infer. It gives no evidence about workmanship.

Reproduce from the repository root with `node scripts/analysis/nyc-project-network.mjs`, optionally followed by a local SQLite path. Results change as records are corrected.

## Network Score

**Value.** A general contractor entering a market can discover firms that appear alongside a range of trades. A subcontractor can find potential collaborators. For questions about a specific team, show repeat pairs directly. A business can correct a missing project or challenge an attribution. Website links, self-reported partnerships and reviews create no network edges.

The initial NYC sample illustrates the value of repeat pairs. From November 17 through December 8, 34 pairs appeared on at least two jobs and 338 appeared on one. In the December 9–29 window, 10 of 34 repeat pairs (29%) appeared together on a new job, compared with 24 of 338 single-job pairs (7%). This separate check excluded previously observed jobs. The small sample and provisional identities make these exploratory figures.

### Proposed percentile

1. Build one cross-trade graph for each market using the last 24 complete months of confirmed projects. Count a shared job once using the date both firms are first documented on it. Remove self-links after resolving duplicate businesses. Suppress disputed links and review apparent connections between related entities.
2. Run straight and weighted PageRank as described above. Start all nodes equally and iterate until the sum of absolute changes falls below `10^-12`. Flag runs that fail to converge after 500 steps. Require at least three distinct shared projects over the period for an individual percentile. Retain confirmed smaller histories in the graph and display their counts.
3. Compare each eligible business with other eligible firms in the same trade and market. Require 30 peers including the business for the pilot. Use the midpoint of ties, calculated as `100 × (number below + 0.5 × number tied) / peer count`, with the business included among ties. Round once. For example, 39 lower and two tied among 50 firms place the business at the **80th percentile**. Report the period, group size, distinct connections and shared jobs.
4. Follow the [shared publication rules](09-contractor-scores.md#public-and-ai-access). Recompute monthly and after corrected links. A percentile may move when peers gain projects. Explain those changes separately from corrections to a firm's records.

**Decision test.** Use at least three later evaluation windows with only records available at each cutoff. Compare the ability to predict participation with a new partner against permit volume and distinct partner count. Separately test discovery with reviewers who need a cross-trade shortlist. Run the comparison within each trade and check whether removing one unusually large project changes the leaders. Prefer the simplest method that consistently improves on the counts. If neither PageRank variant does, leave the percentile unpublished.

## Release sequence

These steps apply to a future network feature. Evaluate the value of shared records separately from the percentile. For an eventual recommendation that requires repeated joint work, check the actual project pairs. A central firm may never have appeared with the requested partner.

1. **Verify project membership.** Backfill at least a year of NYC jobs. Review pairs across trades, renewals, license changes and large projects. Check for false merges at shared addresses and missed links between filings. Preserve a correction path for every participant.
2. **Publish useful connections.** Show project dates, jurisdiction, work types, confirmed businesses, roles and permit links on `/projects/{id}/`. Link from both profiles. Omit homeowner identities, unit numbers and private contact details. Offer the same evidence at `/api/projects/{id}` and `/api/businesses/{id}/connections?trade=plumbing&sort=shared_projects`. Count distinct projects, then break ties by most recent shared date and business ID. Return coverage dates and source links for AI citations.
3. **Test network rank separately.** Rebuild monthly using only information available at each cutoff. Compare PageRank with permit volume, distinct partners and repeated pairs across multiple future periods. Test whether it adds predictive value beyond volume and whether reviewers find more relevant connections. Check for domination by one trade, related entities and sparse markets.
4. **Publish only if useful.** Compute on the local cross-trade graph, then compare firms within the same market, trade and period. Show a separate network percentile with the peer count, coverage window, underlying connections and method version. Offer `sort=network` only for validated groups. Otherwise retain shared-project counts and omit the percentile. Neither measure changes the Profile Score.
