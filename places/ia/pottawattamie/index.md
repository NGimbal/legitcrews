---
place: Pottawattamie County
kind: county
county: Pottawattamie
wikipedia: https://en.wikipedia.org/wiki/Pottawattamie_County,_Iowa
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Pottawattamie%20County%2C%20Iowa
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: ia
rules:
  - trades: [general, contractor, roofing, home-improvement, construction-trades]
    url: "https://www.councilbluffs-ia.gov/2274/Contractor-Licensing"
    note: "Under Council Bluffs Municipal Code Chapter 13.07 (amended by Ordinances 6627, 6637, and 6673), contractors working inside Council Bluffs must hold a current city contractor license or registration and proof of commercial general liability and workers' compensation insurance in addition to Iowa DIAL contractor registration. Exam-based biennial licenses cover Class A and B general contractors, Class C and D residential contractors, and Class E roofing contractors; registration-only categories cover demolition, residential siding, window/door replacement, fence, grading, moving, sign, solar, and swimming pool contractors."
  - trades: [landscaping, public-work, contractor]
    url: "https://www.councilbluffs-ia.gov/2274/Contractor-Licensing"
    note: "Under Council Bluffs Municipal Code Chapter 13.13, utility contractors performing water/sewer utility work in Council Bluffs must hold a city Utility Master or Utility Journeyman license by exam, and lawn irrigation contractors must maintain a city Lawn Irrigation Contractor registration."
  - trades: [electrical, plumbing, hvac, gas]
    url: "https://www.councilbluffs-ia.gov/2274/Contractor-Licensing"
    note: "Plumbing, mechanical/HVAC, and electrical contractors throughout Pottawattamie County—including Council Bluffs and Carter Lake—are licensed at the state level by the Iowa Department of Inspections, Appeals, and Licensing (DIAL). Council Bluffs and Carter Lake still issue local trade permits and conduct inspections within city limits."
  - trades: [general, contractor, construction-trades]
    url: "https://www.pottcounty-ia.gov/files/county_code/_62459.pdf"
    note: "Pottawattamie County Code Title 10 adopts the State of Iowa Building, Residential, Existing Building, and Demolition codes for unincorporated areas. The county does not issue separate county contractor competency licenses and relies on Iowa DIAL contractor registration and state trade licenses."
offices:
  - name: Pottawattamie County Planning & Development
    topic: permits
    url: "https://www.pottcounty-ia.gov/planning_and_development/"
  - name: Council Bluffs
    topic: licenses
    url: "https://www.councilbluffs-ia.gov/2274/Contractor-Licensing"
  - name: Council Bluffs
    topic: permits
    url: "https://www.councilbluffs-ia.gov/2273/Building-Department"
  - name: Carter Lake Building & Zoning
    topic: permits
    url: "https://cityofcarterlake.com/departments/building-zoning-department/"
todo:
  - Review terms of use for Pottawattamie County ArcGIS Enterprise REST services and Council Bluffs monthly permit PDFs before enabling automated scraping
  - Check whether Council Bluffs publishes 2026 monthly building permit PDFs on the Monthly Permit Reports page or exposes an anonymous EnerGov public search endpoint
  - Confirm whether Pottawattamie County's CitizenServe portal provides an unauthenticated public permit search in a standard browser without triggering bot verification
  - Confirm whether Council Bluffs publishes a downloadable roster of city-licensed contractors outside the login-gated EnerGov portal
resources:
  - name: Pottawattamie County GIS Open Data Hub
    url: https://open-data-pottcounty.hub.arcgis.com/
    description: Countywide open geospatial portal hosting parcel, zoning, building footprint, and planning permit document layers.
  - name: Pottawattamie County Property Zoning Search
    url: https://apps.vertigisstudio.com/web/?app=a37967f54b504d85a6bae6affbf1de41
    description: Interactive county map viewer for checking parcel zoning classifications and jurisdiction boundaries.
  - name: Council Bluffs Building Fee Schedule
    url: https://www.councilbluffs-ia.gov/2278/Fees
    description: Permit fee summary and links to Council Bluffs Municipal Code Chapter 2.08 schedule of fees.
  - name: Council Bluffs Customer Portal How-To Guides
    url: https://www.councilbluffs-ia.gov/2613/Customer-Portal-How-To-Guides
    description: Step-by-step instructions for applying for permits, scheduling inspections, and renewing contractor licenses in Council Bluffs' EnerGov portal.
photos:
  - file: ./photo-1.jpg
    alt: "Pottawattamie County IA Courthouse"
    author: "Scott Romine"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Pottawattamie_County_IA_Courthouse.jpg"
---

Contractor licensing in Pottawattamie County combines Iowa's statewide system with local municipal requirements in Council Bluffs. Across unincorporated Pottawattamie County and smaller cities such as Carter Lake, contractors do not need a separate county trade license and instead rely on Iowa Department of Inspections, Appeals, and Licensing (DIAL) construction contractor registration and state licenses for electrical, plumbing, HVAC/mechanical, and fire protection trades. Inside the City of Council Bluffs, however, Municipal Code Chapter 13 requires general, residential, roofing, utility, and specialty contractors (such as demolition, siding, window/door, fencing, grading, sign, solar, swimming pool, and lawn irrigation contractors) to hold a city contractor license or registration and proof of insurance in addition to any required Iowa state credentials.

Council Bluffs manages contractor licenses and building permits through its Tyler EnerGov Customer Portal, which requires a Tyler Portico account login and does not expose an anonymous public contractor directory; city license status can be confirmed directly with the Building Division at (712) 890-5276, while issued Council Bluffs building and trade permits—including contractor names, addresses, valuations, and project descriptions—are published publicly in monthly PDF reports. For unincorporated Pottawattamie County, the Office of Planning and Development processes permits through CitizenServe and publishes more than 31,000 parcel-linked building, trade, demolition, septic, and well permit document records through its public ArcGIS REST FeatureServer.
