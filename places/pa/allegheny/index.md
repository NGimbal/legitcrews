---
place: Allegheny County
kind: county
county: Allegheny
wikipedia: https://en.wikipedia.org/wiki/Allegheny_County,_Pennsylvania
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Allegheny%20County%2C%20Pennsylvania
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: pa
rules:
  - trades: [plumbing]
    url: "https://www.alleghenycounty.us/Services/Health-Department/Plumbing-Program/Licensing-Information"
    note: "The Allegheny County Health Department (ACHD) Plumbing Program licenses plumbers countywide across all municipalities (including Pittsburgh) under Article XV Plumbing Code. Master Plumbers ($375 annual renewal on date of birth; 2 years journeyman experience and exam), Journeyman Plumbers ($125 annual renewal; 4 years experience, 576 school hours and exam) and Apprentice Plumbers (annual card expiring September 30) are all regulated by ACHD."
  - trades: [plumbing]
    url: "https://www.alleghenycounty.us/Services/Health-Department/Plumbing-Program/Project-Plans-and-Permitting"
    note: "ACHD issues plumbing permits and reviews plans countywide (about 14,000 plans and permits annually) for new or altered residential and commercial plumbing, including water heater replacements and sewer liners. Only Registered Master Plumbers with a current license—or owner-occupants of an existing single-family home (not landlords for rental units)—may pull plumbing permits."
  - trades: [general, electrical, hvac, contractor]
    url: "https://www.alleghenycounty.us/Services/Property-Assessments-and-Real-Estate/Property-Assessments/Building-Permits"
    note: "Allegheny County does not issue countywide general contractor, electrical or HVAC licenses, nor general building permits. Contractors must obtain building, demolition and occupancy permits—and check local trade licensing requirements such as Pittsburgh's electrical and mechanical licenses—through the specific municipality where the work occurs. Pennsylvania's state Home Improvement Contractor registration applies countywide for residential work of $5,000 or more per year."
todo:
  - Review the Western Pennsylvania Regional Data Center (WPRDC) Data Use Agreement and Accela Citizen Access terms before enabling automated ingestion
  - Monitor the WPRDC Allegheny County Plumbers and Plumbing Inspections datasets for resumed updates after ACHD resolves post-October 2025 Accela migration undercounting
  - Verify whether ACHD provides a public non-login Master Plumber directory or API endpoint in Accela Citizen Access
offices:
  - name: Allegheny County Health Department (Plumbing)
    topic: licenses
    url: "https://www.alleghenycounty.us/Services/Health-Department/Plumbing-Program/Licensing-Information"
  - name: Allegheny County Health Department (Plumbing)
    topic: permits
    url: "https://www.alleghenycounty.us/Services/Health-Department/Plumbing-Program/Project-Plans-and-Permitting"
  - name: Allegheny County
    topic: permits
    url: "https://www.alleghenycounty.us/Services/Property-Assessments-and-Real-Estate/Property-Assessments/Building-Permits"
  - name: Brentwood
    topic: permits
    url: "https://www.brentwoodpa.gov/buildingcodeenforcement"
  - name: Forest Hills
    topic: permits
    url: "https://www.foresthillspa.gov/building_zoning__permits.php"
  - name: Pittsburgh
    topic: licenses
    url: "https://www.pittsburghpa.gov/Business-Development/Permits-Licenses-and-Inspections/Licenses/Contractor-Licenses"
  - name: Pittsburgh
    topic: permits
    url: "https://www.pittsburghpa.gov/Business-Development/Permits-Licenses-and-Inspections/OneStopPGH"
  - name: Sharpsburg
    topic: permits
    url: "https://ecode360.com/32285201"
  - name: West Mifflin
    topic: permits
    url: "https://ecode360.com/15653391"
  - name: Whitaker
    topic: permits
    url: "https://ecode360.com/31104527"
resources:
  - name: ACHD Plumbing Program
    url: https://www.alleghenycounty.us/Services/Health-Department/Plumbing-Program
    description: Countywide plumbing licensing, permitting, plan review, inspections and office locations (2121 Noblestown Rd, Suite 207, Pittsburgh; 412-578-8036).
  - name: ACHD Citizen Access Portal (Accela)
    url: https://aca-prod.accela.com/ALLEGHENYCO/Default.aspx
    description: Online portal to apply for and search Allegheny County Health Department plumbing permits, plans and professional licenses.
  - name: Article XV Plumbing Code (2022)
    url: https://codes.iccsafe.org/content/PAAGCHDPC2022P1/copyright
    description: Official Allegheny County Health Department Plumbing Code governing licensing, permits and inspections countywide.
  - name: ACHD Plumbing Fee Schedule
    url: https://www.alleghenycounty.us/files/assets/county/v/1/government/health/documents/plumbing_fee_schedule.pdf
    description: Current permit, plan review and inspection fee schedule from the Allegheny County Health Department.
  - name: Report a Plumbing Complaint
    url: https://alleghenycounty.govqa.us/WEBAPP/_rs/RequestOpen.aspx?rqst=124
    description: Submit a plumbing code or unlicensed work complaint directly to the Allegheny County Health Department.
  - name: Allegheny County Municipality Lookup
    url: https://apps.alleghenycounty.us/website/munimap.asp
    description: Find the local city, borough or township responsible for building permits and non-plumbing trade rules at a property address.
photos:
  - file: ./photo-1.jpg
    alt: "Looking east at Allegheny County Medical Examiner office on a sunny midday."
    author: "Jim.henderson"
    license: "CC0"
    license_url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    source_url: "https://commons.wikimedia.org/wiki/File:Allegheny_County_Medical_Examiner_jeh.jpg"
---

Allegheny County licenses plumbers countywide through the Allegheny County Health Department (ACHD) Plumbing Program under Article XV of the county plumbing code, covering every municipality including Pittsburgh. Master plumbers, journeyman plumbers and apprentices must hold active ACHD credentials, and only a registered master plumber (or an owner-occupant of a single-family home) may pull a county plumbing permit. Allegheny County does not license general contractors, electricians or HVAC contractors at the county level; those trades and general building permits are handled by each local municipality, while Pennsylvania's state Home Improvement Contractor registration applies countywide to residential work of $5,000 or more per year.

You can search countywide plumbing permits and contractor records online without an account in the ACHD Accela Citizen Access Portal's Environmental Health module, while searching the Professional Licenses module requires a free portal login. Historical open-data CSV downloads of registered plumbers and plumbing inspections are published on the Western Pennsylvania Regional Data Center (WPRDC), though live updates to those WPRDC plumbing feeds were suspended in July 2026 while ACHD resolves data issues from its October 2025 transition to Accela. For general building permits, check the individual municipality's office or Pittsburgh's daily open-data permit feed on WPRDC.
