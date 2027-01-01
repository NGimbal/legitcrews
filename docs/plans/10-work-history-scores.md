# Plan 10 — Activity, Experience, Specialization and Local Experience

**Directory release.** Show source-linked records with dates, work types, places and the actual period covered. Keep permits, projects, renewals and sites distinct. Preserve excerpts and scope evidence so incorrect assignments can be corrected. A business can be listed with only a license record.

**Later comparisons.** The formulas and minimum windows below apply only to optional numerical comparisons. Under [Plan 13](13-directory-to-recommendations.md), try a factual filter or count first. If a future project brief requires a particular combination of features, verify those features together on an actual job. Separate aggregate scores cannot establish that fact.

These four scores describe different aspects of permitted work. A firm can have a deep history, few recent jobs, a narrow specialty and extensive experience in one neighborhood. Each fact can matter to a different customer. [Plan 09](09-contractor-scores.md) defines the publication, coverage and correction rules.

## Build one work history

Use the last complete calendar month as the cutoff. Work backwards in consecutive 12-month years and three-month quarters. For example, a June 30, 2027 cutoff has a latest year of July 2026 through June 2027. Use the same cutoff for every candidate in the comparison. Display the date range.

- For each confirmed company, trade and [project](08-permit-project-network.md), take the earliest valid issuance for that company’s scope. A plumber joining an existing build can have a later date than the builder. Count the plumber once. Further filings in that trade can enrich scope evidence without increasing volume. Keep canceled, superseded, unissued, owner-builder and ambiguous records out.
- Separate new work from unchanged renewals, administrative changes and final sign-offs. In the exploratory NYC sample, 5,205 of 16,472 linked permit records appeared only as unchanged renewals. Counting those as new jobs would distort recency and volume. A permit is evidence of authorization for a scope, with completion reported only where separately documented.
- Where a reliable parent job is absent, keep a parallel **permit-based** analysis. Require stable permit IDs and tested renewal removal. Show “distinct permits” in place of “projects” throughout that comparison. Until these checks pass, publish raw counts and coverage dates only. Avoid manufacturing projects from shared street addresses.
- Store fields derived from the original permit and source version, including market, site key, geographic confidence, trade, specialty labels, role and evidence links. Use [business summaries and segments](../../scripts/ingest/enrich-segments-and-indexing.mjs) for discovery. A business-wide “residential” label cannot establish that a particular project involved a house.

