# Plan 12 — Grouping permits into construction projects

**Create a project record between properties and permits.** One house can undergo a kitchen renovation in March and a roof replacement in September. The renovation alone may involve building, plumbing and electrical permits. Customers should see two projects, the permits behind each one and the work attributable to each contractor.

Use an official job identifier whenever available. Where it is missing, use the property and issue dates to find plausible matches. Require corroboration before combining records publicly. A permit can remain unassigned, and a confirmed project can have just one permit.

**Directory scope.** Use confirmed links for accurate work histories and to avoid counting renewals as new jobs. Keep a permit findable when no project is known. A profile can go live without inferred groups, long historical windows or an assigned project. Keep ambiguous candidates private.

**Later use.** The same records can support [contractor connections](08-permit-project-network.md#data-model), [comparisons](09-contractor-scores.md) and [recommendations](13-directory-to-recommendations.md). Preserve evidence for those uses without making them dependencies of directory ingestion.

## Why address and time need a second check

We tested 16,473 NYC work permits issued November 17 through December 29, 2026 against 13,555 distinct DOB job numbers. The sample includes 1,912 official jobs with multiple permits. We included permits even when the contractor was unknown because this test concerns the job itself.

| Maximum span from first permit | Groups with multiple permits | Groups mixing different job numbers | Official multi-permit jobs split across groups |
| --- | ---: | ---: | ---: |
| Same day | 1,688 | 704 (42%) | 1,218 (64%) |
| 7 days | 2,685 | 1,421 (53%) | 666 (35%) |
| 14 days | 2,970 | 1,695 (57%) | 396 (21%) |
| 30 days | 3,204 | 1,913 (60%) | 86 (4.5%) |

To reproduce, start with one canonical row per issued work permit. Check the original `job_filing_number` against the permit prefix as in the [NYC pilot](../../scripts/analysis/nyc-project-network.mjs). Reserve the borough letter and eight digits as the reference job ID. Group by borough and street address including house number, ignoring case and repeated whitespace. Within each address, sort by issue date and permit number. Start a group on the first date and include permits up to and including the limit. The first permit beyond the limit starts a new group.

The two error measures have different denominators. A mixed group contains more than one official job ID. A split job appears in more than one group. Both can happen at the same property. Official filings are a useful benchmark, though separate jobs can belong to a broader development. This short NYC sample also misses work outside the observed dates.

**Decision.** Use 30 days as an initial search window for candidates. Even a same-day match needs additional evidence. In a separate pairwise check, only 1,806 of 6,712 permit pairs involving different linked businesses at the same address within 30 days shared a DOB job number. Creating contractor connections from those proximity matches would be especially risky.

## Data model

Retain the original permit records and source history. [Migration 0009](../../migrations/0009_permit_project_grouping.sql) defines the core project tables and property links alongside [permit coverage](../../migrations/0007_permit_events_and_coverage.sql) and [evidence fields](../../migrations/0008_scoring_evidence_fields.sql). Use the existing [backfill](../../scripts/ingest/backfill-permit-project-evidence.mjs) as a starting point. Audit how each adapter sets participant confidence, especially where a linked license was inferred from a name.

| Table | What to store | Key rule |
| --- | --- | --- |
| `properties` | Stable ID, jurisdiction, parcel and building identifiers, normalized address, property type and geographic confidence | A parcel can contain several buildings. Retain source-specific identifiers and address aliases with their evidence. |
| `projects` | Stable ID, primary property, issuing system, optional official job number, scope, first and last observed event, status and grouping method | Enforce uniqueness for an official job within its jurisdiction and issuing system. Dates and names can change without changing the ID. |
| `project_permits` | Project ID, permit ID, full filing number, decision, method, confidence category, rule version, supporting extraction IDs and review dates | Permit several candidate links but at most one current confirmed membership per permit. Keep superseded decisions. |
| `project_participants` | Project, permit, business, role, trade, relevant dates, evidence IDs and verification state | Require independent evidence for each contractor’s role. Derive the distinct participant list from confirmed records. |
| `project_decisions` | Previous and replacement memberships, reason, reviewer or rule version, timestamp and source evidence | Record confirmations, rejections, merges, splits and reversals. Preserve reviewed decisions across reimports. |

Store unit or suite and building identifiers on the permit’s site evidence. Support explicit multi-building projects with a project-to-property join when needed. Keep the site of each permit available for [Project Match](11-project-match.md). Index by jurisdiction and official job, property and issue date, permit and decision, and participant and project. Enforce the confirmed-membership rule with a partial unique index.

## How to assign a permit

### 1. Preserve the original evidence

Extend the [ingestion pipeline](../../scripts/ingest/pipeline.mjs) to retain the origin of a parent reference, original issue date, building, unit, work area and source locator. Preserve the raw address. Normalize street suffixes, directionals and unit labels by jurisdiction. Distinguish an unknown unit from work explicitly covering an entire building. Never group by ZIP code, contractor office or coordinates alone.

Resolve duplicate exports and permit revisions first. Attach renewals and amendments to the original permit when supported by a source link. Preserve their dates and statuses in the timeline. They cannot restart the matching window or create new work. Withhold canceled and voided work from counts. Record completion only when the authority documents it.

### 2. Apply evidence in order

| Evidence | Decision |
| --- | --- |
| Validated official job ID or structured parent relationship | Assign directly, even across long gaps. Quarantine contradictory identifiers or unexpected site conflicts for review. |
| Permit number quoted in a description | Resolve the target in the correct issuing system. Check whether the language actually links the work, then verify site and scope. Keep unresolved references pending. |
| Same building or reliable address, nearby issue dates and independent scope evidence | Propose a candidate with explicit reasons. Require review in the pilot. |
| Only an address, trade pairing, contractor name or nearby date | Leave separate. Keep the evidence available for later matching. |
| Different official job IDs, incompatible buildings or conflicting known units | Block automatic grouping. Preserve official jobs separately even if a larger development connects them. |

Keep `confirmed`, `candidate`, `rejected` and `superseded` as membership decisions. Separately record whether evidence is official, corroborated or weak. A reviewer can confirm a corroborated inference without converting it to an official job number. Never invent a numeric probability from uncalibrated rules.

### 3. Use property-specific matching rules

The following are settings to test, starting with the first qualifying issuance at a site.

| Property | Candidate rule | Review safeguard |
| --- | --- | --- |
| Single-family home | Search 30 days for a shared scope, such as several permits describing the same kitchen remodel. | A nearby roof or fence permit stays separate without evidence tying it to the remodel. |
| Multifamily or mixed-use | Search 14 days within the same confirmed building and unit or documented common area. | If the unit is missing, require an explicit reference or a distinctive shared work area and scope. |
| Commercial or campus | Search 30 days within the same building and suite, tenant improvement or named phase. | Parcel agreement alone cannot connect separate buildings or tenants. |
| Unknown property type | Search seven days at the same normalized site. | Require a specific shared reference or manual confirmation before merging. |

Compare each proposed permit with the entire group. Never extend a window just because the newest permit is close to the last one. Three permits on days 0, 25 and 50 cannot become a single 30-day group through a chain of pairwise matches. Where two projects fit, present both for review. A confirmed official relationship can resolve the ambiguity later.

**Example.** A building permit for a kitchen remodel on March 1 and a plumbing permit naming the same kitchen on March 9 become a candidate. A reviewer can confirm the link from the original filings. A March 10 roof repair at that address stays separate. An April renewal attaches to the original permit and adds no project. A permit at another unit in the same building cannot inherit the kitchen’s contractor list.

## Pilot and rollout

1. **Audit the backfill.** For NYC, check preserved job numbers, filing types, units and building identifiers against stored extractions. For Buffalo, sample `sbl` parcels and property classifications. For DC, check each [description-derived reference](../../scripts/ingest/run-dc.mjs) independently. In the original pilot, 250 of 686 references resolved to a permit in the same 2026 feed and 227 matched its parcel. Search earlier years for missing targets before rejecting them.
2. **Build privately.** Run after entity reconciliation and before score calculation. First materialize official projects. Generate remaining candidates using indexed site and date lookups. Record conflicts and alternative matches. Reprocess both the old and new property when an address changes. Preserve prior group IDs and reviewed rejections on replay.
3. **Evaluate without exposing the answers.** Hide job IDs and references derived from them while testing inference against NYC. Separate development and evaluation sets by property and time. Backfill data on either side of the evaluation window. In Buffalo and DC, independently review original records for sampled proposed links and likely missed links. Track mixed groups, split jobs, membership errors, false business pairs and unassigned permits by property type, source and market.
4. **Publish in stages.** Release official and individually reviewed projects first. Keep inferred links private until reviewed. Before considering automatic confirmation for a particular rule and property type, pilot at least 200 independently reviewed proposed links, target at least 99% correct memberships and investigate every false contractor connection. Compare missed matches with the address-only baseline. These are proposed release criteria. A small or inconclusive sample stays under review.
5. **Make corrections reversible.** Let visitors dispute a permit or contractor attribution. Remove disputed links from public calculations while checking the evidence. Preserve redirects for merges and a history of replacement IDs for splits. Rebuild affected counts, connections, scores and cached responses together. Keep the prior snapshot available for rollback.

## What becomes public

- **Project portfolios and timelines.** Display the general location, documented scope, trade sequence, event dates, verified participants, grouping basis and source links. Omit homeowner identities, unit numbers and precise residential locations from summaries and API responses.
- **Contractor scores and connections.** Count each qualifying firm once per project and trade for [work history](10-work-history-scores.md). Require confirmed membership and a verified role for [network connections](08-permit-project-network.md). Show only the scope attributable to that participant. Keep permit-based and project-based comparisons separate.
- **Complexity and market data.** Report distinct trades, scopes, properties and projects with coverage dates. Prefer an explicit project-level valuation. Sum only documented non-overlapping component values. Where overlap is unclear, show the individual permit values and leave the project total unknown.

**Acceptance test.** Import a remodel with three trades, one renewal and an unrelated repair at the same address. Confirm the remodel and repair as two jobs. Reimport in a different order, then correct one permit’s location. Verify stable IDs on replay, no duplicate work, no connection to the unrelated contractor, traceable changes after correction and identical public HTML and API totals.
