# Plan 01 — Licensing Data Ingestion

## Goal
Continuously ingest all **600 vetted contractor and trade licensing sources** in `places/**/sources/*.yaml` (`records: licenses`) into our 4-layer data model (`observations → extractions → claims → businesses, contacts, contact_business_links, licenses`), prioritizing highest-coverage, lowest-friction government datasets first.

## Directory priorities

Support exact license lookup, name and DBA search, clear issuing authority, license class, reported status, dates and a source link. Publish a reliably identified individual even when an employer is unknown. Keep historical records searchable with their actual status. Permit volume, website ownership and eligibility for a future shortlist have no bearing on whether a license can be found.

Check a sample of each source against the official lookup, including duplicate numbers across classes, a changed business name and an individual who changed employers. Report unresolved links and omissions separately under [Plan 13](13-directory-to-recommendations.md#what-to-measure-each-week).

## Source Inventory by Ingestion Tier

| Tier | Format / Platform | Count | Coverage Strategy |
| --- | --- | ---: | --- |
| **Tier 1 — Structured Bulk** | Direct CSV/TSV/XLSX downloads (51) & Open-Data APIs (23: Socrata 21, ArcGIS 13, CKAN/Carto) | **74** | Single HTTP/API fetch per run; covers tens of millions of state licensees (FL, CA, TX, WA, NJ, IL, MN, VA, OR, CO, DE, VT, IA, AR, AL, NY public work, Chicago, Philadelphia, Pittsburgh, Miami-Dade, etc.). |
| **Tier 2 — Document Rosters** | Official PDF lists (138) & Excel/Word docs (15) | **153** | Conditional GET (`ETag` / `Last-Modified` / `SHA-256`) + deterministic table extraction (`pdfplumber` / `pymupdf` / `openpyxl`) with structured-LLM fallback for irregular layouts. |
| **Tier 3 — Shared Municipal SaaS** | Accela (43), eTRAKiT (23), Tyler EnerGov (16), OpenGov (14), Citizenserve (8), iWorQ (8), CityView (6), BS&A (4), SmartGov (3), MyGov (3) | **128** | Build 10 reusable platform adapters instead of 128 one-off scrapers. Respect `robots.txt`, rate limits, and login/CAPTCHA boundaries. |
| **Tier 4 — Custom State/Local Portals** | Custom ASP.NET/Java/PHP lookup portals & HTML tables | **245** | Prioritize state-level portals without bulk downloads (e.g., AZ/NV/GA/SC/TN/MI/OH/PA HICPA) and high-population local boards; skip CAPTCHA-gated portals unless an official bulk/FOIA export exists. |

---

## Phased Rollout

### Phase 1: Compliance Gate & Source Registry Sync
1. Sync `places/**/sources/*.yaml` into a Postgres `sources` table on every deploy (`source_id`, `jurisdiction_path`, `records`, `url`, `parent_url`, `format`, `schedule`, `access`, `enabled`).
2. Enforce the existing guardrail: **only sources with `access: allowed` and `checked: opened` and `enabled: true` may be scheduled**.
3. Run an automated `robots.txt` + terms-of-use audit workflow across Tier 1 bulk files first to promote verified public-domain / open-data sources from `access: unchecked` to `access: allowed`.

### Phase 2: Tier 1 Bulk CSV & Open-Data API Ingestion (Weeks 1–2)
Target the ~25 state-level bulk feeds + major city open-data license APIs first — these alone cover **>75% of all licensed U.S. contractors**:
- **State bulk CSV/API examples**: FL DBPR daily CSVs (`CONSTRUCTIONLICENSE_1.csv`, `lic08el.csv`), CA CSLB data portal, TX TDLR Socrata (`7358-krk7`) & TSBPE daily CSV, WA L&I `data.wa.gov` (`m8qx-ubtq`, `bzff-4fmt` bonds, `ciwg-agsx` insurance), IL IDFPR Socrata (`pzzh-kp68`), NJ DCA monthly Box extracts, MN DLI 7 nightly CSVs, VA DPOR weekly tab-delimited lists, CO DORA Socrata (`7s5z-vewr`), OR CCB/BCD daily files, DE DPR Socrata (`pjnv-eaih`), VT DFS daily CSV, IA Data Hub (`1052`), AZ ROC weekly CSVs, AR ACLB nightly CSV, AL General Contractors CSV.
- **Local open-data license APIs**: Philadelphia Carto `trade_licenses`, Chicago DOB JSON API, Pittsburgh WPRDC PLI Contractors & Trade Licenses, Miami-Dade RER ArcGIS FeatureServer, Johnson County KS JCCLP bulk file, Arlington TX ArcGIS Registered Contractors, Cleveland ArcGIS Active Registrations.
- **Pipeline behavior**:
  1. Fetch via `parent_url` discovery if file URLs rotate by date/fiscal year (e.g., FL discipline CSVs).
  2. Store raw bytes in R2/S3 and insert `observations` row. If `content_sha256` matches the prior observation for `source_id`, short-circuit with zero extraction work.
  3. Stream rows through source-specific column mapping → insert `extractions` (`record_type: license_record`, `confidence: 1.000`, `source_locator: {row}`).
  4. Diff `record_sha256` against previous run to emit `claims` only for new, changed, or disappeared (expired/revoked) licenses.

### Phase 3: Tier 2 PDF & Spreadsheet Roster Ingestion (Weeks 3–4)
- Download PDFs/XLSX files into `observations`; skip unchanged hashes.
- Use deterministic table extractors (`pdfplumber` / `tabula` / `openpyxl`) for clean tabular rosters (e.g., St. Louis County plumbers/mechanical, Milwaukee HIC daily PDF, Thornton CO 133-page PDF, Topeka KS trade PDFs, Sioux Falls SD Excel tabs, Cheyenne/Casper/Jackson WY PDFs).
- Use schema-constrained LLM extraction only for multi-column or irregular PDFs, setting `confidence < 1.0` and routing low-confidence rows (`< 0.85`) to a QA queue.

### Phase 4: Tier 3 Shared SaaS Portal Adapters (Weeks 5–8)
- Build reusable, rate-limited adapters for **Accela**, **Tyler EnerGov**, **eTRAKiT**, **OpenGov**, **Citizenserve**, **iWorQ**, **CityView**, **SmartGov**, and **BS&A Online** — prioritizing **unauthenticated, non-CAPTCHA** endpoints documented in `sources/*.yaml` `notes`.
- Never bypass CAPTCHAs or login gates; flag login-required or FOIA-only jurisdictions for public-records request workflows instead.

---

## Mapping Licensing Extractions to the Data Layer

| Extracted License Field | Claim Predicate (`subject_type`) | Canonical Target |
| --- | --- | --- |
| Business / DBA name | `legal_name`, `dba_name` (`business`) | `businesses` |
| Qualifying party / Master / Licensee person | `full_name`, `person_role` (`contact`) | `contacts` + `contact_business_links` (`role: qualifying_party` or `master_tradesperson`) |
| License number, class, trade codes | `license_number`, `license_type`, `trade` (`license`) | `licenses` |
| Status, issue date, expiration date | `license_status`, `issued_on`, `expires_on` (`license`) | `licenses` (`authority_rank: 100`) |
| Bond, liability insurance, workers' comp | `bond_amount`, `insurance_status`, `workers_comp_status` (`license`) | `licenses` |
| Business address, phone, email | `street_address`, `phone`, `email` (`business`) | `businesses` |
| Disciplinary actions / revocations | `discipline_action`, `discipline_date` (`license`) | `licenses.discipline_flag` + `claims` |

## Entity Resolution & Freshness Rules
1. **License-first anchoring**: `(jurisdiction_path, source_id, normalized_license_number)` uniquely identifies a `license` record.
2. **Business linking.** Resolve the license within its issuing register and class. Use corroborating names, numbers, phones and addresses to identify the holder. Check whether the holder is a company or an individual. Hold conflicting matches for review and preserve separate profiles until resolved.
3. **Contact linking**: When a license names both a company and a qualifying individual (e.g., FL certified qualifier, CA RMO/RME, TX master electrician/plumber, WA governing person), create/match the `contact` and upsert `contact_business_links` with `role = 'qualifying_party'`.
4. **Disappearance handling**: If a previously `active` license disappears from a full-snapshot bulk export (such as FL's active-only CSV), emit a `license_status = 'not_in_active_snapshot'` claim rather than deleting history.
