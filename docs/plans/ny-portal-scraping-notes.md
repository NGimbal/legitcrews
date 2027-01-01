# New York State License & Permit Portal Scraping Notes

> Field notes from probing and ingesting New York's 53+ state, county, and municipal contractor licensing & permitting portals. Use this playbook to maintain existing scrapers and unlock the remaining portals.

## Summary Matrix

| Jurisdiction / Source | Platform / Format | Status | Volume | Ingestion Strategy & Quirks |
|---|---|---|---|---|
| **NY DOL Public Work Registry** (`i4jv-zkey`) | Socrata JSON (`data.ny.gov`) | Ingested | ~15,626 | Full pagination via `$limit=5000&$offset=N&$order=:id`. Includes `workers_comp`, `debarred`, `city`, `zip_code`. |
| **NY DOL Mold Contractors** (`ikqx-ispy`) | Socrata JSON (`data.ny.gov`) | Ingested | ~2,546 | Full pagination via Socrata. |
| **NY DOS Home Inspectors** (`r9fr-48vu`) | Socrata JSON (`data.ny.gov`) | Ready / Ingesting | ~2,224 | Has `business_county` covering all 62 NY counties — critical for rural upstate coverage. |
| **NY DOL Elevator Licenses** (`cxfs-ya8e`) | Socrata JSON (`data.ny.gov`) | Ready / Ingesting | ~6,790 | Individual elevator mechanic/inspector/accessibility licenses. |
| **NY DOL Asbestos Certs** (`95bk-87hc`) | Socrata JSON (`data.ny.gov`) | Available | ~36,364 | Individual worker/supervisor certificates (very high volume; filter to contractor/supervisor endorsements if needed). |
| **NYC DOB Trade Licenses** (`t8hj-ruu2`) | Socrata JSON (`data.cityofnewyork.us`) | Ingested (Upgrading) | ~26,672 active | **Quirk 1:** Only has `first_name` + `last_name`, NO `business_name`. **Quirk 2:** Must map `license_type` (`GENERAL CONTRACTOR`, `MASTER PLUMBER`, `ELECTRICAL CONTRACTOR`, `ELECTRICAL FIRM`, `FIRE SUPPRESSION CONTRACTOR`, `OIL BURNER INSTALLER`) into proper trade slugs instead of generic `construction-trades`. **Quirk 3:** `65,391` expired rows exist; filter `license_status='ACTIVE'` for active directory, or include recent expired to link historical permits. |
| **NYC DCWP HIC Licenses** (`w7w3-xahh`) | Socrata JSON (`data.cityofnewyork.us`) | Ingested (Upgrading) | ~13,775 active-window | **CRITICAL QUIRK:** Filtering `license_status='Active'` only returns `2,532` rows! Another **`11,243` currently-valid HICs** have `license_status='Ready for Renewal'` (within their 90-day renewal window). Always query `license_status in('Active','Ready for Renewal')`. |
| **NYC DOB Permits** (`rbx6-tga4`) | Socrata JSON (`data.cityofnewyork.us`) | Ingested (Sample) | 5,000+ (millions total) | **Quirk:** `applicant_business_name` is truncated at 25 characters (`COR` instead of `CORP`, `IN` instead of `INC`). Match permits to licensed businesses via `applicant_license` (normalized license number) and `applicant_first_name` + `applicant_last_name` first, then 25-char prefix match. |
| **Buffalo Contractors / Electricians / Plumbers** (`xu7s-vsr5`, `h6v3-63kd`, `avrc-zchj`) | Socrata JSON (`data.buffalony.gov`) | Ingested | ~1,808 | **Quirk:** Permits (`9p2d-f3yt`) frequently list the individual's name (`MICHAEL MARKS`, `TONY CELLINO`) in `applicant` while the license row stores the company in `businessname` and the person in `applicant` (`contacts.full_name`). Match permits against `contacts.full_name` + `normalized_license_number` to avoid false unlicensed-contractor duplicates. |
| **Westchester HIC** (`consumer.westchestergountyny.gov`) | ASP.NET WebForms | Ingested (`run-ny-westchester.mjs`) | ~3,395 | Sweeps A–Z via ASP.NET `__VIEWSTATE` / `__EVENTVALIDATION`. |
| **Westchester Trade Licenses** (`tradelicenses.westchestercountyny.gov/TradeLicenses/`) | ASP.NET WebForms | **Ingested** (`run-ny-westchester-trades-pw.mjs`) | **2,123** | **Solved via Playwright:** Select `selLicenseTypeD` (`E`, `C`, `R`, `J`), click `#cmdSearch`, then click ASP.NET pager links `a[href*="__doPostBack"][href*="Page$N"]` (6 pages E = 1,106, 4 pages C = 709, 1 page R = 21, 2 pages J = 287). |
| **Putnam County Consumer Affairs** | 13 Direct PDFs | Ingested (`run-ny-hudson-valley.mjs`) | ~2,765 | All 13 trade PDFs extracted cleanly with macOS PDFKit (`/tmp/pdftext`). |
| **Ulster County Electricians** | Direct PDF | Ingested (`run-ny-hudson-valley.mjs`) | ~51 | Extracted via PDFKit. |
| **Upstate City/County PDFs & HTML** (Albany, Troy, Syracuse, Utica, Greene, Sullivan, Long Beach, Orchard Park, Lackawanna, etc.) | PDF / XLSX / HTML | Ingested (`run-ny-rosters.mjs`) | ~4,000+ | 33 direct rosters parsed and loaded. |
| **Nassau County Consumer Affairs** (`apex5.nassaucountyny.gov/ords/f?p=288:500:::NO`) | Oracle APEX 24.2 + AOP | **Ingested** (`run-ny-nassau-csv.mjs`) | **7,792** | **Solved via Playwright:** Select `csv` in `#P500_REPORT_FORMAT` and click `#B1671586400047447001` (`Download Results`). Streams full `1.46 MB` `Licensed Vendors Report.csv` in one click. Note: quoted Company Names contain a leading `\n`, so use a real RFC 4180 CSV parser. |
| **Rockland County Licensed Businesses** (`rcklnd.us/Licensed-Businesses-Dashboard`) | Airtable Public Interface | **Ingested** (`run-ny-rockland.mjs`) | **3,432** (construction) | **Solved via Playwright + `msgpackr`:** Load `https://airtable.com/app44yabqAQNnRuUf/shr5DUAIgSqvTCqt2`, intercept the `1.32 MB` `application/msgpack` response from `readForSharedPages`, unpack with `msgpackr`, and read `data.preloadPageQueryResults.tableDataById[tableId]`. Filter out non-construction types (Towing, Precious Metal, Tax Grievance, Transient Merchant). |
| **Schenectady Active Master Plumbers** (`cityofschenectady.gov/DocumentCenter/View/5172/ACTIVE-MASTER-PLUMBERS-LIST-`) | Scanned Image PDF (171 KB) | **Ingested** (`run-ny-schenectady-ocr.mjs`) | **55** | **Solved via macOS Vision OCR (`/tmp/pdfocr`):** Render pages at 2x via PDFKit + `VNRecognizeTextRequest` (must run outside sandbox for CoreML/ANEServices). |
| **Niagara Falls Contractor Lists** (`niagarafallsny.gov/.../building_licenses.php`) | HTML Accordions | Needs HTML Parser | ~200+ est. | Lists live inside Bootstrap collapse panels (`#faq-questions-23`, `#collapse3800b0`, `#faq-questions-24`, `#collapse3801b0`) for Master Electrician, Mechanical/HVAC, Plumbing, and Fire Protection. Parse accordion DOM directly. |
| **Suffolk County DCA Portal** (`apps2.suffolkcountyny.gov/ca/dcaportal/`) | Custom Web Portal | Blocked (`403` Maintenance) | ~10,000+ est. | Currently returns `403` with `<title>Suffolk County Server Maintenance</title>` (WAF / maintenance page). **Do not bypass.** Retry periodically or file a NY FOIL request to Suffolk County Dept. of Labor, Licensing & Consumer Affairs (`(631) 853-4600`) for a bulk CSV export. |
| **Orange County Licensed Electricians** (`orangecountygov.com/DocumentCenter/View/321/...`) | CivicPlus PDF behind Cloudflare | Blocked (`403` Challenge) | ~300+ est. | Returns `403` Cloudflare `"Just a moment..."` anti-bot challenge. **Do not bypass.** Request current PDF directly from Orange County Electrical Licensing Board or via FOIL. |
| **Amherst HIC / Batavia Plumbers / Broome Registered Installers** | Dated PDFs | `404` (URL Rot) | ~200–500 est. | Hardcoded date-stamped PDF URLs returned `404`. Scrape their parent department pages to discover the latest dated PDF filename dynamically on each run. |
| **Olean Contractors/Plumbers** (`oleanlicense.portal.iworq.net/portalhome/oleanlicense`) | iWorQ Portal | Unverified Public Search | ~50–100 est. | Returns `200 OK` (`12.5 KB` HTML shell). Check if public contractor lookup is enabled without login, or request list via `(716) 376-5683`. |
| **Oswego Electricians** (`oswegony.gov/government/electrical-information-2016`) | CivicPlus HTML | Stale (`2016`) | ~30–50 est. | Page is from 2016; check main Code Enforcement page for updated electrical/plumbing rosters. |
| **NY DOS License Lookup** (`appext20.dos.ny.gov/lcns_public/`) | Legacy Oracle/Java Web | Prefer `data.ny.gov` | Statewide | Prefer official `data.ny.gov` Socrata datasets (`r9fr-48vu` Home Inspectors, etc.) instead of scraping the legacy `appext20` HTML search form. |