In each formula, `cap(x)` means clamp the value to the interval from zero to one. Round only the final total to the nearest whole point, with halves rounded up. Apply the [shared eligibility rules](09-contractor-scores.md#public-and-ai-access) before computing. The caps aim to keep very large firms from dominating purely through volume. Test them against each trade’s distribution before release.

## Activity Score

**Value.** A homeowner with a time-sensitive project can identify firms with recent, sustained permit activity. A contractor can see if its most recent filing is missing. The result gives no estimate of available capacity.

Use the most recent 12 months within one market and trade. Let `N` be distinct new jobs, `Q` the number of quarters with a new job, and `D` days since the most recent new job at cutoff.

| Component | Points | Purpose |
| --- | ---: | --- |
| New work | `50 × cap(N / 10)` | Credit repeated activity up to ten jobs. |
| Consistency | `30 × Q / 4` | Distinguish a full year from a single burst. |
| Recency | `20 × cap(1 − D / 180)` | Give a smooth boost to the latest six months. |

With six jobs across three quarters, the latest 45 days ago, the score is **68** after rounding `30 + 22.5 + 15`. An established participant with no new work in a fully covered year gets zero including zero recency points. Unknown dates require review.

**Test.** Compare with latest permit date and raw permit count for predicting a new job in the following quarter. Check seasonal trades separately. A renewal received yesterday must leave all three components unchanged. Show the last new job and renewal dates separately and accept corrections to either event type.

## Experience Score

**Value.** A property owner can distinguish a sustained trade history from a busy recent season. An established contractor can recover credit for older records under a former business name once continuity is verified.

Require five complete years of comparable data. Let `N` be distinct jobs in the selected trade and market and `Y` the number of those five years with at least one. Prioritize accumulated work while reserving substantial credit for persistence.

**Score** = `60 × cap(N / 50) + 40 × Y / 5`.

Thirty jobs in four years earn **68** points, from `36 + 32`. Fifty jobs in one year also earn 68. Show both inputs next to the score so a user can choose between depth and continuity. Display the earliest observed date separately. Never extrapolate the founding date from it.

**Test.** Review sampled histories against archived permits, especially mergers and businesses that changed legal names. A new source backfill should affect the whole eligible market together. Compare shortlists against five-year volume alone for requests explicitly seeking sustained history. Keep a shorter observed history visible as dated counts wherever the five-year feed is incomplete.

## Specialization Score

**Value.** A customer seeking solar work or a heat pump installation can find focused firms that broad trade searches bury. A specialist can flag an incorrectly classified permit and link the relevant scope.

In the exploratory Buffalo sample, 194 heating permits mentioned heat pumps across 42 profiles. The five profiles with the most solar mentions on electrical permits had no overlap with the five busiest electrical profiles. These are keyword findings from linked records, useful for choosing pilot categories. They do not establish the contractor’s precise role.

1. Create a versioned trade dictionary. Start with heat pump installation under HVAC and solar electrical work under electrical. Capture aliases, exclusions, verbs and examples from each source.
2. Label a business’s own permitted scope. For example, “install ductless heat pump” supports installation. “Electrical supply for heat pump” supports electrical work. Exclude “no heat pump”, removals without replacement and incidental mentions. Keep the matched excerpt and rule version for review.
3. Classify each job as a match, a known different scope or unknown for the requested specialty. A project may support multiple specialties. Count it once per specialty. Require at least five classifiable jobs and classifiable text for at least 80% of eligible jobs over 12 months. Show the missing count.

Let `S` be matching jobs and `N` all classifiable jobs in that trade and market. Award 60 points for repeated evidence and 40 for focus. Use ten jobs as a minimum denominator for focus to temper very small samples.

**Score** = `60 × cap(S / 10) + 40 × S / max(N, 10)`.

Eight matches in 16 jobs earn **68** points, from `48 + 20`. Eight in 80 earn **52**. The same number of matches earns the same volume credit. A larger share earns more focus credit. Display the actual fraction, including when the formula uses a denominator of ten.

**Test.** Have reviewers independently label sampled matches, exclusions and unmatched descriptions from each feed. Measure precision and missed matches by category. Compare the first ten results for specialty searches with trade volume and simple keyword counts. Expand the dictionary only after checking errors such as equipment removal, ambiguous abbreviations and assignments to the wrong participant.

## Local Experience Score

**Value.** A homeowner can find firms with a record of work nearby, including companies based across a municipal boundary. A contractor can demonstrate local experience by correcting mislocated jobs. Show licensing jurisdiction separately.

Choose an explicit municipality, ZIP code or supported neighborhood within the market and a trade. Use the past 24 months. Resolve the work site from a reliable parcel or building identifier, then a validated normalized address where necessary. Retain the geographic source and boundary version. A headquarters, license territory or claimed service area can help retrieve candidates but earns no local points.

Let `U` be the number of distinct qualifying local sites and `Q` the number of the eight quarters with local work. Count repeated jobs at one building once for breadth. Separate genuine projects there may still count in different quarters.

**Score** = `60 × cap(U / 10) + 40 × Q / 8`.

Six sites in five quarters earn **61** points, from `36 + 25`. Six jobs at one building in those same quarters earn **31**. Show a summary such as “6 sites in this ZIP · latest job in May.” Keep exact residential locations out of the score explanation.

**Test.** Map sampled records near borders, apartment buildings and duplicate parcel aliases. Require at least 90% of a firm’s eligible jobs in the market to have usable location and site identifiers. Withhold a zero if unresolved locations might contain a match. Compare the results with headquarters distance and raw permit counts using verified nearby work. Publish only the geographic precision that the evidence supports.

## How the scores change a shortlist

The examples below are hypothetical companies in one fully covered market. The dates and counts are illustrative. All four scores use the same trade.

| Evidence | Firm A | Firm B |
| --- | ---: | ---: |
| New jobs, active quarters, days since latest | 8, 3, 45 | 20, 4, 18 |
| Five-year jobs and active years | 30, 4 | 60, 5 |
| Specialty jobs out of classifiable jobs | 7 of 8 | 3 of 20 |
| Local sites and active quarters | 6, 5 | 2, 3 |
| **Activity** | **78** | **98** |
| **Experience** | **68** | **100** |
| **Specialization** | **70** | **24** |
| **Local Experience** | **61** | **27** |

Firm B leads on current volume and history. Firm A leads on this specialty and location. To determine whether Firm A performed the specific work at those local sites, inspect the actual jobs with [Project Match](11-project-match.md).
