# Plan 03 — Contractor Website Ingestion

## Goal
Discover, crawl, and extract structured facts from **contractor websites** and conform them to `observations → extractions → claims → websites, businesses, contacts, contact_business_links` — then **cross-verify website claims against authoritative government licensing and permitting claims** to surface both trust signals and red flags.

## Directory priorities

Prioritize a correct public contact path on [directory profiles](13-directory-to-recommendations.md). Start with markets where identifiable companies lack usable contact details. Keep profiles searchable while a domain match is unresolved. Show the source and last check for contact details. Measure incorrect matches and gaps across small and large firms. A listed number gives no proof of a response.

Preserve dated business-to-domain evidence when available. Defer archive backfills for numerical scoring, booking preferences, availability and lead routing. A website's marketing claims alone cannot establish past work or a current license.

## Why Website Ingestion Matters
Company websites may supply details missing from a license or permit record, including the following.
- Current consumer-facing brand/DBA name, service catalog, and service radius
- Active phone numbers, booking URLs, and email addresses
- Team/owner bios and trade specializations (e.g., panel upgrades, historic plaster, heat pumps)
- **Self-reported license numbers & insurance/bonding claims** — which can be audited directly against official `licenses` claims (`authority_rank = 100`) to verify accuracy or detect expired/mismatched credentials.

---

## Phased Pipeline

### Phase 1: Domain Discovery & Candidate Linking
Generate candidate `(business_id, domain)` pairs from three ranked signals:
1. **Direct registry URLs**: Some state/local license and permit records already include a website URL or email domain (skipping generic webmail domains like `gmail.com`, `yahoo.com`, `outlook.com`, `comcast.net`, `aol.com`).
2. **Targeted web search (`firecrawl_search` / search API)**: For verified active `businesses` with recent permit activity or active state/local licenses, query `"<business_name>" <city> <state> <primary_trade>` to find the official domain.
3. **Domain ownership validation**: Require at least one corroborating match (matching phone number, street address/ZIP, owner/qualifier name, or license number on the site) before linking a `website` to a `business_id` with high confidence. Uncorroborated matches stay in a low-confidence `claims` state.

### Phase 2: Polite Targeted Crawling (Observations)
Instead of crawling entire sites blindly, fetch a bounded set of high-signal pages per domain (typically **3–8 pages**, respecting `robots.txt` and per-host concurrency limits):
1. **Homepage** (`/`) — brand name, headline services, phone, footer license numbers, badges.
2. **About / Team page** (`/about`, `/our-team`) — owner/founder names, years in business, history.
3. **Services pages** (`/services`, `/electrical`, `/plumbing`, `/roofing`, `/remodeling`) — specific trade scopes and residential vs. commercial focus.
4. **Contact / Service Area pages** (`/contact`, `/locations`, `/service-areas`) — NAP (Name, Address, Phone), counties/cities served.
5. **Licensing / Credentials / FAQ page** (`/licenses`, `/credentials`, `/faq`) — state/local license numbers, bonding/insurance statements.

- Use `firecrawl_scrape` (or lightweight HTTP fetch + headless fallback only for JS-rendered sites) with `maxAge` caching.
- Store raw HTML + clean Markdown in object storage as immutable `observations` (`source_kind: 'website_page'`, `source_id: 'web-crawl'`, `content_sha256`).
- Re-crawl on a `monthly` or `quarterly` cadence using conditional GET / content-hash diffing.

### Phase 3: Structured Extraction (Extractions)
Run a two-stage extractor over each website's `observations`:
1. **Deterministic extractor (`confidence: 0.95–1.00`)**:
   - Parse JSON-LD (`schema.org/LocalBusiness`, `HomeAndConstructionBusiness`, `Electrician`, `Plumber`, `RoofingContractor`, `GeneralContractor`, `HVACBusiness`), OpenGraph metadata, `tel:` / `mailto:` links, and regexes for state-specific license patterns (e.g., CA CSLB 6–7 digit `#`, FL `CGC`/`CBC`/`CCC`/`EC`/`CFC`, TX `TECL`/`TACLA`/`M-`, PA `PA######`, NJ `13VH########`).
2. **Schema-constrained LLM extractor (`confidence: 0.70–0.95`)**:
   - Extract normalized `services[]`, `service_areas[]`, `team_contacts[]` (name + role), `years_in_business`, `claimed_licenses[]` (jurisdiction + number + raw quote), `insurance_claims` (bonded/insured/workers' comp), and `residential_or_commercial` from the cleaned Markdown.
   - Preserve exact `source_locator` (`url` + excerpt/quote) on every `extraction` so every claim is auditable.

### Phase 4: Conforming to Claims & Cross-Verification
Website claims are emitted with **`authority_rank = 50`** (strictly below government license registries at `100` and municipal permit feeds at `75`).

| Extracted Website Field | Claim Predicate (`subject_type`) | Canonical Target & Cross-Check |
| --- | --- | --- |
| Brand / DBA name | `dba_name` (`business`) | Appended to `businesses.dba_names[]` (never overwrites government `legal_name`) |
| Phone, email, street address | `phone`, `email`, `street_address` (`business`) | Updates `businesses` only if no higher-authority claim conflicts; sets `websites.nap_consistent` |
| Claimed license number(s) | `claimed_license_number` (`website`) | **Cross-checked against `licenses`**: marks `websites.license_verified = true` on active match, or emits a `conflicting` claim if expired/revoked/unfound/wrong entity |
| Owner / Master / Founder names | `full_name`, `person_role` (`contact`) | Matches or creates `contacts` + `contact_business_links` (`role: owner` or `officer`) |
| Trades & service areas | `claimed_trade`, `service_area` (`website`) | Enriches `businesses.trades[]` & search facets (distinguished from government-licensed trades) |
| Domain & crawl status | `domain`, `http_status` (`website`) | Upserts `websites` (`last_crawled_at`, dead-domain detection) |

---

## Safeguards & Quality Controls
1. **No overwriting government truth**: Because `authority_rank = 50 < 100`, a contractor's website can enrich contact info, services, and DBAs, but can **never** flip a `licenses.status` from `expired`/`revoked` to `active`.
2. **Dead-link & domain-squatter detection**: If a previously linked domain changes industry/ownership or returns `404`/`410`/parked-domain markers on two consecutive runs, retract active website claims (`status = 'retracted'`) rather than serving stale info.
3. **PII hygiene**: Only ingest publicly published business contact details (`businesses` and public business principals/qualifiers); never scrape residential homeowner names from permit records into `contacts` for marketing.
