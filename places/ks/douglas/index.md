---
place: Douglas County
kind: county
county: Douglas
wikipedia: https://en.wikipedia.org/wiki/Douglas_County,_Kansas
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Douglas%20County%2C%20Kansas
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: ks
rules:
  - trades: [plumbing, electrical, hvac]
    url: "https://www.dgcoks.gov/sites/default/files/media/depts/administration/pdf/county-code-chapter-13.pdf"
    note: "Under Chapter 13 (Construction Codes), Section 13-118 of the Douglas County Code, unincorporated Douglas County does not issue its own separate county trade licenses; instead, plumbers, electricians, and mechanical/HVAC contractors working in unincorporated areas must hold a valid license from a recognized Kansas jurisdiction under K.S.A. 12-1508 et seq."
  - trades: [general, contractor, roofing, plumbing, electrical, hvac, construction-trades]
    url: "https://www.lawrenceks.gov/files/assets/public/v/1/pds/documents/contractor-licensing/pds-bsd-art-15-9634.pdf"
    note: "Under Chapter 5, Article 15 (Ordinance No. 9634) of the Lawrence City Code, contractors performing work that requires a building permit inside Lawrence city limits must hold a City of Lawrence contractor license (Class A General, Class B Building, Class C Residential, Class D Specialty for Framing/Concrete/Roofing/Swimming Pool, Class E Trade Specialty for Mechanical/Plumbing/Electrical/Fireplace, or Class L Limited Specialty). Class D Roofing contractors must also hold a valid State of Kansas Roofing Registration Certificate and $1,000,000 in general liability insurance, and employees performing Class E trade work must hold individual Master or Journeyman tradesperson licenses."
  - trades: [general, contractor, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://cityofeudoraks.gov/422/Licensed-Contractors"
    note: "The City of Eudora requires all contractors performing work under a city-issued building permit to hold a City of Eudora contractor license covering general, concrete, electrical, mechanical, plumbing, roofing, fence, or miscellaneous trades."
offices:
  - name: Douglas County
    topic: permits
    url: "https://www.dgcoks.gov/zoning-and-codes/building-code"
  - name: Lawrence
    topic: licenses
    url: "https://www.lawrenceks.gov/City/PDS/Building-Safety/Contractor-Licensing"
  - name: Lawrence
    topic: permits
    url: "https://www.lawrenceks.gov/City/PDS/Building-Safety/Building-Permits"
  - name: Eudora
    topic: licenses
    url: "https://cityofeudoraks.gov/422/Licensed-Contractors"
  - name: Eudora
    topic: permits
    url: "https://cityofeudoraks.gov/87/Applications-Permits"
  - name: Baldwin City
    topic: permits
    url: "https://www.baldwincity.gov/document-sub-categories/permits"
todo:
  - Review terms of use for Lawrence Civic Access (Tyler EnerGov), Lawrence Citizen Connect (Socrata), and Douglas County SmartGov before enabling automated scrapers
  - Inspect the City of Lawrence Citizen Connect Socrata backend to determine whether a direct Socrata API or bulk CSV export endpoint is exposed for permits and licenses
  - Confirm whether Baldwin City issues separate local contractor licenses or accepts valid licenses from other Kansas jurisdictions under Chapter IV of the Baldwin City Code
  - Check whether the City of Eudora publishes an online licensed contractors roster in the future (currently available only by phone at 785-542-2153, and its Municipal Online Payments portal requires login)
resources:
  - name: Douglas County Public Property Viewer
    url: "https://www.dgcoks.gov/propertyviewer"
    description: Interactive GIS parcel viewer to identify real estate parcels, townships, zoning districts, and whether a property lies inside city limits or unincorporated Douglas County.
  - name: Douglas County Zoning and Codes Fee Schedule
    url: "https://www.dgcoks.gov/document/zoning-and-codes-fees"
    description: Official fee schedule for residential, commercial, and zoning permits in unincorporated Douglas County.
  - name: Lawrence Enterprise Permitting & Licensing (EPL) Guide
    url: "https://www.lawrenceks.gov/City/PDS/EPL"
    description: City of Lawrence portal hub with step-by-step guides for searching public records, applying for contractor and tradesperson licenses, and accessing Citizen Connect.
  - name: Lawrence Maps and Featured Content Catalog
    url: "https://www.lawrenceks.gov/City/IT/Maps"
    description: City of Lawrence ArcGIS gallery featuring the Lawrence Atlas, Lawrence Geoportal, zoning maps, and downloadable municipal GIS datasets.
photos:
  - file: ./photo-1.jpg
    alt: "A view of the dam of Lone Star Lake taken from an RC plane"
    author: "LepomisLS"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Lone_Star_Lake_Dam,_Douglas_County_Kansas,_Aerial_View.jpg"
  - file: ./photo-2.jpg
    alt: "Waited outside in the rain for thirty minutes to get inside, and be thrust into this for another half hour. It was"
    author: "Ian T. McFarland from Los Angeles, USA"
    license: "CC BY-SA 2.0"
    license_url: "https://creativecommons.org/licenses/by-sa/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Douglas_County_Caucus_(2245309963).jpg"
---

Because Kansas does not license general contractors, electricians, plumbers, or HVAC contractors at the state level, local rules in Douglas County depend on whether the job site is inside a city or in unincorporated county territory. Unincorporated Douglas County does not issue its own separate trade licenses; instead, Chapter 13 of the County Code requires plumbers, electricians, and mechanical contractors working on unincorporated properties to hold a valid license from a recognized Kansas jurisdiction, while roofing contractors statewide must register with the Kansas Attorney General. Inside the City of Lawrence, Chapter 5, Article 15 requires building and trade contractors—including general, residential, framing, concrete, roofing, pool, electrical, plumbing, mechanical, and fireplace contractors, plus Master and Journeyman trade employees—to hold a City of Lawrence license. The City of Eudora likewise requires a municipal contractor license for any contractor pulling a city building permit, while Baldwin City issues local building and trade permits and collects contractor license numbers on permit applications.

To verify Lawrence contractor licenses and search Lawrence building permits online, use the City of Lawrence Civic Access portal (Tyler Technologies Enterprise Permitting & Licensing), which supports public searches without login and lets users export up to 1,000 results at a time; Lawrence also publishes permits, plans, inspections, and business licenses on its Socrata-powered Citizen Connect map dashboard. For unincorporated Douglas County building permits, search active and historical records by address, parcel number, or primary contractor through the Douglas County Zoning & Codes SmartGov portal, or browse the county's monthly issued building permit reports (published as HTML tables starting in September 2026 and PDFs for earlier months, each listing the primary contractor and valuation). Eudora's online utility, permit, and licensing portal requires an account login, so residents verify Eudora's licensed contractor list by calling (785) 542-2153.
