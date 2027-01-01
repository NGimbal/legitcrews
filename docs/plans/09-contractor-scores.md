# Plan 09 — Seven scores for choosing a contractor

**Current priority.** Build [the directory](13-directory-to-recommendations.md#build-the-directory). Publish the underlying facts and let people search and filter them. The seven measures below are independent proposals. A directory release requires none of them.

**Longer term.** A homeowner looking for a heat pump installer may want evidence of similar jobs. A general contractor may care most about repeat working relationships. Test each comparison against the simpler facts. If useful, give it a distinct explanation and an explicit sort option. A future recommendation can draw on the underlying evidence without requiring all seven scores to exist.

These are proposed scoring methods. The weights and publication thresholds below are pilot settings to test against real searches. No score measures craftsmanship, availability, safety or customer satisfaction. Keep license status and discipline visible alongside the results.

## Which score should a user choose?

| Score and calculation plan | Decision it helps with | What the result should show |
| --- | --- | --- |
| [Profile](07-profile-scoring.md) | Can I corroborate the identity and contact details of the business I’m about to call? | Recent permit, independent government phone matches and dated website evidence. |
| [Activity](10-work-history-scores.md#activity-score) | Which firms have been taking on new permitted work recently? | New work, recency and consistency over four quarters. |
| [Experience](10-work-history-scores.md#experience-score) | Which firms have a sustained record in this trade? | Distinct jobs and years with documented work over five years. |
| [Specialization](10-work-history-scores.md#specialization-score) | Who regularly handles this particular kind of job? | Number of comparable jobs and the share of the firm’s work they represent. |
| [Local Experience](10-work-history-scores.md#local-experience-score) | Who has a record of working in my area, even if their office is elsewhere? | Distinct local sites, frequency and last local job. |
| [Network](08-permit-project-network.md#network-score) | Who is well connected across the local trades? Which firms repeatedly appear on the same jobs? | A market and trade percentile if validated, plus named connections with shared project counts. |
| [Project Match](11-project-match.md) | Which shortlist best fits my specific brief? | Comparable projects, the criteria each meets and facts that remain unknown. |

Present users with a few relevant facts in context. On a heat pump search, lead with matching jobs, nearby sites and links to examples. Keep the full breakdown on the profile. A single overall average would count the same permit several times and obscure why a firm ranked highly.

## What to build first

| Stage | Deliverable | Evidence required to advance |
| --- | --- | --- |
| Now — directory | Resolve companies and individuals, preserve events, verify contact paths and expose dated facts in searchable profiles. | Check known lookups, coverage, attribution and corrections against [Plan 13](13-directory-to-recommendations.md#what-to-measure-each-week). |
| Later — filters and comparisons | Test specialty filters and factual counts. Where coverage permits, try Profile, Activity, Specialization, Local Experience or Experience independently. | Publish an optional sort only when it helps beyond raw facts. Supply the methodology, corrections, HTML and JSON together. |
| Optional network research | Compare repeat pairs, distinct connections and PageRank over several periods. | Require demonstrable value over simpler counts before releasing a percentile. |
| Long term — project recommendations | Evaluate Project Match with a specific brief and explain the resulting shortlist. | Follow the [pilot decision](13-directory-to-recommendations.md#decide-when-to-pilot), independently of network research. |

## Shared data and calculation plan

Steps 1–3 support directory quality now. Defer the scoring infrastructure in steps 4–5 until a comparison pilot is selected. Directory corrections and refreshes continue through [Plan 05](05-continual-ingestion-architecture.md).

1. **Resolve the business.** Start with [observations, extractions and claims](../data-architecture.md). Use [entity_kind](../../migrations/0006_entity_kind.sql) to separate companies and individual licensees. Review ambiguous classifications, including sole proprietors. Award a company work only when its role on the job is supported for that date. A person changing employers cannot carry all past projects to the new firm.
2. **Preserve events.** Extend the [permit adapters](../../scripts/ingest/run-ny.mjs) to retain the original permit identifier, parent job, filing, event type, issue date, contractor role, trade, scope, site key and evidence IDs. Keep amendments, cancellations, sign-offs and renewals as dated events. After reconciliation and deduplication, [group permits into projects](12-permit-project-grouping.md) and [verify participants](08-permit-project-network.md#data-model). Count a business once per project and trade in the work scores.
3. **Measure coverage.** Record the trade, area, source, period covered, successful checks, known gaps, available fields and matching rates. Verify complete pages and date ranges against source totals or sampled registers. A feed capped at the latest 20,000 records cannot establish complete annual coverage from its row count alone.
4. **Compute and store.** After reconciliation, run a proposed offline scoring step alongside [search indexing](../../scripts/ingest/build-search-index.mjs). Store a snapshot ID, score key, business, context, method version, period, status, value, inputs and supporting record IDs. Index snapshot, score key, context, descending value and stable business ID. Expose the [Profile Score table](07-profile-scoring.md) through this same interface. Calculate Project Match for the request using indexed work records.
5. **Refresh and correct.** Refresh profile evidence daily, roll work and network windows at month end and rebuild affected records after corrections, splits or merges. Recompute the whole affected market graph for a changed connection. Publish search and scores together. Retain previous snapshots for repeatable pagination and rollback. Suppress disputed evidence promptly, including in cached results.

## Public and AI access

The [Worker](../../worker/index.js) should serve the same directory facts and filters to people and AI clients. The proposed requests below are future options. The default search continues to use relevance. Reserve `sort=match` for an explicitly requested project comparison once the recommendation pilot is approved.

| Sort | Context | Example question |
| --- | --- | --- |
| `sort=score` | Profile, optionally filtered by place and trade | Which profiles have the strongest documentation? |
| `sort=activity` or `sort=experience` | Market and trade | Which local electricians have the longest sustained record? |
| `sort=specialization` | Market, trade and specialty | Who focuses on heat pumps? |
| `sort=local` | Market, trade and target area | Which plumbers have worked in this ZIP code? |
| `sort=network` | Validated market and trade | Which plumbers have the widest network connections? |
| `sort=match` | [Structured project brief](11-project-match.md#request-and-response) | Who has worked on properties like mine? |

For example, `/api/businesses?place=ny/erie/buffalo&trade=hvac&specialty=heat-pump-installation&sort=specialization` selects an explicit comparison. Resolve each location to a market and return both. Reject missing required context with a list of fields to supply. For unsupported coverage, return eligible businesses with nulls and a reason. Never silently fall back to another ranking.

- **Meaning.** Publish points out of 100 for Profile and the four work scores, a peer percentile for Network and brief-specific points for Project Match. Include the measure, units, scope, evidence date, coverage, sample size, components, explanation, method version and source links. A score of 80 does not imply an 80% chance of a good outcome.
- **Missing evidence.** Separate `unscored` with a reason from an assessed zero. A company with no reliable work history in the market stays unscored. If a known participant has complete records and no qualifying local jobs, it can receive zero for that area. Suppress disputed identities. Show the known facts even when a score is unavailable.
- **Ordering.** Filter first. Sort comparable scored results descending, then by legal name and ID. Place unscored results last. Pin the snapshot, method and normalized query across pages. Keep individual licensees out of company comparisons. Use separate cohorts for different units, periods and markets.
- **Transparency.** Link every score to a versioned methodology with worked examples, change history, limitations and a free correction route. Provide HTML and machine-readable explanations. Show the evidence a contractor could supply, what LegitCrews must repair and when a change would take effect. Payments and profile claims buy no points.

## Release checks

For each market and trade, audit at least 50 randomly chosen positive attributions per new signal and a separate sample of missed or disputed cases. Target at least 48 correct positives. Keep small samples in evaluation. Review false negatives by trade, geography, business size and language before expanding. Record how much of the market remains unscored and why.

Test end-of-month boundaries, duplicate feeds, renamed firms, transfers, corrections, incomplete imports, score ties and HTML/API agreement. Replay past cutoffs using only evidence available then. Compare each score with the simplest useful alternative. Revert to the previous snapshot if a source breaks or if published numbers cannot be reconstructed from their inputs.
