# Plan 11 — Project Match

**Status — long-term proposal.** This is the comparable-project calculation for the [recommendation pilot](13-directory-to-recommendations.md#decide-when-to-pilot). Directory work today is limited to searchable records, source-linked scopes and confirmed work histories. Defer the brief UI, property enrichment for matching, similarity calculation, recommendation endpoints and feedback collection. No matching feature is required for a directory launch.

The wider engine in Plan 13 handles eligibility, finding candidates, avoiding duplicate options and deciding when evidence is insufficient. The calculation here explains similarity for one firm. It never overrides a mandatory requirement.

**Help someone choose whom to call for a specific job.** A high-volume HVAC company might have installed heat pumps in new buildings and serviced boilers in historic homes. A homeowner asking about a heat pump retrofit in a pre-1920 house needs to know which past projects actually combined those features.

Project Match is calculated for a brief. Two people can receive different results for the same contractor. A user can change a preference, inspect the comparable jobs and see why the order changed. An assistant can cite the same records. The result estimates documented similarity, with no claim about price, capacity or quality.

## Collect just enough detail

Start with trade, scope and market. Offer a target location and optional property type, building age and size. Show the interpretation of free text as editable fields. A user can mark conditions as required. Treat “only”, “must” and explicit minimums as constraints. Ask for clarification if an ambiguous term would change eligibility. Show the filters in every result.

- **Hard requirements.** Always require the requested scope on a verified participant’s own work in the selected trade. Check any requested business constraint such as a current applicable license separately. Apply required comparable-job conditions together to each historical job, including any explicit area or distance requirement. Unknown facts cannot satisfy a requirement. Explain empty results and let the user relax a condition.
- **Preferences.** Use the point schedule below. Omit fields the user never requested for everyone. If a feed cannot support a requested field, report the limitation before scoring and offer a revised brief. If an individual record lacks an optional fact, show it as unknown and give no credit for that field. Keep the same denominator for all candidates.
- **Where to search.** The market defines the covered search area. A preferred ZIP code narrows the similarity question. A request for a radius requires reliable site coordinates and a user-supplied center. Never silently substitute a ZIP centroid for an address. Avoid persisting private addresses in URLs, analytics, public examples or explanations.

## Assemble comparable project records

Build from [confirmed project participants](08-permit-project-network.md) and the [scope and location rules](10-work-history-scores.md). Index one record per business, trade and distinct project, with source IDs and dates. Use a common 24-month comparison window for the pilot. Require reliable project grouping and preserve exactly which permit supports each specialty. Link only property facts that apply to the relevant site at the time of the work.

| Feature | Evidence to collect | What can go wrong |
| --- | --- | --- |
| Scope | Trade-specific work description, classified action and equipment | Wiring a heat pump can be mistaken for installing it. |
| Location | Project site in the requested boundary or radius | The business office can be far from the site. |
| Property type | Confirmed permit-level use or dated assessor classification | A company may work on both houses and apartment buildings. |
| Property age | Construction year from a dated property record matched by building or parcel | A parcel may contain several buildings or a replacement structure. |
| Size | Comparable physical units such as building floor area or number of units | Whole-building area and renovated area describe different things. |

Pilot scope and locality first. Add property fields after testing a permitted assessment dataset and checking ambiguous joins. Count a multi-building project once. Require the requested features to describe the same building or leave them unknown. Keep permit valuation as context until comparable reporting is established. It cannot establish a contractor’s actual fee or a price quote.

## Calculation

1. Use the current search filters to find all eligible businesses. Require a confirmed scope match for a comparable project. Keep only projects satisfying every required condition. If the brief asks for three qualifying examples, enforce three distinct projects. When no minimum is specified, one is enough.
2. Score each qualifying project using only requested features. Scope always participates. For location, use the requested area or radius. For type and age, use the requested category and year range. For size, use a user-specified range in comparable units. Each match earns the full weight, each miss or unknown earns zero.
3. Calculate `similarity = 100 × earned weight / requested weight` for each project. Keep the three best projects, breaking ties by most recent qualifying issue date and then project ID. Do not combine the best attribute from different projects.
4. Calculate `Project Match = 0.70 × best + 0.15 × second + 0.15 × third`. Use zero for an absent second or third example. Round once, to the nearest whole point with halves rounded up. The best example carries most of the result. Up to 30 points distinguish repeat experience. Show the number of qualifying jobs and the strongest individual similarity alongside the total.

| Feature | Weight |
| --- | ---: |
| Requested scope | 40 |
| Preferred location | 20 |
| Property type | 15 |
| Property age | 10 |
| Comparable size | 15 |

If a brief contains scope alone, offer [Specialization](10-work-history-scores.md#specialization-score) and a count of matching projects. Reserve Project Match for scope plus at least one other project characteristic. A firm without a verified comparable project remains unscored. Keep it out of the matched shortlist and explain exclusions separately. Do not average the other six scores into this result.

### Worked example

A homeowner wants a heat pump installation and prefers projects in their ZIP code, in a house built before 1920, with 1,500–2,500 square feet. All five features apply. Only installation is mandatory. The following projects belong to one hypothetical contractor.

| Comparable job | Scope | ZIP | House | Pre-1920 | Size | Similarity |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 40 | 20 | 15 | 10 | 15 | 100 |
| B, size unknown | 40 | 20 | 15 | 10 | 0 | 85 |
| C, newer apartment outside ZIP, comparable size | 40 | 0 | 0 | 0 | 15 | 55 |

The contractor earns **91/100** from `70 + 12.75 + 8.25`. If the homeowner requires pre-1920 houses, C drops out and the result is **83/100** after rounding. A different firm with only one perfect match earns **70/100**, with “1 exact example” displayed. A contractor can correct a missing building attribute by linking an authoritative property record for that project.

## Request and response

For the future pilot, propose a read-only `POST /api/project-matches` for structured briefs. The UI and AI clients should share one evaluator. An explicit `sort=match` control can open this experience. Keep the ordinary directory endpoints usable without a brief. Send sensitive inputs only in the request body and exclude them from logs. The following sample illustrates the later property-enriched version.

```json
{
  "place": "ny/erie/buffalo",
  "trade": "hvac",
  "specialty": "heat-pump-installation",
  "preferred": {
    "zip": "14216",
    "property_type": "house",
    "built_before": 1920,
    "floor_area_sq_ft": [1500, 2500]
  },
  "minimum_projects": 1,
  "sort": "match"
}
```

Return the normalized brief, required conditions, unsupported fields, coverage period, snapshot, method version, number of qualifying businesses and a next-page token. Each result includes the score, comparable count, top three project references, per-feature outcomes (`match`, `different` or `unknown`), score contributions, evidence links and relevant license status. Redact homeowner identities and precise residential locations.

Filter and score all eligible jobs before pagination. Index by market, trade, specialty and date, then filter property and location evidence. Bound expensive searches with narrower user-selected criteria if necessary. Avoid ranking only the first page of text matches. Tie equal totals by legal name and ID as in [Plan 09](09-contractor-scores.md#public-and-ai-access).

### Example of a search using several scores

“Find three installers with heat pump projects in pre-1920 homes within five miles, a new permit in the past 90 days and repeated projects with an electrician.”

1. Require installation, building vintage, residential use and distance to hold on the same historical project. Explain any missing property coverage before returning a shortlist.
2. Check the [permit issue date](07-profile-scoring.md#recent-permit) directly. A high total Profile Score alone cannot establish the 90-day requirement.
3. Require at least two distinct confirmed projects with the same electrical contractor in the [network window](08-permit-project-network.md#network-score). Show the shared projects and make clear whether the electrician appears on the comparable installations. If the user requires joint installations, enforce that link on those jobs too.
4. Rank qualifying firms by Project Match and return up to three. If only two qualify, report two and identify the limiting condition. Give the user control over which constraint to change.

## How to decide whether to ship

Use these checks for the matching component. Passing them allows comparison with the complete directory experience in [Plan 13](13-directory-to-recommendations.md#decide-when-to-pilot). Public rollout requires a separate decision for each supported market and kind of work.

- **Check correctness.** Test the worked example, identical resubmissions, one perfect example, a missing preferred feature, unsupported feeds, exact age boundaries, duplicate permits and requirements spread across unrelated jobs. Every required fact must have a traceable source on the qualifying record.
- **Evaluate usefulness.** Start with 30 representative briefs across common and rare specialties, including valid empty results. Have two reviewers judge the top five from current search, a simple matching-job count and Project Match without seeing rank or method. Compare the share with credible comparable projects. Review disagreements and track how often strong candidates disappear because records are incomplete.
- **Release by capability.** Pilot only where full-window coverage and role checks pass. Require zero known hard-filter violations in the test set and better average top-five relevance than both baselines. If results tie, keep the simpler ordering. Test whether the repeat bonus unfairly buries smaller firms by comparing with best-example-only ranking. Recheck after source, classifier or weight changes.
