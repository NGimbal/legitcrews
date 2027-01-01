---
place: Madison County
kind: county
county: Madison
wikipedia: https://en.wikipedia.org/wiki/Madison_County,_Alabama
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Madison%20County%2C%20Alabama
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: al
rules:
  - trades: [general, home-improvement, light-commercial, electrical, plumbing, gas, hvac, landscaping, low-voltage, fire-protection]
    url: "https://www.huntsvilleal.gov/development/building-construction/building-license-permits/license-classification/"
    note: "Under City of Huntsville Ordinance 93-725, all contractors and subcontractors working inside Huntsville city limits must hold a current City of Huntsville privilege (business) license, keep a certificate of general liability insurance on file with the Inspection Department, and hold the applicable Alabama state board license for their trade."
  - trades: [general, home-improvement, light-commercial, electrical, plumbing, gas, hvac, landscaping, low-voltage, fire-protection]
    url: "https://www.madisonal.gov/232/Contractor-Licensing"
    note: "All contractors and subcontractors doing business in the City of Madison must obtain a City of Madison business license through the Revenue Department, file a certificate of general liability insurance naming the city as certificate holder ($100,000/$200,000 bodily injury and $100,000 property damage minimums), and submit copies of their Alabama state trade licenses."
  - trades: [general, home-improvement, light-commercial, electrical, plumbing, gas, hvac]
    url: "https://www.madisoncountyal.gov/departments/inspection"
    note: "Unincorporated Madison County enforces adopted building, residential (2018 IRC Residential Construction Resolution), electrical, mechanical, plumbing, and gas codes along with Alabama Home Builders Licensure Board and General Contractors Board licensing requirements before issuing building permits. Businesses operating in the county must also hold applicable state and Madison County privilege licenses."
offices:
  - name: Madison County
    topic: permits
    url: "https://www.madisoncountyal.gov/departments/inspection"
  - name: Madison County
    topic: licenses
    url: "https://www.madisoncountyal.gov/departments/license-department/business"
  - name: Huntsville
    topic: permits
    url: "https://www.huntsvilleal.gov/development/building-construction/building-license-permits/"
  - name: Huntsville
    topic: licenses
    url: "https://www.huntsvilleal.gov/development/building-construction/building-license-permits/license-classification/"
  - name: Madison
    topic: licenses
    url: "https://www.madisonal.gov/232/Contractor-Licensing"
  - name: Madison
    topic: permits
    url: "https://www.madisonal.gov/58/Building"
  - name: New Hope
    topic: permits
    url: "https://www.newhopeal.gov/business/permits-and-inspections/"
  - name: Owens Cross Roads
    topic: permits
    url: "https://www.owenscrossroadsal.org/1210/Planning-Building-Department"
  - name: Triana
    topic: permits
    url: "https://townoftrianaal.gov/BuildingDeptandCodeEnforcement.aspx"
todo:
  - Review terms of use and robots policies before enabling scrapers for Madison County monthly permit PDFs, Madison County CityView, Huntsville Permit Stats, City of Madison eSuite Permits, and New Hope iWorQ
  - Test live queries in City of Madison eSuite Permits and New Hope iWorQ to confirm whether permit detail pages expose contractor names and license numbers
  - Check whether Huntsville's ArcGIS BuildingPermits and BusinessLicenses MapServer endpoints (currently 499 Token Required) or a future public records export can provide residential permit and business license data
  - Note that Huntsville's online inspection portal (inspection.huntsvilleal.gov) requires a taxpayer ID and passcode login and is not publicly searchable
resources:
  - name: Huntsville Online Inspection Portal
    url: https://inspection.huntsvilleal.gov/inspection/Online/Index.aspx
    description: Login-gated portal for contractors and property owners (using taxpayer ID and passcode) to purchase trade permits, request inspections, and check inspection pass/fail results in Huntsville.
  - name: Huntsville Building Permit Stats Dashboard
    url: https://maps.huntsvilleal.gov/permitstats/
    description: Interactive GIS dashboard tracking Huntsville residential permit counts by census tract and mapping recent commercial building permits.
  - name: Huntsville GIS Department and Interactive Maps
    url: https://www.huntsvilleal.gov/development/building-construction/gis/
    description: City of Huntsville GIS mapping hub for zoning, flood zones, parcel boundaries, and city-limits verification.
  - name: Madison County Tax Assessor Parcel Search
    url: https://www.madisoncountyal.gov/departments/tax-assessor
    description: Look up Madison County property records and Parcel Identification Numbers (PPIN) required for local permit applications.
  - name: Huntsville Contractor Business License Fee Schedule
    url: https://www.huntsvilleal.gov/development/building-construction/building-license-permits/contractor-business-license-fee-schedule/
    description: City of Huntsville general business license application and fee schedule for contractors and subcontractors.
photos:
  - file: ./photo-1.jpg
    alt: "Farm fields near New Market in Madison County, Alabama, United States."
    author: "Brian Stansberry"
    license: "CC BY 3.0"
    license_url: "https://creativecommons.org/licenses/by/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Madison-County-fields-al1.jpg"
  - file: ./photo-2.jpg
    alt: "Madison County Courthouse in Downtown Huntsville, Alabama in 2025"
    author: "Antony-22"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Madison_County_Courthouse_Huntsville_2025a.jpg"
  - file: ./photo-3.jpg
    alt: "Madison County Courthouse in Downtown Huntsville, Alabama in 2025"
    author: "Antony-22"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Madison_County_Courthouse_Huntsville_2025b.jpg"
---

Construction trade licensing in Madison County is handled at the state level by Alabama's separate licensing boards for general contractors, home builders and roofers, electricians, plumbers and gas fitters, HVAC contractors, electronic security firms, and fire protection contractors. Rather than running separate local trade-exam boards, Madison County, the City of Huntsville, and the City of Madison enforce those state credentials and require contractors and subcontractors to obtain a local business (privilege) license and keep general liability insurance on file before pulling building permits.

None of the county or municipal revenue offices publish an open online lookup for local contractor business licenses, so verify trade credentials through the relevant Alabama state board and confirm local business license status directly with the city or county revenue office. For building permits, unincorporated Madison County publishes monthly permit issuance PDF reports (including contractor names, addresses, and valuations) alongside its CityView property and permitting portal, the City of Madison offers an unauthenticated eSuite Permits public search by address or permit number, New Hope provides a public iWorQ permit search, and the City of Huntsville publishes a Building Permit Stats GIS dashboard and commercial permit feed (while its online inspection system requires an owner or contractor login).
