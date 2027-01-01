# Plan 09 — Seven scores for choosing a contractor

**Start with the decision a person wants to make.** Someone looking for a heat pump installer may want evidence of similar jobs, while a general contractor assembling a team may care most about repeat working relationships. Give each score its own explanation and sort option. Let people and AI assistants inspect the records behind the answer.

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
| 1. Establish the record | Classify entities, contractor roles, permit events and coverage. Build source-linked work histories. | A reviewer can trace a counted job to its original record, and a replay produces the same counts. |
| 2. Pilot useful searches | In Buffalo, start with heat pumps and solar electrical work. In NYC, link jobs across trades and show repeat pairs. In parallel, verify phones and recover dated website history. | Review the underlying matches and publish counts with dates before turning on each numerical sort. |
| 3. Release individual scores | Start with Activity and Specialization in markets with a full year. Add Local Experience after two years of site coverage, Experience after five years, and Profile wherever all three sources are validated. Historical imports can satisfy these windows. | Meet the score-specific tests. Publish methodology, correction flow, HTML and API results together for each release. |
| 4. Match a project | Use scope and locality first, then add property type, age and size where supported. | Blind review finds better shortlists than existing search. Every required condition has evidence. |
| 5. Decide on Network | Compare the network experiment with counts and repeat pairs over multiple periods. | Release the percentile only if it improves decisions beyond the simpler measures. Keep shared projects available independently. |

## Shared data and calculation plan

1. **Resolve the business.** Start with [observations, extractions and claims](../data-architecture.md). Use [entity_kind](../../migrations/0006_entity_kind.sql) to separate companies and individual licensees. Review ambiguous classifications, including sole proprietors. Award a company work only when its role on the job is supported for that date. A person changing employers cannot carry all past projects to the new firm.
2. **Preserve events.** Extend the [permit adapters](../../scripts/ingest/run-ny.mjs) to retain the original permit identifier, parent job, filing, event type, issue date, contractor role, trade, scope, site key and evidence IDs. Keep amendments, cancellations, sign-offs and renewals as dated events. After reconciliation and deduplication, [group permits into projects](12-permit-project-grouping.md) and [verify participants](08-permit-project-network.md#data-model). Count a business once per project and trade in the work scores.
3. **Measure coverage.** Record the trade, area, source, period covered, successful checks, known gaps, available fields and matching rates. Verify complete pages and date ranges against source totals or sampled registers. A feed capped at the latest 20,000 records cannot establish complete annual coverage from its row count alone.
4. **Compute and store.** After reconciliation, run a proposed offline scoring step alongside [search indexing](../../scripts/ingest/build-search-index.mjs). Store a snapshot ID, score key, business, context, method version, period, status, value, inputs and supporting record IDs. Index snapshot, score key, context, descending value and stable business ID. Expose the [Profile Score table](07-profile-scoring.md) through this same interface. Calculate Project Match for the request using indexed work records.
5. **Refresh and correct.** Refresh profile evidence daily, roll work and network windows at month end and rebuild affected records after corrections, splits or merges. Recompute the whole affected market graph for a changed connection. Publish search and scores together. Retain previous snapshots for repeatable pagination and rollback. Suppress disputed evidence promptly, including in cached results.

## Public and AI access

Extend the [Worker](../../worker/index.js) so the public search page and JSON endpoints use the same filters, scores and evidence. These examples are proposed requests. The default search continues to use relevance.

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
