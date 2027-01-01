---
place: Shawnee County
kind: county
county: Shawnee
wikipedia: https://en.wikipedia.org/wiki/Shawnee_County,_Kansas
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Shawnee%20County%2C%20Kansas
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: ks
rules:
  - trades: [general, light-commercial, electrical, plumbing, hvac, roofing, fire-protection, landscaping, construction-trades, contractor]
    url: "https://topeka.municipal.codes/TMC/5.63"
    note: "Under Topeka Municipal Code Chapter 5.63, the City of Topeka Development Services Division licenses Commercial (Type I up to 3 stories, Type II unlimited), Residential, Concrete, Demolition, Elevator, Excavation, Fire Alarm, Fire Sprinkler, Framing, Roofing (in addition to Kansas Attorney General registration), and Swimming Pool contractors, as well as Electrical, Mechanical/HVAC, and Plumbing (including lawn irrigation, water softener, and backflow) contractors, masters, journeymen, and registered apprentices. Contractors must carry $300,000 per-occurrence commercial general liability insurance and workers' compensation coverage; licenses run on a two-year cycle expiring before December 15."
  - trades: [general, electrical, plumbing, hvac, construction-trades]
    url: "https://www.snco.gov/ludev/building_code.php"
    note: "Unincorporated Shawnee County does not issue local contractor licenses. Under Home Rule Resolutions 2017-1 and 2018-1, the county adopts Title 14 of the Topeka Municipal Code as the Shawnee County Building Code and enforces it through building permits and a notarized Affidavit of Code Compliance filed with the Land Use & Development Department."
offices:
  - name: Shawnee County
    topic: permits
    url: "https://www.snco.gov/ludev/permitting_permits_building.php"
  - name: Topeka
    topic: licenses
    url: "https://topeka.gov/business/contractor_information/index.php"
  - name: Topeka
    topic: permits
    url: "https://topeka.gov/how_do_i/permit-license/building/index.php"
todo:
  - Monitor Topeka's Tyler EnerGov Self-Service portal (launched September 2026) to see if unauthenticated public search for contractor licenses and permits is enabled
  - Check whether Topeka publishes updated licensed contractor PDF rosters beyond the August 6, 2024 snapshots or replaces them with a live EnerGov directory
  - Confirm whether Shawnee County Monthly Building Permit Reports at snco.gov/ludev/permitting_reports.php require interactive KORA form submission or have moved, and review K.S.A. 45-220(c)(2) terms before scraping
  - Review terms of use for Topeka's ArcGIS BuildingPermits MapServer before enabling automated permit scraping
resources:
  - name: Shawnee County permitting fee schedule
    url: https://cdn.snco.gov/ludev/document/fee_schedule_complete.pdf
    description: Complete building and land-use permit filing fee schedule for unincorporated Shawnee County.
  - name: Shawnee County property search map
    url: https://gis.sncoapps.us/propertysearch/index.html
    description: Interactive parcel, ownership, and jurisdictional map maintained by the Shawnee County Appraiser's Office.
  - name: Shawnee County GIS and mapping
    url: https://snco.gov/ap/mapping.php
    description: County GIS hub with links to property search, FEMA floodplain, tax unit, and City of Topeka map applications.
  - name: Topeka construction inspections
    url: https://topeka.gov/business/inspections/index.php
    description: Scheduling instructions and contact details for rough-in and final construction inspections in the City of Topeka.
  - name: Topeka skilled trades permits
    url: https://www.topeka.gov/how_do_i/permit-license/skilled_trades/index.php
    description: Permit requirements for electrical, plumbing, and mechanical work inside Topeka city limits, including homeowner permit rules under TMC 14.10.020.
photos:
  - file: ./photo-1.jpg
    alt: "Facade of Topeka Postal Service building"
    author: "User:Mdupontmobile"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Facade_of_Topeka_Postal_Service_building.jpeg"
---

Kansas does not license general contractors, electricians, plumbers, or HVAC contractors at the state level, so local licensing in Shawnee County depends on whether a project is inside city limits or in the unincorporated county. Unincorporated Shawnee County does not issue local contractor licenses; instead, the Shawnee County Land Use & Development Department administers building, demolition, fence, and sign permits and enforces the county building code through a notarized Affidavit of Code Compliance. Inside the City of Topeka, Development Services strictly licenses commercial, residential, specialty, electrical, plumbing, and mechanical contractors (plus individual masters, journeymen, and registered apprentices) under Topeka Municipal Code Chapter 5.63. Statewide Kansas credentials still apply countywide, including Attorney General registration for roofing contractors (which Topeka also requires before issuing a city roofing license) and state licensing for elevator, propane, fire alarm/sprinkler, asbestos, lead, radon, and water well work. Smaller Shawnee County cities such as Auburn, Rossville, and Silver Lake handle their own building or zoning permits through City Hall, and Rossville requires contractors to keep a surety bond or liability insurance certificate on file.

To verify City of Topeka licensed contractors, Development Services publishes downloadable PDF rosters by trade category (general, electrical, mechanical, plumbing, excavation, and specialty) from its Contractor Information page, though the posted files were last stamped August 2024 as the city transitioned to its new Tyler EnerGov Self-Service portal in September 2026; EnerGov currently requires a login to search records, so contact Development Services at 785-368-3905 to confirm current status. For building permits, the City of Topeka exposes a live, unauthenticated ArcGIS MapServer API (`CityworksViews/BuildingPermits/MapServer`) covering active commercial and residential building permits (without contractor names), while unincorporated Shawnee County processes permit applications through its GovBuilt portal and publishes a Monthly Building Permit Reports page subject to Kansas Open Records Act restrictions.
