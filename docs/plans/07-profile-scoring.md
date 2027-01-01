# Plan 07 — Scoring contractor profiles

**Directory release.** Show the license record, business contact sources, dated work evidence, coverage limitations and a free way to report an error. Publish each supported fact independently. A missing phone, website history or permit feed never prevents basic lookup.

**Later comparison.** Under [Plan 13](13-directory-to-recommendations.md), test a **Profile Score** out of 100 that people and AI assistants can retrieve, sort and explain. It answers one question. **How much evidence connects this business to recent permitted work, its published phone number and an established website?** Keep points, score sorting and score improvement prompts out of the initial release.

**Value.** A homeowner choosing between similar company names can check which published phone and website connect to the business on a permit. A contractor can see exactly which record to correct. An assistant can cite the confirming sources when returning a shortlist. See [Plan 09](09-contractor-scores.md) for the other six scores and shared release rules.

Score each canonical business once. Show license status and discipline separately, including on sorted results. The score says nothing about workmanship or whether a contractor is authorized to do a particular job. [Project connections and PageRank](08-permit-project-network.md) answer a different question and contribute zero profile points.

## Proposed scoring rules

| Signal | Maximum | Points awarded |
| --- | ---: | --- |
| Most recent qualifying permit | 40 | 0–90 days ago earns 40, 91–180 earns 32, 181–365 earns 24, 366–730 earns 10, older earns 0 |
| Business phone confirmed across government records | 35 | Award 35 when at least two independent government registers agree on the published number for this business, otherwise 0 |
| Age of the business’s current website | 25 | At least 5 years earns 25, 3 years earns 18, 1 year earns 10, 6 months earns 5, less earns 0 |

Add the highest qualifying award in each row. Use calendar days and completed month or year anniversaries as of a fixed UTC date. These weights are starting hypotheses. A recent permit carries the most weight because it dates a specific business activity. Two independent phone records nearly match it. Website history adds evidence of continuity, but a business can change domains overnight.

**Example.** A permit issued 60 days ago, matching numbers in a state registry and a county license roster, and four years of documented website history earn **40 + 35 + 18 = 93**. Another 50 permits add nothing. If the county roster simply republishes the state data, the phone earns zero and the total falls to **58**.

Track each component as `supported`, `below_threshold`, `unknown` or `conflicting`. Only supported evidence earns points. Keep the denominator fixed. For example, a permit from last month and two unknowns produce 40 documented points. Display “40/100 · 1 of 3 signals documented” with the missing evidence named. Avoid implying that missing permits mean inactivity.

Where LegitCrews lacks the underlying feeds or has yet to validate a signal for a market, publish individual facts and mark the total **Unscored** (`null`). Do the same if there is no assessable evidence or business identity is disputed. Reserve zero for an assessed profile with no qualifying points. Never compare scores calculated with different weights or silently rescale for missing sources.

## What counts as evidence

### Recent permit

Use the latest valid `permits.issued_on` for an issued or subsequently completed permit. Exclude applications, voided or canceled records, owner-builders, missing or future dates and rows that name only an applicant with no confirmed contractor role. A refresh or sign-off cannot restart the clock.

