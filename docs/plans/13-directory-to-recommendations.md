# Plan 13 — From contractor directory to project recommendations

**Build and operate the directory first.** Someone should be able to find a business or licensee, understand the public record, check the source and find a way to contact the business. A market can offer useful lookup even when we cannot responsibly recommend a single contractor.

The longer-term goal is to answer “Which contractors should I call for this particular project, and why?” Keep that as a separate, opt-in experience. This plan sets the order of work across Plans 01–12. The scoring and matching proposals remain available for later evaluation.

| Stage | What a visitor can do | What unlocks it |
| --- | --- | --- |
| **Now — directory** | Search and browse, inspect dated records, contact a business and report an error. | Reliable sources and tested retrieval for the specific place and trade. |
| **Later — directory comparisons** | Compare documented work and explicitly sort on an explained measure. | The individual measure passes its coverage and accuracy checks. |
| **Long term — recommendations** | Describe a job and receive a short, explained list of options. | A separate product decision and a successful evaluation for that market and kind of work. |
| **After recommendations launch — feedback** | Optionally report whether a suggestion helped. | Consent and a retention policy before collecting reports, then enough reliable outcomes before changing ranking. |

[Plan 14](14-paid-search-pilot.md) proposes one exception to this order: a private matching test for NYC plumbing.

The directory has its own release criteria. No stage requires launching all seven scores, completing national coverage or starting the next stage on a fixed date.

## Build the directory

### Deliver in this order

| Work | Deliverable | Acceptance check |
| --- | --- | --- |
| 1. Establish local coverage | Inventory licensing and permit sources by jurisdiction and trade. Record the last successful check, included dates, caps, failures and known omissions. | Each place page distinguishes searchable records, links to official lookups and gaps in our data. |
| 2. Resolve identities | Give each business and individual a stable profile. Preserve aliases, license classes, issuing authorities, dated roles and affiliation evidence. | Two companies sharing a phone stay separate. An individual’s record is still findable when the employing firm is unknown. |
| 3. Make records findable | Support exact license and name lookup, aliases, place and trade browsing, shareable filters and predictable pagination. | Known lookups work even for sparse profiles. Empty results distinguish no match, limited coverage and retrieval failure. |
| 4. Make the profile useful | Show status as reported, scope, dates, source links, verified business contact details where available and supported permit history. | A visitor can trace each displayed fact. A missing website, phone or permit history does not hide an otherwise valid record. |
| 5. Keep the directory accurate | Refresh sources, review ambiguous links, offer a free correction path and propagate fixes to counts, profiles, APIs and search. | A corrected attribution disappears from the wrong profile and search results. An interrupted import preserves the last good snapshot with its date. |

Use [licensing](01-licensing-ingestion.md), [permits](02-permitting-ingestion.md), [websites](03-website-ingestion.md), [search](04-search-architecture.md) and [refresh operations](05-continual-ingestion-architecture.md) together for each market. Use the [expansion schedule](06-50-state-30-day-efficiency-plan.md) to sequence sources. Measure whether the import improved the directory before calling a market covered.

### What to measure each week

Report by place, trade and source. Count distinct entities separately from raw records. Keep company and individual counts separate.

- **Can people find the right record?** Track correct first results for unambiguous license lookups, correct profiles in the first five name results, trade and place relevance, broken links and unexpected empty results. Maintain a repeatable set of known queries including legitimate empty results.
- **Can people verify it?** Sample visible facts for a working citation, correct entity and date. Report stale sources against their individual schedules, disputed links, duplicate profiles and time to correct errors.
- **Can people contact the business?** Report the share of listed companies with a current public business phone or matched website. Track missing and conflicting details separately. A listed number does not establish that the business answered.
- **Where should ingestion effort go next?** For each market and trade, show records imported, distinct profiles, confirmed company links, usable contact details and supported work histories. Investigate the largest losses between steps. A documented individual or sole proprietor remains valuable even if the company link is unresolved.

For each release, test representative searches, a profile and a correction end to end. Hold back a disputed association or broken feed independently of unaffected listings. Keep lookup available with a coverage notice wherever the underlying facts remain useful.

### First operational priorities

A local NYC check of 2026 permit records illustrates why company resolution deserves attention. The last three columns count ZIP codes with at least three distinct profiles at successive levels of evidence.

| Recorded role | ZIPs observed | Candidate or confirmed profiles | Confirmed company participants | Confirmed companies with phone or domain |
| --- | ---: | ---: | ---: | ---: |
| General contractor | 225 | 215 | 33 | 16 |
| Electrician | 227 | 209 | 0 | 0 |
| Plumbing (P) | 216 | 198 | 0 | 0 |

These are counts of ZIP codes in a development snapshot. They reflect current matching and entity labels, including possible classification errors. The final column checks presence of a contact field only. Three is a diagnostic for future shortlist depth. **It is never a minimum for publishing a directory listing.**

To repeat the check, join `project_participants` to `permits` and `businesses`. Restrict to NYC permits issued in 2026 with five-digit site ZIP codes. Group by ZIP and participant role, then count distinct business IDs at each stage. Always inspect the original license and permit roles before treating a database match as a verified company.

