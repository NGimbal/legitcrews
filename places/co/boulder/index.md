---
place: Boulder County
kind: county
county: Boulder
wikipedia: https://en.wikipedia.org/wiki/Boulder_County,_Colorado
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Boulder%20County%2C%20Colorado
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: co
rules:
  - trades: [general, hvac, roofing, construction-trades]
    url: "https://bouldercounty.gov/property-and-land/land-use/building/contractor-licensing/"
    note: "Unincorporated Boulder County requires a 3-year county contractor license (ICC exam or reciprocity from an ICC-participating Colorado jurisdiction) for Class A/B/C general contractors, commercial and residential mechanical contractors, roofing contractors, and Class M specialty trades (including solar PV, masonry, grading, signs, windows, siding, and deconstruction). State-licensed electricians and plumbers are exempt from separate county contractor licensing, and property owners performing work on their own property are exempt."
  - trades: [general, electrical, plumbing, hvac, roofing, fire-protection, landscaping, construction-trades]
    url: "https://bouldercolorado.gov/services/contractor-licensing"
    note: "The City of Boulder requires a city contractor license for any person or firm performing work requiring a building or right-of-way permit inside city limits. Boulder does not accept reciprocal licenses from other jurisdictions; applicants must submit ICC certifications, State of Colorado Electrical or Plumbing licenses, or ISA Arborist certification as applicable. Homeowners pulling permits for their own residence must obtain a Homeowner Contractor License (limited to one structure per calendar year)."
  - trades: [general, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://longmontcolorado.gov/building-inspection/contractors-information-and-resources/"
    note: "Under Longmont Municipal Code 16.48.030, all contractors working inside the City of Longmont must hold an active Longmont contractor license. Longmont does not offer reciprocity; ICC exams are required for Class A, B, and C general contractors and mechanical contractors, state master and contractor licenses are required for electricians and plumbers, and specialty trades are licensed without an exam."
  - trades: [general, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://www.louisvilleco.gov/departments/building-safety/get-a-contractor-license/"
    note: "Under Ordinance 2025-1895 and the City of Louisville's Contractor Licensing Policy (revised May 2026), contractors must hold an active Louisville contractor license before being listed on a building permit. Class A, B, and C general contractors and mechanical contractors require ICC exam results, electrical and plumbing contractors must provide state master and contractor licenses, and Class D specialty contractors are licensed without an exam."
  - trades: [general, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://www.lafayetteco.gov/363/Contractor-License-Information"
    note: "All compensated contractors performing construction work within the City of Lafayette must hold an annual Lafayette contractor license, managed through the city's GovBuilt online services portal."
  - trades: [general, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://www.superiorcolorado.gov/Government/Departments/Planning-Building/Permit-Guidance/Contractor-Licensing"
    note: "The Town of Superior began requiring local contractor licensing on October 13, 2025 for new permits, administered through SAFEbuilt and CommunityCore across general (Class A, B, C), mechanical, electrical, plumbing, and specialty trade categories."
offices:
  - name: Boulder County
    topic: licenses
    url: "https://bouldercounty.gov/property-and-land/land-use/building/contractor-licensing/"
  - name: Boulder County
    topic: permits
    url: "https://bouldercounty.gov/property-and-land/land-use/building/building-permits/"
  - name: Boulder
    topic: licenses
    url: "https://bouldercolorado.gov/contractor-license-guide"
  - name: Boulder
    topic: permits
    url: "https://bouldercolorado.gov/services/building-permits-and-inspections"
  - name: Longmont
    topic: licenses
    url: "https://longmontcolorado.gov/building-inspection/contractors-information-and-resources/"
  - name: Longmont
    topic: permits
    url: "https://longmontcolorado.gov/building-inspection/"
  - name: Lafayette
    topic: licenses
    url: "https://www.lafayetteco.gov/363/Contractor-License-Information"
  - name: Lafayette
    topic: permits
    url: "https://www.lafayetteco.gov/362/Apply-for-Building-Permits"
  - name: Louisville
    topic: licenses
    url: "https://www.louisvilleco.gov/departments/building-safety/get-a-contractor-license/"
  - name: Louisville
    topic: permits
    url: "https://www.louisvilleco.gov/departments/building-safety/get-a-building-permit/"
  - name: Superior
    topic: licenses
    url: "https://www.superiorcolorado.gov/Government/Departments/Planning-Building/Permit-Guidance/Contractor-Licensing"
  - name: Superior
    topic: permits
    url: "https://www.superiorcolorado.gov/Government/Departments/Planning-Building/Permit-Guidance"
todo:
  - Review terms of use and rate limits for Boulder County Accela, Longmont Accela, City of Boulder ArcGIS FeatureServers, and Lafayette GovBuilt before enabling automated scrapers
  - Inspect Lafayette GovBuilt's unregistered public search sub-routes in a browser to document exact query URLs and field names for permits and registered licensees
  - Check whether the Town of Superior (CommunityCore) or City of Louisville (EnerGov CSS, which enforces a Tyler browser security check) publish standalone public licensed-contractor rosters
  - Confirm whether smaller Boulder County towns (Lyons, Nederland, Ward, Erie's Boulder County portion) publish separate contractor lookup portals or rely on county/regional building services
resources:
  - name: Boulder County Property Search
    url: https://maps.boco.solutions/propertysearch/
    description: Assessor parcel and property lookup to check whether an address is in unincorporated Boulder County or inside a municipality.
  - name: Boulder County Open Data 2.0
    url: https://opendata-bouldercounty.hub.arcgis.com/
    description: County ArcGIS Hub catalog for parcels, building footprints, zoning, and land-use GIS datasets.
  - name: Boulder County Building Permit Fees
    url: https://bouldercounty.gov/property-and-land/land-use/building/building-permit-fees/
    description: Building permit fee schedule and estimator calculator for unincorporated Boulder County.
  - name: City of Boulder Open Data Hub
    url: https://open-data.bouldercolorado.gov/
    description: Public CC0 open-data portal hosting City of Boulder Construction Permits, Licensed Contractors, and Building Use datasets.
  - name: City of Boulder Today's Inspections
    url: https://energovcss.bouldercolorado.gov/EnerGov_Prod/SelfService/BoulderCO_Prod#/inspection/todaysinspections
    description: Daily building inspection schedule on the City of Boulder EnerGov Customer Self-Service portal.
  - name: City of Longmont Open Data Sets
    url: https://longmontcolorado.gov/government/explore-longmonts-data-resources/longmont-data-sets/
    description: Interactive GIS mapping and public datasets published by the City of Longmont.
photos:
  - file: ./photo-1.jpg
    alt: "ISS067-E-170854 vicinity of Longmont, Boulder, and North Washington in Colorado"
    author: "NASA"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:ISS067-E-170854_vicinity_of_Longmont,_Boulder,_and_North_Washington_in_Colorado.jpg"
  - file: ./photo-2.jpg
    alt: "View of Boulder from Bear Peak. University of Colorado far left."
    author: "Gtj82 at English Wikipedia"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:BoulderBearPeak.jpg"
  - file: ./photo-3.jpg
    alt: "Boulder County, Colorado, from the California Zephyr"
    author: "Missvain"
    license: "CC BY 4.0"
    license_url: "https://creativecommons.org/licenses/by/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Boulder_County,_Colorado,_from_the_California_Zephyr_-_June_2022_-_Sarah_Stierch.jpg"
---

Colorado licenses electricians and plumbers at the state level through DORA, while leaving general, mechanical, roofing, and specialty contractor licensing to local governments. In unincorporated Boulder County (plus the Town of Jamestown, where the county handles plan review and inspections), Community Planning & Permitting issues 3-year county contractor licenses for Class A, B, and C general contractors, commercial and residential mechanical contractors, roofers, and Class M specialty trades, while exempting state-licensed electricians and plumbers from separate county licensing. Each incorporated city and town—including Boulder, Longmont, Lafayette, Louisville, and Superior (which began contractor licensing in October 2025)—operates its own building department and requires local contractor licensing or registration before pulling permits, including local registration of state-licensed electrical and plumbing contractors.

Unincorporated Boulder County publishes both an anonymous Accela Citizen Access search portal for building permits and contractor licenses and seven live Accela PDF rosters of currently licensed contractors by trade class. The City of Boulder exposes keyless public ArcGIS FeatureServer APIs for both its Licensed Contractors roster and Construction Permits (including contractor company name and trade), alongside its EnerGov Customer Self-Service portal. Longmont provides public Accela Citizen Access portals for both contractor licenses and building permits, Louisville publishes downloadable monthly Excel spreadsheets of issued and finalized building permits, and Lafayette offers unregistered public permit and licensee search through its GovBuilt portal.
