---
place: St. Louis City
kind: county
county: St. Louis City
wikipedia: https://en.wikipedia.org/wiki/St._Louis
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=St.%20Louis
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: mo
rules:
  - trades: [electrical]
    url: "https://www.stlouis-mo.gov/government/departments/public-safety/building/boards-of-examiners/electrical-examiners.cfm"
    note: "The Committee of Electrical Examiners (Ordinance 58032) examines and licenses electrical contractors and electricians working in the City of St. Louis. Under RSMo 324.925, the City must also recognize an optional Missouri statewide electrical contractor license."
  - trades: [plumbing]
    url: "https://www.stlouis-mo.gov/government/departments/public-safety/building/boards-of-examiners/plumbers-drainlayers.cfm"
    note: "The Plumbers and Drainlayers Board of Examiners licenses master and journeyman plumbers, master drainlayers, and apprentices. A City Plumbing Contractor's license from the Building Division is required to pull plumbing permits."
  - trades: [hvac, construction-trades]
    url: "https://www.stlouis-mo.gov/government/departments/public-safety/building/boards-of-examiners/mechanical-contractors.cfm"
    note: "The Mechanical Contractors Board of Examiners licenses mechanical and pipefitting contractors performing work regulated by the City Mechanical Code (2018 IMC, Ordinance 70800), including boilers, furnaces, exhaust hoods, and ventilation systems."
  - trades: [fire-protection]
    url: "https://www.stlouis-mo.gov/government/departments/public-safety/building/boards-of-examiners/sprinkler-contractors.cfm"
    note: "The Sprinkler System Contractors Board of Examiners licenses sprinkler system contractors, journeyman sprinkler fitters, and apprentice sprinkler fitters performing fire sprinkler work in the City."
  - trades: [construction-trades]
    url: "https://www.stlouis-mo.gov/government/boards/public-board-detail.cfm?groupID=1443901725"
    note: "The Demolition Contractors Board (Ordinance 64771) examines, certifies, and disciplines demolition contractors performing demolition work in the City of St. Louis."
  - trades: [hvac, construction-trades]
    url: "https://www.stlouis-mo.gov/government/boards/public-board-detail.cfm?groupID=1728501386"
    note: "The Stationary Engineers Board (Ordinance 70800) examines applicants and issues Class I and II Stationary Engineer licenses and Boiler Operator Certificates of Competency."
  - trades: [contractor, general]
    url: "https://www.stlouis-mo.gov/government/departments/license/business-license-info/Construction-Contracting-Business.cfm"
    note: "St. Louis City does not require a trade exam for general contractors, but all contractors and subcontractors working in the City must hold a Construction Industry Contractor Graduated Business License (GBL) from the Office of the License Collector (Ordinance 61094), with tax clearance and workers' compensation coverage or exemption affidavit under RSMo 287.061. General contractors must also submit a list of job subcontractors to the License Collector."
offices:
  - name: Building Division Boards of Examiners
    topic: licenses
    url: "https://www.stlouis-mo.gov/government/departments/public-safety/building/boards-of-examiners/index.cfm"
  - name: Office of the License Collector
    topic: licenses
    url: "https://www.stlouis-mo.gov/government/departments/license/index.cfm"
  - name: Building Division Permits Section
    topic: permits
    url: "https://www.stlouis-mo.gov/government/departments/public-safety/building/permits/building-permits/building-permit.cfm"
todo:
  - Check whether the Building Division publishes or will provide via public records request a bulk roster of active local electrical, plumbing, mechanical, sprinkler, demolition, and stationary engineer licensees (no public online trade-license lookup was found on 2026-12-29)
  - Test query parameters (CreatedStartDate, CreatedEndDate, ParcelID) on the STL City Permits JSON APIs to confirm pagination and full historical backfill behavior
  - Review terms of use for stlouis-mo.gov Open Data and stlcitypermits.com API endpoints before enabling automated ingestion
resources:
  - name: STL City Permits Portal
    url: https://www.stlcitypermits.com/
    description: Online portal for applying for building, trade, demolition, and occupancy permits, scheduling inspections, and viewing public permit records.
  - name: STL City Permits API Test Page
    url: https://stlcitypermits.com/system/apitest.aspx
    description: Interactive parameter reference for the City's live JSON permit, demolition, occupancy, and inspection APIs.
  - name: Building Commissioner Open Data Catalog
    url: https://www.stlouis-mo.gov/data/departments/department.cfm?id=86
    description: Index of City of St. Louis Open Data datasets for building, electrical, mechanical, plumbing, sprinkler, demolition, and occupancy permits.
  - name: Building Inspector Lookup by Address
    url: https://stlcitypermits.com/ContactUs.aspx
    description: Look up assigned Building Division inspectors and supervisors for a St. Louis City address.
photos:
  - file: ./photo-1.jpg
    alt: "The Stadium City Park in 2023"
    author: "Bluefiredragon09"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:City_Park,_Saint_Louis.jpg"
  - file: ./photo-2.jpg
    alt: "Currier & Ives image of the City of Saint Louis and Mississippi Riverfront in 1874"
    author: "Parsons & Atwater New York : Published by Currier &..."
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:City_of_Saint_Louis_and_Riverfront,_1874.jpg"
  - file: ./photo-3.jpg
    alt: "Gateway Arch - St. Louis - Missouri (17275578342)"
    author: "Sam valadi"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Gateway_Arch_-_St._Louis_-_Missouri_(17275578342).jpg"
---

The City of St. Louis is an independent city outside St. Louis County, and its Department of Public Safety Building Division licenses key construction trades locally through separate Boards of Examiners. Local trade licenses are required for electrical contractors and electricians, master and journeyman plumbers and drainlayers, mechanical and pipefitting contractors, fire sprinkler contractors and fitters, demolition contractors, and stationary engineers and boiler operators. St. Louis City does not require a separate trade exam for general contractors, but every contractor and subcontractor working in the City must hold a Construction Industry Contractor Graduated Business License from the Office of the License Collector and furnish proof of workers' compensation insurance or a statutory exemption. Missouri's optional statewide electrical contractor license is also valid in St. Louis City in place of a local electrical license, alongside state-level licenses for elevator, well-drilling, manufactured home, asbestos, lead, and LP gas work.

To verify a contractor's city business license, use the Office of the License Collector's nightly updated Business License Search, and check the STL Recovers Contractor Registry on STL City Permits for approved tornado-recovery general, roofing, demolition, and remediation contractors; the Building Division does not publish a public online roster of local trade licenses, so verify trade credentials by calling the Permits Section or checking recent permits. You can look up property permit history through the City's Building Permits Search by Address tool, and St. Louis Open Data plus the STL City Permits platform publish live, unauthenticated JSON APIs for electrical, plumbing, mechanical, sprinkler, and demolition permits (including contractor company names), historical CSV archives for trade permits, and a 30-day Building Permits dashboard with CSV and JSON exports.