---

## Permit-Without-License Quality Gate

> **Rule:** Whenever a contractor pulls building permits in a jurisdiction where we have no linked license record (`permit_count > 0 AND license_count = 0`), treat it as a diagnostic signal for one of three defects:
> 1. **Missing license feed or wrong status filter** (e.g., NYC DCWP `Ready for Renewal` missed 11,243 active HICs; Nassau/Suffolk/Rockland county portals not yet ingested).
> 2. **Entity-resolution gap between permit and license** (e.g., NYC DOB permits truncate `business_name` at 25 chars; Buffalo permits list the individual master plumber/electrician name while the license lists the company name).
> 3. **License-number join missed** (e.g., permits include `applicant_license` / `licno` which should join directly to `licenses.normalized_license_number` before falling back to name matching).

Run this diagnostic query after every ingestion run:
```sql
SELECT p.jurisdiction_path, p.source_id,
       COUNT(DISTINCT b.id) AS total_permit_biz,
       SUM(CASE WHEN b.license_count = 0 THEN 1 ELSE 0 END) AS no_license_biz
FROM (SELECT DISTINCT business_id, jurisdiction_path, source_id FROM permits) p
JOIN businesses b ON b.id = p.business_id
GROUP BY p.jurisdiction_path, p.source_id;
```