Use the issuance for new work on the contractor’s own scope. A later unchanged renewal or administrative amendment cannot refresh the score. Reconstruct the original event from the filing history. Withhold recency credit when the original date is missing and only a renewal is known. [Activity](10-work-history-scores.md#activity-score) separately measures repeated work.

Require a unique contractor license match in the issuing jurisdiction or a reviewed business match with independent corroboration. Save the match method and source row. [New York reconciliation](../../scripts/ingest/reconcile-ny-trades-and-permits.mjs) can assign a license through a contact name or truncated business name, so a populated `license_id` alone is insufficient. Deduplicate by issuing authority and permit number, applying corrections before selecting the latest permit.

### Confirmed business phone

Start with `businesses.primary_phone`. Normalize it and each active business `phone` claim with [normalizePhone](../../scripts/ingest/db.mjs). Require a valid business number and two current records that independently identify the business by license or by legal name or DBA plus business address. Avoid circular confirmation when the number itself drove a merge.

Join claims through `observations` to `sources`. Allow only government license or permit records with an explicit business phone field. Assign an origin ID to each underlying register. Multiple rows, renewals, API and PDF copies, and mirrored portals count once. Exclude websites, personal contacts, applicant numbers and placeholders. Withhold points for unresolved sharing across businesses or conflicting current records. Recheck when a source replaces or withdraws a number.

For the pilot, require both records to be current in their latest successful snapshots, checked within 12 months. A fresh download of an expired record does not qualify. Describe the result as “Phone matches two government records.” Reachability remains untested.

### Website age

Measure the earliest dated evidence of **this business on its current domain**. Require a live ownership match now and a dated earlier page showing the same business, such as an archived contact page with a matching license number or business name and address. Retain the capture date, URL and supporting observation. Use the earliest qualifying capture after any ownership change.

Start with saved [website observations](../../scripts/ingest/ingest-website-observations.mjs). Backfill from permitted historical snapshots where available. Domain registration, footer years, claims about founding dates and `last_crawled_at` alone cannot establish website age. A single crawl leaves history unknown. Retract credit for a parked or reassigned domain. Say “Website documented as early as 2022” to reflect what the evidence proves.

Use [registration metadata](../../migrations/0004_website_whois.sql) to flag histories for review. For example, if an archived page predates the current registration, check for a lapse or transfer before counting the earlier period. Display registration and verified business website history as separate facts.

## Public search and AI access

Serve the same precomputed score, evidence and sort order through the [Worker](../../worker/index.js) and the public site. The following routes and parameters are proposed.

| Surface | What a visitor or assistant can do |
| --- | --- |
| `/search/?place=ny/new-york-city&trade=plumbing&sort=score` | Choose **Highest Profile Score**, share the filtered list and open the breakdown on any result. Keep relevance as the default. |
| `/api/businesses?place=ny/new-york-city&trade=plumbing&sort=score&limit=10` | Retrieve the same ordered results as JSON without signing in. Return the resolved filters, snapshot, number scored, total matches and next page link. |
| `/businesses/{id}/` and `/api/businesses/{id}` | Read the overall score, component points and limits, evidence dates, source links, coverage gaps, license details and correction options. |
| `/methodology/profile-score/` | Read the current formula, worked examples, eligibility rules, coverage by source and date, limitations, update schedule and version history. Keep older versions addressable. |

Apply query, trade, place and permit filters **before** sorting the full matching set. For `sort=score`, order scored profiles by total descending, then legal name and business ID ascending. Put unscored profiles last. Paginate after ordering and pin subsequent pages to the same published snapshot. Mark any entirely unscored list as such. A caller asking for the highest score must never silently get relevance order. Share this logic with `/api/search` and preserve the sort through filter changes.

Example score object for the 93-point profile above, with supporting records available from the profile detail response.

```json
{
  "profile_score": {
    "value": 93,
    "maximum": 100,
    "status": "scored",
    "as_of": "2026-12-31",
    "version": "1",
    "methodology_url": "/methodology/profile-score/v1/",
    "components": {
      "permit": { "points": 40, "issued_on": "2026-11-01" },
      "phone": { "points": 35, "independent_registers": 2 },
      "website": { "points": 18, "documented_since": "2022-12-31" }
    }
  }
}
```

Include absolute profile and evidence URLs for citation, and a plain-language definition in the API documentation and response metadata. Publish an OpenAPI description with sample requests, null semantics and rate limits. Render the same facts in server-generated HTML. Preserve the Worker's existing `is_indexable` rule and business sitemap. Add the methodology to the [site sitemap](../../src/pages/sitemap.xml.ts). Keep arbitrary search combinations out of the sitemap. Describe the score as evidence strength and avoid star ratings or review markup.

## Help contractors improve their score

Give every profile a free **How to improve this score** section. Show the evidence already counted, what would change the result, and when it will be checked again. Distinguish steps the contractor can take from gaps LegitCrews must resolve.

| Example finding | Suggested next step | Potential change |
| --- | --- | --- |
| A recent permit is missing | Submit the issuing authority, permit number and contractor role so we can check the match. | A qualifying 60-day-old permit replaces a 10-point permit with 40, a gain of 30. |
| Only one register lists the current phone | Correct outdated business details with the relevant agency or point us to another independent current record. | A second confirmed match adds 35. |
| Website history starts four years ago | Provide a dated archived page that identifies the business, or wait for the fifth anniversary. | Five documented years add 7 over the current 18. |
| We have no local permit feed | Suggest an official source or request a coverage update. | Show a coverage notice. Do not tell the business to obtain unnecessary permits. |

Allow a correction or dispute against each fact, including a mistaken project attribution. A submission opens a review with a tracking ID. Verify the source, record the decision, recalculate affected profiles and explain any change. Show the next scheduled age threshold and any points due to expire. Payment, profile claims, duplicate submissions and unsupported self-reports earn no points.

## New York pilot

The December 31, 2026 local D1 snapshot contained **77,750 profiles**, classified as 51,859 companies and 25,891 individual licensees. These counts describe candidates across both kinds before identity and role checks.

| Evidence available | Businesses | First step |
| --- | ---: | --- |
| Linked to a 2026 non-owner-builder permit | 5,465 | Audit Buffalo and NYC contractor roles and match methods. NYC issue dates in this sample start November 17, so backfill before comparing activity across cities. |
| Primary phone matches active claims from at least two government source IDs | 2,322 | Check independence and shared lines, starting with Putnam and Westchester. |
| Profile linked through the websites table | 230 | Of these, 229 have registration dates. Website observations span one day. Collect historical captures before using age in ranking. |

## Implementation and release

During directory work, implement the evidence and correction paths in step 1. Steps 2–5 belong to a subsequent comparison pilot. Validate whether showing points improves people’s ability to identify the right firm compared with the same sourced facts alone. Keep the facts available even if the pilot fails.

1. **Preserve evidence.** Extend the [ingestion model](../data-architecture.md) with register origins, permit match methods and dated website ownership evidence. Backfill from original extractions. Mark unverifiable links unknown.
2. **Compute offline.** After reconciliation and deduplication, materialize `business_profile_scores` keyed by business ID and snapshot ID. Store the scoring version, as-of date, total, component points, states, reason codes and supporting record IDs. Recompute affected businesses after ingestion, corrections, merges or splits, and daily for aging. Publish scores and search data in the same snapshot. Keep prior snapshots for pagination and rollback.
3. **Validate attribution.** Test every date boundary, duplicate feeds, shared phones, withdrawn claims, domain transfers and repeat runs. Review 50 randomly selected positive matches per signal against original records, plus near misses. Target at least 48 correct attributions out of 50 for each signal. Keep signals with insufficient samples in evaluation.
4. **Test the weights.** Compare the top ten results from current search, the proposed weights and equal weights for the same trade and place queries. Hide scores and ordering from reviewers. Check relevance and corroboration against original sources. Break results down by trade and jurisdiction. Monitor the share left unscored and how often corrections change the top ten.
5. **Publish in stages.** Compute privately first. Launch the methodology, correction flow and source-linked facts before enabling numerical scores and explicit sorting together in validated markets. Check HTML and JSON parity, ties, nulls, pagination, corrections and version rollback. Keep exact lookups and relevance search independent of the opt-in score sort.
