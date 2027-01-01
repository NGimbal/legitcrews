---
place: Adams County
kind: county
county: Adams
wikipedia: https://en.wikipedia.org/wiki/Adams_County,_Colorado
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Adams%20County%2C%20Colorado
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: co
rules:
  - trades: [general, construction-trades, roofing, hvac]
    url: "https://adamscountyco.gov/our-county/community-economic-development/building-safety/permit-fees-contractor-registration/"
    note: "All contractors working in unincorporated Adams County must register with Building Safety through the E-Permit Center before pulling a permit (no registration fee). The county issues four general contractor classes (Class A through Class D) and requires proof of general liability insurance plus either an ICC certification or an active Colorado municipal contractor license."
  - trades: [electrical, plumbing, gas]
    url: "https://adamscountyco.gov/wp-content/uploads/2025/08/dsr-chapter-02.pdf"
    note: "Under Adams County Development Standards and Regulations Chapter 2 (§ 2-02-06-02-03 and § 2-02-06-02-04), electrical and plumbing contractors must hold an active Colorado state license and register with the County Chief Building Official before working in unincorporated Adams County; county registrations are valid for three years."
  - trades: [general, hvac, roofing, electrical, plumbing, construction-trades]
    url: "https://www.thorntonco.gov/business-development/city-development/building-permits-inspections/contractor-information"
    note: "Cities in Adams County — including Thornton, Westminster, Commerce City, Brighton, and Northglenn — enforce separate municipal contractor licensing rules and do not accept a county registration inside city limits. Thornton, Brighton, Commerce City, and Westminster require Class A–D or trade-specific municipal licenses with ICC certification or reciprocal licensing (Westminster enforces ICC certification starting January 1, 2027)."
offices:
  - name: Adams County Building Safety (Contractor Registration)
    topic: licenses
    url: "https://adamscountyco.gov/our-county/community-economic-development/building-safety/permit-fees-contractor-registration/"
  - name: Adams County Building Safety
    topic: permits
    url: "https://adamscountyco.gov/service/apply-for-a-building-permit/"
  - name: Thornton Building Inspection Division
    topic: licenses
    url: "https://www.thorntonco.gov/business-development/city-development/building-permits-inspections/contractor-information"
  - name: Thornton Building Inspection Division
    topic: permits
    url: "https://www.thorntonco.gov/business-development/city-development/building-permits-inspections"
  - name: Westminster Building Division
    topic: permits
    url: "https://www.westminsterco.gov/621/Building"
  - name: Commerce City Building Safety
    topic: permits
    url: "https://www.c3gov.com/Business-Development/Building-Permits-Inspections/Step-2-Permit-Application-Contractor-Licensing-Reviews"
  - name: Brighton Community Development
    topic: licenses
    url: "https://www.brightonco.gov/2951/ContractorLicensing"
  - name: Brighton Community Development
    topic: permits
    url: "https://www.brightonco.gov/222/Permitting"
  - name: Northglenn Building Division
    topic: permits
    url: "https://www.northglenn.org/government/departments/building/pull_a_permit.php"
todo:
  - Review Adams County Accela terms, ArcGIS Hub data disclaimer, and municipal portal terms of use before enabling automated scrapers
  - Commerce City eTRAKiT building permit search (/Search/permit.aspx) and Thornton CityView permit/license locators (/Permit/Locator, /License/Locator) require an account login; evaluate whether public-records requests or authenticated workflows are needed
  - Check whether Aurora (which straddles Arapahoe, Adams, and Douglas counties) is covered under Arapahoe County or needs a cross-reference for Adams County addresses
resources:
  - name: Eye on Adams Interactive Permit Map
    url: https://experience.arcgis.com/experience/4d5976e4e8024ec18f76ab8293f87fec
    description: Interactive map of active and historical building permits, planning cases, and code enforcement in unincorporated Adams County.
  - name: Adams County GIS Open Data Hub
    url: https://data-adcogov.opendata.arcgis.com/
    description: Public ArcGIS Hub with downloadable county GIS layers including parcels, zoning, floodplains, and building permits.
  - name: Adams County Submittal Checklists & Fee Schedules
    url: https://adamscountyco.gov/our-county/community-economic-development/submittal-checklists/
    description: Residential and commercial building permit checklists, fee schedules, and plan review requirements for unincorporated Adams County.
  - name: Westminster Daily Scheduled Inspections
    url: https://develop.cityofwestminster.us/etrakit/ExistingInspections.aspx
    description: Live list of scheduled building inspections for the City of Westminster via eTRAKiT.
  - name: Thornton Building Permit Fee Schedule
    url: https://www.thorntonco.gov/media/file/building-permit-fee-schedule
    description: Adopted 2026 building permit valuation and fee schedule for the City of Thornton.
photos:
  - file: ./photo-1.jpg
    alt: "Adams County Government Center in Brighton, Colorado"
    author: "Bdearthco"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Adams_County_Government_Center.jpg"
---

Colorado licenses electricians and plumbers statewide through DORA, but leaves general contractors, roofers, HVAC technicians, and other building trades to local jurisdictions. In unincorporated Adams County, every contractor must register with Adams County Building Safety through the E-Permit Center before pulling a permit—there is no county registration fee, but general contractors (Classes A–D) must submit liability insurance and either an ICC certification or an active Colorado municipal license, while electrical and plumbing contractors must register their state licenses for three-year terms. Incorporated cities in Adams County—including Thornton, Westminster, Commerce City, Brighton, and Northglenn—each run their own building departments and require separate municipal contractor licenses; a county registration does not cover work inside city limits.

You can verify unincorporated Adams County contractor registrations and building permits online without logging in through the county's Accela E-Permit Center, and bulk permit records (over 72,600 permits since 2011, updated daily) are publicly exposed via the Eye on Adams ArcGIS FeatureServer. Among major Adams County cities, Thornton publishes a complete 133-page downloadable PDF roster of all active licensed contractors alongside a public CityView property lookup, Westminster and Commerce City provide public eTRAKiT contractor lookups (with Westminster also offering public permit search), Brighton provides public permit and license record search on OpenGov, and Northglenn offers public building permit search through CommunityCore.
