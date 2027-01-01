---
place: Roanoke County
kind: county
county: Roanoke
wikipedia: https://en.wikipedia.org/wiki/Roanoke_County,_Virginia
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Roanoke%20County%2C%20Virginia
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: va
rules:
  - trades: [contractor, general, electrical, plumbing, hvac, gas, fire-protection, construction-trades]
    url: "https://www.roanokecountyva.gov/301/Building-Safety"
    note: "Roanoke County does not issue local trade competency licenses; Virginia DPOR licenses contracting businesses and individual tradesmen statewide. The Office of Building Safety enforces the Virginia Uniform Statewide Building Code (USBC), issues building and trade permits across the county (and performs all building inspections in the Town of Vinton), and requires contractors applying for permits to provide evidence of active Virginia state licensure or statutory exemption."
  - trades: [contractor, general, home-improvement, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://www.roanokecountyva.gov/449/Business-Licenses"
    note: "Contractors performing work in Roanoke County (including out-of-area contractors, unless exempt) must obtain an annual Business, Professional and Occupational License (BPOL) tax license from the Commissioner of the Revenue within 30 days of starting work and renew by March 1. Contractors pay $0.16 per $100 of gross receipts ($50 annual minimum for estimates under $134,999) and must present their Virginia DPOR contractor license and SCC trade name registration."
  - trades: [contractor, general, electrical, plumbing, hvac, construction-trades]
    url: "https://vintonva.gov/223/Building-Permits"
    note: "Within the incorporated Town of Vinton, contractors must obtain a Town Zoning Permit from Vinton Planning and Zoning before applying for building or trade permits, and businesses operating in town limits need an annual Town of Vinton business license from Finance/Treasurer by March 1. Vinton processes trade and over-the-counter permits in-house, while commercial building permits and residential permits requiring plan review are submitted to Roanoke County Building Safety, which also conducts all inspections in Vinton."
offices:
  - name: Roanoke County Office of Building Safety
    topic: permits
    url: "https://www.roanokecountyva.gov/301/Building-Safety"
  - name: Roanoke County Commissioner of the Revenue
    topic: licenses
    url: "https://www.roanokecountyva.gov/449/Business-Licenses"
  - name: Town of Vinton Planning and Zoning
    topic: permits
    url: "https://vintonva.gov/174/Permits-Inspections"
  - name: Town of Vinton Finance/Treasurer
    topic: licenses
    url: "https://www.vintonva.gov/101/Business-License-Information"
todo:
  - Review terms of use and robots.txt for arcgis.roanokecountyva.gov and permits.roanokecountyva.gov before enabling automated permit scrapers
  - Inspect gisweb.roanokecountyva.gov/CitizensConnectApi/ responses to determine whether contractor names or Virginia DPOR license numbers are exposed per permit (the public ArcGIS MapServer layers omit contractor fields)
  - Note that cityworksprod.roanokecountyva.gov/publicaccess requires a registered account and does not offer anonymous public permit search
resources:
  - name: Citizen Connect Permits
    url: "https://permits.roanokecountyva.gov/"
    description: Public interactive map and search app for Roanoke County and Town of Vinton building permit status by address, owner name, or parcel ID.
  - name: Roanoke County Public Access Portal
    url: "https://www.roanokecountyva.gov/2597/Public-Access-Portal"
    description: Instructions, video tutorials, and login link for Roanoke County's Cityworks online permit application and plan submittal portal.
  - name: Roanoke County Building Permit Fees
    url: "https://www.roanokecountyva.gov/1376/Building-Permit-Fees"
    description: Official residential and commercial building and trade permit fee schedule.
  - name: Roanoke County GIS Services & Maps Gallery
    url: "https://www.roanokecountyva.gov/1657/GIS-Services-Information"
    description: Access to OneView parcel maps, TaxView, Property Report, and other county GIS apps covering Roanoke County and the Town of Vinton.
  - name: Roanoke County Open Data Portal
    url: "https://data.roanokecountyva.gov/"
    description: ArcGIS Hub open data portal for county zoning, parcels, floodplains, and GIS downloads.
  - name: Roanoke County Code — Chapter 7 Building Regulations
    url: "https://library.municode.com/va/roanoke_county/codes/code_of_ordinances?nodeId=PTICOCO_CH7BURE"
    description: County building code ordinances on Municode.
photos:
  - file: ./photo-1.jpg
    alt: "Roanoke County courthouse, in Salem Virginia"
    author: "Mojo Hand"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Roanoke_County_courthouse.JPG"
---

Virginia licenses contracting businesses and individual electricians, plumbers, HVAC tradesmen, and gas fitters at the state level through the Department of Professional and Occupational Regulation (DPOR), and state law exempts DPOR-licensed contractors from local trade competency exams. Roanoke County does not issue local trade competency licenses; instead, contractors working in the county—including out-of-area contractors unless exempt—must hold a local Business, Professional and Occupational License (BPOL) tax license from the Commissioner of the Revenue, and contractors working inside the incorporated Town of Vinton also need a Town of Vinton business license. The neighboring cities of Roanoke and Salem are independent Virginia cities with their own separate licensing and permitting offices.

Neither Roanoke County nor the Town of Vinton publishes a public online directory of local business licenses, so contractor credentials should be verified through Virginia's statewide DPOR lookup. For building permits, Roanoke County provides two unauthenticated public tools covering both the county and the Town of Vinton: the Citizen Connect Permits web app for searching permit status by address, owner name, or parcel ID, and public ArcGIS REST API layers under Cityworks Dashboards with nearly 30,000 permit records and 68,000 inspection records updated daily since October 2019. Applying for permits and uploading plans online uses the county's login-gated Cityworks Public Access Portal, while Town of Vinton projects require a town zoning permit from Vinton Planning and Zoning before building permits are issued.
