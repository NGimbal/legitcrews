---
place: Cole County
kind: county
county: Cole
wikipedia: https://en.wikipedia.org/wiki/Cole_County,_Missouri
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Cole%20County%2C%20Missouri
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: mo
rules:
  - trades: [contractor, general]
    url: "https://www.colecounty.org/280/Building-Permits"
    note: "Cole County Public Works requires all contractors doing business in unincorporated Cole County to obtain an annual Contractor's Certification ($175 fee) and enforces county building codes (2000 IBC, 2000 IRC, 2000 IPC, and 2002 NEC) for residential, commercial, remodel, addition, accessory, agricultural, and manufactured-home permits."
  - trades: [electrical]
    url: "https://www.jeffersoncitymo.gov/government/building_regulations/contractor_licensing/Electrical.php"
    note: "Jefferson City requires electrical contractors and their working master, journeyman, and apprentice employees to hold local licenses from the Building Regulations Division. Contractors holding a Missouri statewide electrical contractor license must still register for a City of Jefferson Electrical Business License ($233) with proof of insurance."
  - trades: [plumbing]
    url: "https://www.jeffersoncitymo.gov/government/building_regulations/contractor_licensing/plumbing.php"
    note: "Jefferson City requires all plumbing contractors and working plumbers operating within city limits to hold a local plumbing license from the Building Regulations Division, with a narrow exception for homeowners performing work on their own residence when approved by the plumbing inspector."
  - trades: [general, contractor, hvac, roofing, home-improvement]
    url: "https://www.jeffersoncitymo.gov/government/building_regulations/contractor_licensing/index.php"
    note: "All contractors working in Jefferson City outside of electrical and plumbing trades must obtain a city business license from the Business License Division before starting work."
offices:
  - name: Cole County Public Works
    topic: licenses
    url: "https://www.colecounty.org/280/Building-Permits"
  - name: Cole County Public Works
    topic: permits
    url: "https://www.colecounty.org/280/Building-Permits"
  - name: Jefferson City Building Regulations Division
    topic: licenses
    url: "https://www.jeffersoncitymo.gov/government/building_regulations/contractor_licensing/index.php"
  - name: Jefferson City Building Regulations Division
    topic: permits
    url: "https://www.jeffersoncitymo.gov/government/building_regulations/permits.php"
  - name: Jefferson City Business License Division
    topic: licenses
    url: "https://www.jeffersoncitymo.gov/government/business_licensing.php"
  - name: Village of Wardsville
    topic: permits
    url: "https://wardsville.org/building-permits-and-inspections"
  - name: City of Russellville
    topic: licenses
    url: "https://cityofrussellvillemo.com/forms-and-permits/"
todo:
  - Review terms of use and access rules before enabling scrapers for Cole County OpenGov, Jefferson City contractor PDF rosters, Laserfiche monthly permit reports, and SmartGov reports
  - Run a live query on countyofcolemo.portal.opengov.com/search to confirm whether Cole County Contractor Registration records are publicly searchable alongside building permits and inspect returned fields
  - Download a sample monthly GovWell PDF from the Jefferson City Laserfiche repository (portal.laserfiche.com/Portal/Browse.aspx?id=668376&repo=r-49e9e584) to verify exact columns and confirm whether contractor names or license numbers are listed
  - Check whether Jefferson City's GovWell portal (app.govwell.com/jefferson-city-mo) exposes a public permit or license lookup endpoint alongside application workflows
resources:
  - name: Cole County OpenGov Permit Portal
    url: https://countyofcolemo.portal.opengov.com/
    description: Apply online for unincorporated Cole County building permits and annual contractor certifications, or search public permit records.
  - name: Jefferson City GovWell Permit and License Portal
    url: https://app.govwell.com/jefferson-city-mo
    description: Online portal for Jefferson City building permits, electrical and plumbing trade licenses, business licenses, and inspection requests.
  - name: Cole County Building Permit Fee Schedule
    url: https://www.colecounty.org/867/Building-Permit-Fee-Schedule
    description: Fee schedule for residential, commercial, addition, remodel, accessory structure, manufactured home, and driveway permits in unincorporated Cole County.
  - name: MidMoGIS ArcGIS Hub
    url: https://midmogis-jeffcitymogis.hub.arcgis.com/
    description: Joint Cole County and Jefferson City GIS open data hub with parcel, address, zoning, city boundary, and FEMA flood layers.
  - name: Jefferson City Code of Ordinances (Chapter 8)
    url: https://library.municode.com/mo/jefferson_city/codes/code_of_ordinances?nodeId=CD_ORD_CH8BUBURE
    description: Municipal building, electrical, plumbing, and permitting ordinances for the City of Jefferson.
photos:
  - file: ./photo-1.jpg
    alt: "Cole County Courthouse in Jefferson City, Missouri in 2025"
    author: "Antony-22"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Cole_County_Courthouse_2025.jpg"
---

Missouri does not license general contractors, remodelers, plumbers, HVAC technicians, or roofers at the state level, though it offers an optional statewide electrical contractor license that local governments must recognize alongside state specialty licenses for elevators, manufactured home installation, wells, septic systems, and abatement. In Cole County, local requirements depend on whether a job is inside city limits or in unincorporated county territory. All contractors working in unincorporated Cole County must hold an annual Contractor's Certification ($175) from Cole County Public Works, which also administers county building permits and coordinates permitting for smaller municipalities such as Russellville and Wardsville. Inside Jefferson City, the Building Regulations Division licenses electrical and plumbing contractors and their working tradespeople directly, while all other contractors must hold a Jefferson City business license.

To verify licensed tradespeople in Jefferson City, the Building Regulations Division publishes regularly updated PDF rosters of licensed electrical contractors and licensed plumbing contractors on its website, while permit and license applications run through the city's GovWell portal. Building permits in Jefferson City can be reviewed through monthly GovWell and legacy SmartGov PDF reports hosted in the city's public Laserfiche repository as well as the legacy SmartGov report viewer. For unincorporated Cole County, building permits and contractor registrations are handled on the county's OpenGov portal, which includes a public record search page, and Cole County Public Works also publishes a monthly PDF list of issued building permits on its website.
