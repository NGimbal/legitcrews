# New York State — Inaccessible & Blocked Licensing/Permitting Sources

> Audit of NY sources that could not be scraped automatically, exact failure modes observed on 2026-12-31, and recommended resolution paths (FOIL requests, manual board requests, or automated retries). **Never bypass WAFs, anti-bot challenges, or authentication gates.**

## 1. Hard Blocks (WAF / Maintenance / Anti-Bot)

| Jurisdiction | Source ID | URL | Observed Error | Estimated Volume | Resolution Path |
|---|---|---|---|---|---|
| **Suffolk County** | `ny-suffolk-license-lookup` | `https://apps2.suffolkcountyny.gov/ca/dcaportal/` | `HTTP 403` (`<title>Suffolk County Server Maintenance</title>`, 638 KB maintenance/WAF page) | ~10,000+ (HIC, Electrical, Plumbing) | 1. Retry weekly via automated health check to detect when maintenance lifts.<br>2. File a **NY FOIL request** with Suffolk County Dept. of Labor, Licensing & Consumer Affairs (`(631) 853-4600`, `https://www.suffolkcountyny.gov/Departments/Labor-Licensing-and-Consumer-Affairs`) requesting a bulk CSV/Excel export of all active Home Improvement, Master Electrician, and Master Plumber licenses. |
| **Orange County** | `ny-orange-licensed-electricians` | `https://www.orangecountygov.com/DocumentCenter/View/321/List-of-Licensed-Electricians-as-of-September-15-2025-PDF` | `HTTP 403` (Cloudflare `"Just a moment..."` interactive anti-bot challenge) | ~300+ (Master Electricians) | Do not bypass Cloudflare challenge. Email or call the Orange County Electrical Licensing Board / Dept. of Consumer Affairs requesting the current PDF/CSV directly, or submit a NY FOIL request. |

## 2. URL Rot (`404 Not Found` on Dated PDF Filenames)

| Jurisdiction | Source ID | Broken URL | Observed Error | Resolution Path |
|---|---|---|---|---|
| **Town of Amherst (Erie)** | `ny-erie-amherst-home-improvement` | `https://www.amherst.ny.us/pdf/building/lrc/260821_lrc_homeimprovement.pdf` | `HTTP 404` (parent `/govt/building/` also `404` after site redesign) | Locate new Amherst Building Dept. Licensing page URL via search, then scrape the current dated PDF link dynamically on each run. |
| **City of Batavia (Genesee)** | `ny-genesee-batavia-plumbers` | `https://www.batavianewyork.com/sites/g/files/vyhlif286/f/uploads/2020_list_of_city_plumbers.pdf` | `HTTP 404` (domain migrated to `cityofbataviany.gov`) | Check `cityofbataviany.gov` Inspection/Code Enforcement for updated Master Plumber roster or request current list via FOIL. |
| **Broome County** | `ny-broome-registered-installers` | `https://broomecountyny.gov/sites/default/files/2024-03/Contractors%2C%20Broome%20County%20Registered.pdf` | `HTTP 404` (only 2026 SSRP application form found on `/eh/septic-system-replacement-fund/`) | Confirm whether Broome County Health Dept. still publishes the registered septic/excavation installer PDF or request via FOIL. |

## 3. Stale / Unverified / Non-Public Portals

| Jurisdiction | Source ID | URL | Observed State | Resolution Path |
|---|---|---|---|---|
| **City of Olean (Cattaraugus)** | `ny-cattaraugus-olean-contractors-plumbers` | `https://oleanlicense.portal.iworq.net/portalhome/oleanlicense` | `HTTP 200` (`12.5 KB` iWorQ portal shell — no obvious public contractor directory without login) | Confirm with Olean Code Enforcement `(716) 376-5683` whether public search is enabled or request active plumber/contractor CSV via FOIL. |
| **City of Oswego (Oswego)** | `ny-oswego-oswego-electricians` | `https://www.oswegony.gov/government/electrical-information-2016` | `HTTP 200`, but page is from 2016 with no current contractor list | Check Oswego Code Enforcement for current licensed electrician & plumber lists or request via FOIL. |
| **City of Niagara Falls (Niagara)** | `ny-niagara-niagara-falls-contractor-lists` | `https://www.niagarafallsny.gov/government/departments/code_enforcement/building_licenses.php` | `HTTP 200`, Revize CMS FAQ accordions (`#collapse3800b0`, `#collapse3801b0`) contain requirements/applications rather than direct downloadable rosters | Verify whether rosters moved to a subpage (`niagara_falls_board_of_examiners_of_electricians.php`) or request via FOIL. |
| **City of Rochester (Monroe)** | *(new gap identified)* | `cityofrochester.gov` | Previous examining boards URL returned `404` after site redesign | Locate updated City of Rochester Examining Boards (Master Electricians, Master Plumbers, Stationary Engineers) page or request via FOIL. |

## 4. Standard NY FOIL Request Template

New York's Freedom of Information Law (Public Officers Law § 84–90) requires agencies to provide existing electronic records (CSV/XLSX) within 5 business days of acknowledgment:

> **Subject:** FOIL Request — Active Licensed Contractors Roster (Electronic CSV/Excel)
>
> Pursuant to the New York Freedom of Information Law (Public Officers Law Article 6), I respectfully request an electronic copy (CSV or Excel format, as maintained in your licensing database) of all currently active contractor and trade licenses issued by your office, including where maintained: business legal name, DBA, licensee name, license number, license type/trade, status, issue date, expiration date, business address, and business phone number.
>
> Please deliver the records electronically to this email address. Thank you for your assistance.
