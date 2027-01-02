# Washington, D.C. FOIA Requests — Contractor & Permit Backfill

Portal: **[https://foia.dc.gov](https://foia.dc.gov)** (DC Public FOIA Portal — create a free account and route each request to the agency listed below).

## Commercial Use & Restrictions Summary (D.C. Code §§ 2-531 – 2-539)

*(General legal information, not formal legal advice.)*

1. **Commercial use and republication are allowed.** Under **D.C. Official Code § 2-532(a)**, any person or business may request public records regardless of commercial purpose, and District public records are not restricted from publication in a public contractor verification directory.
2. **Fee tier (`1 DCMR § 408`).** Commercial-use requests can be charged actual costs for **search, review, and duplication** (usually minimal — often $0–$50 — for a single SQL/CSV database export). Both templates below include a **$50 fee cap** so the agency must send an itemized estimate before charging more.
3. **Privacy redactions (`D.C. Code § 2-534(a)(2)`).** Personal homeowner contact details (homeowner phone/email) and sensitive personal identifiers (SSN, DOB, home addresses of individual licensees) are exempt. Both templates **proactively exclude** homeowner PII and architectural drawings so the agency can fulfill a clean database export without manual redaction delays.
4. **Timeline.** Statutory response deadline is **15 business days** (extendable by 10 business days for unusual circumstances; in practice 3–8 weeks for database exports).

---

## Request 1 — DC Department of Buildings (DOB)

- **Portal:** [https://foia.dc.gov](https://foia.dc.gov)
- **Agency:** `Department of Buildings (DOB)`
- **Subject:** `Bulk CSV Export: Building & Trade Permits with Contractor License Numbers (2022–2026)`

### Copy-Paste Request Text

> Dear FOIA Officer,
>
> Pursuant to the District of Columbia Freedom of Information Act, D.C. Official Code § 2-531 et seq., I am requesting an electronic, machine-readable database export (**CSV format**, UTF-8) from the Department of Buildings' permitting system (Accela / CPMS) for all **issued building permits and supplemental trade permits (electrical, plumbing, gas, mechanical/HVAC, elevator, demolition, and solar)** with an issue date between **January 1, 2022 and December 31, 2026**.
>
> Specifically, I request the following structured tabular fields where maintained in the database:
>
> 1. `PERMIT_ID` (permit number)
> 2. `PARENT_PERMIT_ID` or `RELATED_JOB_ID` (if linked to a parent building permit)
> 3. `PERMIT_TYPE`, `PERMIT_SUBTYPE`, and `PERMIT_CATEGORY`
> 4. `APPLICATION_STATUS`
> 5. `ISSUE_DATE` and `EXPIRATION_DATE`
> 6. `ESTIMATED_COST` / `CONSTRUCTION_VALUATION`
> 7. `FULL_ADDRESS`, `SSL` (Square-Suffix-Lot), and `MAR_ID`
> 8. `CONTRACTOR_BUSINESS_NAME` (or licensed professional / firm name of record)
> 9. `CONTRACTOR_LICENSE_NUMBER` and `CONTRACTOR_LICENSE_TYPE` (e.g., BBL General Contractor, Home Improvement Contractor, or Board of Industrial Trades license number)
> 10. `CONTRACTOR_ROLE` (e.g., General Contractor, Electrical Contractor, Plumbing Contractor, Mechanical Contractor, Owner-Builder)
> 11. `CONTRACTOR_BUSINESS_PHONE` and `CONTRACTOR_BUSINESS_ADDRESS` (business contact fields only)
>
> **Explicit Exclusions (to avoid privacy review delays):** I am **not** requesting architectural plans, drawings, inspection narratives, homeowner personal phone numbers, homeowner email addresses, or any personal identifying information (SSN, DOB, driver's license numbers). If any requested column is not maintained in the database, please provide the remaining columns rather than withholding the export.
>
> **Format & Delivery:** Pursuant to D.C. Code § 2-532(a-1), please provide these records electronically in **CSV format** via the FOIA portal or download link.
>
> **Fees:** This request is for a commercial public-record contractor verification directory. I am willing to pay reasonable search, review, and duplication fees up to **$50.00**. If estimated fees will exceed $50.00, please notify me in writing with an itemized cost estimate prior to incurring charges.
>
> Thank you for your assistance.
>
> Sincerely,  
> [Your Name]  
> [Your Organization / LegitCrews]  
> [Your Email]  
> [Your Phone]

---

## Request 2 — DC Department of Licensing and Consumer Protection (DLCP)

- **Portal:** [https://foia.dc.gov](https://foia.dc.gov)
- **Agency:** `Department of Licensing and Consumer Protection (DLCP)`
- **Subject:** `Bulk CSV Export: Active Board of Industrial Trades & Contractor Business Affiliations`

### Copy-Paste Request Text

> Dear FOIA Officer,
>
> Pursuant to the District of Columbia Freedom of Information Act, D.C. Official Code § 2-531 et seq., I am requesting an electronic, machine-readable database export (**CSV format**, UTF-8) of all **Active** licenses regulated by the **Board of Industrial Trades** (specifically: Electrical Contractors & Master Electricians, Plumbing & Gasfitting Contractors & Masters, Refrigeration/Air Conditioning Contractors & Master Mechanics, and Elevator Contractors) as of the date of this export.
>
> Specifically, I request the following structured business-licensing fields where maintained in DLCP's OPLA / licensing database:
>
> 1. `LICENSE_NUMBER`
> 2. `LICENSE_TYPE` and `DISCIPLINE`
> 3. `LICENSE_STATUS`
> 4. `INITIAL_ISSUE_DATE`, `EFFECTIVE_DATE`, and `EXPIRATION_DATE`
> 5. `LICENSEE_NAME`
> 6. `AFFILIATED_BUSINESS_NAME` / `EMPLOYER_BUSINESS_NAME` and `AFFILIATED_BBL_NUMBER` (if linked)
> 7. `BUSINESS_ADDRESS`, `BUSINESS_CITY`, `BUSINESS_STATE`, `BUSINESS_ZIP`
> 8. `BUSINESS_PHONE` and `BUSINESS_EMAIL` (business contact fields only)
> 9. `DISCIPLINARY_ACTION_FLAG` (public disciplinary status only, if maintained)
>
> **Explicit Exclusions (to avoid privacy review delays):** Please exclude Social Security Numbers, dates of birth, personal residential addresses, personal mobile numbers, personal email addresses, and exam/application documents.
>
> **Format & Delivery:** Please provide this export electronically in **CSV format** via the FOIA portal.
>
> **Fees:** This request is for a commercial public-record contractor verification directory. I am willing to pay reasonable search, review, and duplication fees up to **$50.00**. Please provide an itemized written estimate if fees will exceed $50.00 before processing.
>
> Thank you for your assistance.
>
> Sincerely,  
> [Your Name]  
> [Your Organization / LegitCrews]  
> [Your Email]  
> [Your Phone]