Start with the largest gaps. Audit NYC license-number formatting, license type and the relationship between individual licensees and businesses. In Buffalo, test exact trade and place search and inspect specialty descriptions before adding filters. In DC, confirm references in permit descriptions against original records. Keep improving coverage elsewhere in parallel.

## Preserve evidence without building the engine

Use the existing [provenance model](../data-architecture.md), [permit evidence fields](../../migrations/0008_scoring_evidence_fields.sql), [project tables](../../migrations/0009_permit_project_grouping.sql) and [source lifecycle plan](05-continual-ingestion-architecture.md). Preserve original descriptions, role and event dates, match methods, coverage windows and correction history when available. A confirmed project link and a confirmed contractor role are independent facts.

Current work ends at directory functionality and the evidence needed to maintain it. Defer customer briefs, recommendation endpoints, behavioral tracking, training datasets, lead routing, personalization and model infrastructure. Ordinary search must work without a customer account, saved project or scoring service.

## Later — optional comparisons

Offer named filters first, such as recently issued permits or documented heat pump installations. Use [Plan 09](09-contractor-scores.md) to decide whether an additional published score helps users compare records. Preserve explicit score sorting and machine-readable methodology as later options. Keep ordinary search ordered by relevance.

A contractor can improve the public evidence by correcting an attribution or supplying an authoritative source. Payment, claiming a profile or adding marketing copy cannot change independent evidence. An unscored business stays searchable. Leave a measure unpublished if a simple count is more informative.

## Long term — a separate recommendation experience

### Decide when to pilot

Select one market and one well-documented kind of work. Use synthetic or appropriately consented briefs. Start with the 30 cases in [Project Match](11-project-match.md#how-to-decide-whether-to-ship) and expand to 100–200 representative briefs across markets before broad release. Include uncommon work, underrepresented firms, incomplete records and jobs for which no recommendation is justified.

Compare with the directory as a user would actually use it, including explicit filters. Have two reviewers independently assess the first five results without seeing method or order. Agree on eligibility and comparable-work criteria in advance. Use a separate evaluation set and only information known at the time of each test.

| Decision | Proposed pilot check |
| --- | --- |
| Can we cover this use case? | Identify in-scope briefs expected to have matches before running the test. As a starting hypothesis, aim to supply three distinct, eligible firms with substantiated contact paths for four out of five such briefs. Report valid no-match tests and unsupported briefs separately. |
| Are suggestions better? | Measure the share of returned firms with credible comparable work in the first five. Require improvement over directory search and a simple comparable-job count without reducing coverage to achieve it. |
| Can we explain them? | Require a traceable source for every factual reason and zero known violations of mandatory conditions in the test set. Check for duplicate businesses, affiliate concentration and systematic exclusion of smaller firms. |

These are proposed experiment criteria. If they fail, keep the directory experience, record the missing evidence and fix the underlying data. Launch and disable recommendations independently by market and trade.

### How the recommendation would work

1. **Understand the brief.** Collect scope, trade and place. Offer property details, timing, budget and preferences only where useful. Show the interpretation for editing. Separate requirements from preferences and identify unsupported conditions.
2. **Find candidates.** Combine directory matches with relevant specialties, confirmed local projects and comparable work. Include qualified smaller firms. Deduplicate by verified business identity. Never restrict the candidate pool to the first directory results page.
3. **Check eligibility.** Verify mandatory conditions against dated evidence. Keep unknowns explicit. A high activity score cannot substitute for a required credential. Never infer availability from permits or a willingness to quote from past project values.
4. **Rank and explain.** Start with the deterministic [Project Match calculation](11-project-match.md#calculation). Use the underlying facts from other scores where relevant. Avoid counting one permit several times. Diversify equally relevant options across affiliated firms and show why each matches, comparable projects, limitations, evidence dates and contact paths.
5. **Respect uncertainty.** Return fewer results when necessary. If evidence is insufficient, explain which condition failed and offer a link to ordinary search. Let the visitor decide whether to change a requirement.

For example, a directory search for “Buffalo HVAC” returns matching businesses and licensees. A future request for three installers with heat pump retrofits in pre-1920 houses requires evidence of both attributes on the same work site. If only two qualify, show two. The broader directory remains available.

### Future interfaces and feedback

Keep `/search/`, `/api/search` and `/api/businesses` as directory interfaces. The proposed `POST /api/project-matches` in Plan 11 would power the separate shortlist for people and AI clients. Return the normalized brief, applied constraints, coverage, method version, reasons and citation URLs. A recommendation should never automatically contact a contractor.

Only when piloting, decide whether to persist `project_briefs`, `recommendation_runs` and `recommendation_results` for reproducibility. Store a minimal redacted brief, snapshot and method IDs, candidates, exclusions and explanations. Keep contact details and precise addresses out of shared URLs and public evidence. Define access, retention and deletion before collecting customer data.

Later, opt-in `business_preferences` could record service areas, job sizes and availability with expiry dates. Label them as self-reported. With consent, distinguish impressions and contact attempts from responses, quotes, hires and reported outcomes. Measure confirmed outcomes and response rates separately, including missing feedback. Test for position and exposure bias before using these data to change ranking. Consider learned ranking only after it beats the documented baseline on held-out outcomes.
