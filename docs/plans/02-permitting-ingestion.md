# Plan 02 — Permitting Data Ingestion

## Goal
Continuously ingest all **598 vetted building and trade permit sources** in `places/**/sources/*.yaml` (`records: permits`) into `observations → extractions → claims → permits`, and link every permit back to canonical `businesses`, `contacts`, and `licenses` so LegitCrews shows **real, verifiable field activity** (recent jobs, trade mix, project valuations, and geographic footprint) for contractors.

## Source Inventory by Ingestion Tier

| Tier | Format / Platform | Count | Coverage Strategy |
| --- | --- | ---: | --- |
| **Tier 1 — Open-Data APIs & Bulk CSVs** | ArcGIS FeatureServer/MapServer (68), Socrata (22), Carto/CKAN/Opendatasoft/Direct CSV (23) | **113** | Highest ROI! Incremental watermark queries (`WHERE issue_date >= :watermark`) pull millions of permits cleanly with zero HTML scraping. |
| **Tier 2 — Shared Municipal SaaS Portals** | Accela (69), Tyler EnerGov (60), OpenGov (44), iWorQ (27), BS&A (25), eTRAKiT (25), SmartGov (24), SDL Portal (24), Citizenserve (17), CityView (12) | **327** | Reuse the exact same SaaS platform adapters built for Licensing, targeting permit modules and public CSV/Excel export endpoints (e.g., EnerGov 1,000-row exports, SmartGov ReportsView). |
| **Tier 3 — Monthly/Annual PDF & Excel Reports** | Issued permit PDFs (30) & XLSX workbooks (6) | **36** | Poll archive pages (`parent_url`) monthly for new files; parse tabular permit logs (many include contractor name, license number, valuation, and address). |
| **Tier 4 — Custom Web Portals & Dashboards** | Custom city/state portals (122) | **122** | Prioritize state permit portals (WA L&I electrical, OR ePermitting, TX TABS commercial >=$50k, AZ OMH, CO DORA, IA electrical, MT/NM/ID state permits) and top-metro custom portals. |

---

## Phased Rollout

### Phase 1: Tier 1 High-Volume Open-Data Permit APIs (Weeks 1–3)
Start with our **113 vetted open-data API & CSV sources**, which alone represent **15M+ historical and live permits** with contractor attribution:
- **Socrata (`format: api` / `csv`)**: Austin (`3syk-w9eu`, 2.39M rows), Kansas City (`w8jz-wjgn`, 1.54M rows; `ntw8-aacc`, 681k rows), Chicago (`ydr8-5enu`, 856k rows), Cook County Assessor (792k) & Asbestos/Demolition (40k), Dallas (`e7gq-4sah`, 403k rows), College Station TX (204k), Cincinnati (`uhjb-xac9`, 183k + contacts `vmk6-gy84`, 444k), NJ statewide (`w9se-dmra`), Collin CAD TX, DataMontgomery MD, Harford County MD.
- **ArcGIS FeatureServer / MapServer (68 sources)**: Fort Worth TX (1.63M rows), El Paso County / PPRBD CO (753k), Raleigh NC (739k + 185k), Columbus OH (694k), Miami-Dade RER (498k) & City of Miami (240k), Cleveland OH (204k), Anaheim CA (193k), Sioux Falls SD (184k), Wake County NC (166k), Cumberland County PA (132k), Charlotte County FL (108k), Cedar Park TX (90k contractor contacts), Denver CO (134k across res/comm/demo), Adams County CO (72k), Detroit MI (190k across building/trades/demo), Roanoke County VA (29k), Alamance County NC (27k), Harford BPDS (24k), Raymore MO (23k), Louisville KY (22k), Arlington TX (18k).
- **Carto / CKAN / Opendatasoft**: Philadelphia Carto `permits` (947k), Boston Analyze Boston CKAN (673k), San Antonio Open Data SA (529k), Pittsburgh WPRDC PLI Permits (67k), Cary NC Opendatasoft (89k).

### Phase 2: Incremental Watermarking & Backfill Strategy
- **Initial backfill**: Paginate in date-ordered chunks (e.g., 1,000–5,000 records per `observation` page for ArcGIS `resultOffset` / `OBJECTID > last_id` or Socrata `$order=:id&$limit=5000`). Store each API response page as an immutable `observation` in R2/S3.
- **Rolling incremental sync**: Run `weekly` (or `monthly` per YAML `schedule`) with a **30-day lookback window** (`issue_date >= now() - 30 days` OR `updated_at >= watermark`) so status transitions (`Issued → Finaled / Expired / Revoked`) and late-entered inspections are captured cleanly.

### Phase 3: Tier 2 Shared SaaS Portals & Tier 3 Monthly Reports (Weeks 4–8)
- Reuse Licensing SaaS adapters for open, non-CAPTCHA permit portals (EnerGov, Accela, OpenGov, SmartGov, BS&A, eTRAKiT, Citizenserve, iWorQ, Cloudpermit, GovWell).
- Poll monthly PDF/XLSX permit archives (e.g., Collier County FL XLSX, Abilene TX weekly XLSX, Erie PA 107 monthly PDFs, Madison County AL monthly PDFs, Summit County CO, Cecil County MD) via `parent_url` link diffing.

---

## Mapping Permitting Extractions to the Data Layer

| Extracted Permit Field | Claim Predicate (`subject_type`) | Canonical Target |
| --- | --- | --- |
| Permit number, type, trade category | `permit_number`, `permit_type`, `trade` (`permit`) | `permits` |
| Scope / work description | `work_description` (`permit`) | `permits` (also feeds trade classifier) |
| Site address, ZIP, parcel / APN | `site_address`, `parcel_id` (`permit`) | `permits` |
| Valuation / declared job cost ($) | `valuation_usd` (`permit`) | `permits` |
| Applied, issued, finaled dates & status | `applied_on`, `issued_on`, `finaled_on`, `permit_status` (`permit`) | `permits` |
| Contractor company name & license # | `permit_contractor_name`, `permit_license_number` (`permit`) | Links `permits.business_id` & `permits.license_id` |
| Applicant / trade contact name & phone | `permit_applicant_name`, `phone` (`contact`) | `contacts` + `contact_business_links` (`role: permit_applicant`) |

## Permit-to-Contractor Resolution Rules
Permit datasets are noisier than license registries (typos, DBAs, "OWNER/BUILDER" rows, or missing license numbers):
1. **Owner-builder filter**: Detect and tag `OWNER`, `HOMEOWNER`, `SELF`, `OWNER-BUILDER` rows as `is_owner_builder = true` so they never pollute `businesses`.
2. **Exact license-number match (highest precision)**: When a permit includes a contractor license number (e.g., Charlotte County FL, Austin TX, Philadelphia PA, Denver CO), match `(jurisdiction_path OR state, normalized_license_number)` directly to `licenses` → inherit `business_id` and `contact_id`.
3. **Normalized name + geography match**: When only `contractor_name` (and optionally `contractor_address` / `phone`) is present, match against `businesses` active in the same state/county using normalized legal/DBA names + phone/ZIP blocking.
4. **Unmatched contractor staging**: If a permit names a business not yet in `businesses`, create a candidate `business` backed by `authority_rank = 75` permit claims and flag it for cross-check against state/local licensing sources.

## Derived Activity Metrics (for LegitCrews Pages)
Once permits link to `businesses`, materialize rolling 12-month and 5-year contractor rollups (`permits_12m`, `permits_5y`, `median_valuation`, `finaled_ratio`, `primary_counties[]`, `active_trades[]`) to power verified contractor profiles and complement the macro Census/FHFA market charts.
