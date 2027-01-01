---
place: Chester County
kind: county
county: Chester
wikipedia: https://en.wikipedia.org/wiki/Chester_County,_Pennsylvania
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Chester%20County%2C%20Pennsylvania
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: pa
rules:
  - trades: [construction-trades, plumbing, hvac, contractor]
    url: "https://www.chesco.org/983/Licensed-Contractors"
    note: "Under Chester County Health Department Rules and Regulations Chapter 500, the county licenses well drillers, geothermal well installation contractors, pump installers (proficiency examination required) and liquid waste pumpers/haulers countywide, and issues on-lot sewage disposal and water/geothermal well permits across all municipalities."
  - trades: [general, electrical, plumbing, hvac, roofing, contractor]
    url: "https://ecode360.com/9633161"
    note: "City of Coatesville Code Chapter 84 requires construction, general, electrical, plumbing and mechanical contractors to hold an annual municipal contractor license and an Insurance Registration Certificate ($500,000 general liability, $300,000/$500,000 auto and workers' compensation coverage), subject to state HICPA exemptions for residential home improvement contractors."
  - trades: [general, electrical, plumbing, hvac, fire-protection, roofing, contractor]
    url: "https://ecode360.com/6451848"
    note: "Borough of Downingtown Code Chapter 121 establishes local contractor licensing for general, mechanical, plumbing, electrical, fire prevention, roofing and specialty contractors working in the borough, subject to Pennsylvania's HICPA preemption of local residential home improvement contractor registrations."
  - trades: [plumbing, general, contractor]
    url: "https://ecode360.com/7112576"
    note: "Tredyffrin Township Code Chapter 96 requires local contractor registration through the township's online Clariti portal, including proof of master or journeyman plumber credentials prior to issuing plumbing permits."
  - trades: [general, light-commercial, contractor]
    url: "https://www.eastwhiteland.org/doing_business/contractors_registration.php"
    note: "East Whiteland Township requires a $75 local contractor registration for all contractors working on commercial projects, while residential home improvement contractors must supply their state PA HIC registration number and a Certificate of Insurance listing the township as certificate holder."
offices:
  - name: Chester County Health Department (Well, Geothermal, Pump & Liquid Waste)
    topic: licenses
    url: "https://www.chesco.org/983/Licensed-Contractors"
  - name: Chester County Health Department (Sewage & Water)
    topic: permits
    url: "https://www.chesco.org/365/Sewage-Water"
  - name: Coatesville
    topic: licenses
    url: "https://ecode360.com/9633161"
  - name: Coatesville
    topic: permits
    url: "https://www.coatesville.org/permits-and-licensing/"
  - name: Downingtown
    topic: licenses
    url: "https://ecode360.com/6451848"
  - name: Downingtown
    topic: permits
    url: "https://www.downingtown.org/158/Code-Enforcement-Planning-Zoning-Buildin"
  - name: West Chester
    topic: permits
    url: "https://west-chester.com/131/Building-Housing-Code-Enforcement"
  - name: Tredyffrin Township
    topic: permits
    url: "https://www.tredyffrin.gov/Residents/Building-Construction-Permits"
  - name: East Whiteland Township
    topic: licenses
    url: "https://www.eastwhiteland.org/doing_business/contractors_registration.php"
  - name: East Whiteland Township
    topic: permits
    url: "https://www.eastwhiteland.org/government/departments/codes/index.php"
  - name: West Whiteland Township
    topic: permits
    url: "https://www.westwhiteland.org/152/Construction-Permit-Applications"
  - name: Phoenixville
    topic: permits
    url: "https://phoenixville.org/183/Permits-Applications"
todo:
  - Review Chester County website legal disclaimer (chesco.org/3218/32536/Policy) before enabling automated scraping of CCHD licensed contractor PDFs and Chesco Self Service (EnerGov) sewage/well permits
  - Test Chesco Self Service EnerGov API/search endpoints in a browser to document exact JSON/export fields and confirm whether contractor license numbers appear on sewage and well permit records
  - Check whether East Whiteland Township's TRAISR portal supports anonymous permit lookup or requires account login
  - Monitor West Chester SmartGov, Coatesville SmartGov and Tredyffrin Clariti portals for any future public non-login permit or contractor lookup views
resources:
  - name: Chesco Self Service (EnerGov) Public Search
    url: https://energovprod.chesco.org/energov_prod/SelfService#/search
    description: Search Chester County Health Department sewage and well permits (2000 to present), inspections and plans without an account.
  - name: Chester County Health Department Chapter 500 Regulations
    url: https://www.chesco.org/DocumentCenter/View/429/501
    description: Official Chester County rules governing water well construction, geothermal boreholes, pump installers and liquid waste systems.
  - name: ChescoViews GIS Parcel Viewer
    url: https://www.chesco.org/2198/ChescoViews
    description: Interactive Chester County parcel map for looking up property UPI numbers, addresses, municipal boundaries and zoning before searching or applying for permits.
  - name: Chester County GIS Hub
    url: https://chester-county-s-gis-hub-chesco.hub.arcgis.com
    description: County open data and ArcGIS map gallery for parcels, municipal boundaries, zoning and land development layers.
  - name: West Chester Borough Address Lookup
    url: https://west-chestergis.maps.arcgis.com/apps/instant/lookup/index.html?appid=2624a1e64b694979bedbccf1674d18e3
    description: Confirm whether a West Chester mailing address lies inside West Chester Borough or a surrounding township before applying for permits.
photos:
  - file: ./photo-1.jpg
    alt: "Conservatory, Longwood Gardens, Kennett Square, Pennsylvania"
    author: "P. Hughes"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Longwood_Gardens_-_Conservatory.jpg"
  - file: ./photo-2.jpg
    alt: "Conservatory, Longwood Gardens, Pennsylvania"
    author: "P. Hughes"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Longwood_Gardens_-_Conservatory_2.jpg"
  - file: ./photo-3.jpg
    alt: "Conservatory, Longwood Gardens, Pennsylvania"
    author: "P. Hughes"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Longwood_Gardens_-_Conservatory_4.jpg"
---

Pennsylvania registers residential home improvement contractors statewide through the Office of Attorney General under HICPA and bars municipalities from adding separate residential home improvement registrations, while leaving general building permits and local trade licensing to local governments. Chester County does not issue general building permits or general, electrical or plumbing contractor licenses countywide, but the Chester County Health Department licenses well drillers, geothermal well contractors, pump installers and liquid waste pumpers countywide under Chapter 500 and issues all county on-lot sewage and well permits. Across Chester County's 73 municipalities, local rules vary: Coatesville, Downingtown, Tredyffrin, East Whiteland and Phoenixville maintain local contractor licensing or commercial/insurance registration rules, West Chester requires Master ICC exam credentials for electrical, plumbing and HVAC trades, and West Whiteland requires only certificates of insurance.

For county-licensed contractors, the Chester County Health Department publishes four regularly updated PDF rosters covering well drillers, geothermal contractors, pump installers and liquid waste pumpers, and its Chesco Self Service (Tyler EnerGov) portal provides public, no-login search and PDF downloads for countywide sewage and well permits dating back to 2000. Municipal building permits are handled separately by each city, borough or township; major online portals include SmartGov for West Chester Borough and the City of Coatesville, Clariti Launch for Tredyffrin Township, and TRAISR for East Whiteland Township, though these municipal portals are currently login-gated for application tracking and do not expose open public permit search or bulk open-data feeds.
