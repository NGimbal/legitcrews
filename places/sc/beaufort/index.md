---
place: Beaufort County
kind: county
county: Beaufort
wikipedia: https://en.wikipedia.org/wiki/Beaufort_County,_South_Carolina
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Beaufort%20County%2C%20South%20Carolina
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: sc
rules:
  - trades: [contractor, general, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://www.beaufortcountysc.gov/building-codes/requirements.html"
    note: "Unincorporated Beaufort County requires prime contractors and all subcontractors pulling building permits to hold an active South Carolina LLR license and a Beaufort County Business License (annual May 1–April 30 cycle; nonresident rates are doubled for businesses located outside unincorporated county limits)."
  - trades: [contractor, general, electrical, plumbing, hvac, construction-trades]
    url: "https://hiltonheadislandsc.gov/services/building/contractor_license.php"
    note: "The Town of Hilton Head Island requires all homebuilders, general, mechanical, and specialty contractors operating in town limits to register with the Community Development Department (submitting a contractor registration form and SC state license card) and maintain a Town of Hilton Head Island Business License."
  - trades: [landscaping, plumbing]
    url: "https://hiltonheadislandsc.gov/services/building/contractor_license.php"
    note: "The Town of Hilton Head Island issues a local Trade Certificate for Irrigation Installers ($25 initial fee, $10 annual renewal by December 31)."
  - trades: [registered-installer]
    url: "https://www.beaufortcountysc.gov/building-codes/index.html"
    note: "Beaufort County Building Services registers all manufactured homes placed anywhere in Beaufort County, including inside municipalities."
offices:
  - name: Beaufort County
    topic: permits
    url: "https://www.beaufortcountysc.gov/building-codes/index.html"
  - name: Beaufort County
    topic: licenses
    url: "https://www.beaufortcountysc.gov/business-services/index.html"
  - name: Hilton Head Island
    topic: licenses
    url: "https://hiltonheadislandsc.gov/services/building/contractor_license.php"
  - name: Hilton Head Island
    topic: permits
    url: "https://hiltonheadislandsc.gov/services/building/building_permits.php"
  - name: Bluffton
    topic: permits
    url: "https://www.townofbluffton.sc.gov/214/Building-Safety"
  - name: Bluffton
    topic: licenses
    url: "https://www.townofbluffton.sc.gov/252/Business-License-Division"
  - name: Beaufort
    topic: permits
    url: "https://sc-beaufort.civicplus.com/156/Building-Permits"
  - name: Beaufort
    topic: licenses
    url: "https://sc-beaufort.civicplus.com/231/Business-License"
  - name: Port Royal
    topic: permits
    url: "https://www.portroyal.org/161/Building-Department"
  - name: Port Royal
    topic: licenses
    url: "https://www.portroyal.org/162/Business-License"
todo:
  - Review robots.txt and terms of use on all four Tyler EnerGov CSS portals (Beaufort County, Hilton Head Island, Bluffton, and City of Beaufort) and inspect whether permit detail endpoints expose contractor names and SC license numbers before enabling scrapers
  - Verify whether Town of Bluffton's Evolve Public business license search module works without account login and confirm Excel export columns
  - Check whether Beaufort County Building Services still issues any local electrical contractor licenses referenced in its mission statement or relies solely on South Carolina LLR mechanical/electrical licensing
  - Inspect a sample monthly Town of Bluffton "Permits Issued by Contractor" PDF report to confirm field layout for automated parsing
resources:
  - name: Beaufort County GIS Mapping & Applications Hub
    url: https://gis-department-mapping-site-collage-bcscgis.hub.arcgis.com/
    description: Interactive parcel mapping, zoning, flood elevations, tax district locator, and aerial imagery for Beaufort County.
  - name: Beaufort County Building Permit Fee Schedule (Ord. 74-97)
    url: https://www.beaufortcountysc.gov/building-codes/documents/Sec74-97BuildingPermitFees.pdf
    description: Official unincorporated Beaufort County building permit fee schedule.
  - name: Hilton Head Island Building Records Portal Guide
    url: https://hiltonheadislandsc.gov/services/building/building_records.php
    description: Instructions for searching post-April 2014 permits in EnerGov CSS, 1984–2014 legacy permits, flood elevation certificates, and pre-1984 county FOIA requests.
  - name: Town of Bluffton Explorer GIS Map
    url: https://www.townofbluffton.us/map/
    description: Interactive Town of Bluffton map for verifying town limits, parcels, and zoning.
  - name: City of Beaufort Building Permit Fee Schedule
    url: https://sc-beaufort.civicplus.com/DocumentCenter/View/9388
    description: Official City of Beaufort building and permitting fee schedule.
photos:
  - file: ./photo-1.jpg
    alt: "Beaufort - 'Old Fort' 01"
    author: "Published for Luther's Pharmacy by The Albertype Co."
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Beaufort_-_%22Old_Fort%22_01.jpg"
  - file: ./photo-2.jpg
    alt: "Photomechanical print (postcard) : albertype, hand colored Divided back"
    author: "Published for Luther's Pharmacy by The Albertype Co."
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Beaufort_-_%22Old_Fort%22_02.jpg"
  - file: ./photo-3.jpg
    alt: "The Arsenal - Beaufort, SC"
    author: "Upstateherd"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:The_Arsenal_-_Beaufort,_SC.jpg"
---

South Carolina licenses commercial and residential contractors at the state level through the Department of Labor, Licensing and Regulation (LLR), and those state credentials are required throughout Beaufort County before a building permit can be issued. On top of state licensing, unincorporated Beaufort County and its municipalities—Hilton Head Island, Bluffton, the City of Beaufort, and Port Royal—each require contractors and subcontractors working inside their borders to carry a local annual business license (running May 1 through April 30). The Town of Hilton Head Island also requires all contractors to register with its Community Development Department and issues a separate local Trade Certificate for irrigation installers, while Beaufort County Building Services registers all manufactured homes placed countywide.

For public lookups, unincorporated Beaufort County, Hilton Head Island, Bluffton, and the City of Beaufort each run a public Tyler Technologies EnerGov Citizen Self Service (CSS) portal where building permits, plans, and inspections can be searched and exported without logging in. Beaufort County's EnerGov portal also includes a public business license search, Hilton Head Island publishes a separate ProgressiveCloud business license lookup and a legacy archive for pre-April 2014 permits, and Bluffton supplements its EnerGov portal with an interactive ArcGIS Permit Application Finder (with CSV export), monthly Permits Issued by Contractor PDF reports, and an Evolve Public business license portal. The Town of Port Royal processes building permits by email or in person and does not publish an online permit or business-license lookup database.
