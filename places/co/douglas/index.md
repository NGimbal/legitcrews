---
place: Douglas County
kind: county
county: Douglas
wikipedia: https://en.wikipedia.org/wiki/Douglas_County,_Colorado
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Douglas%20County%2C%20Colorado
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: co
rules:
  - trades: [general, roofing, hvac, electrical, plumbing, gas, construction-trades]
    url: "https://www.douglasco.gov/building-division/contractor-registration/"
    note: "Under Douglas County Resolution R-026-021 (Sections 116 and R116), general contractors (Classes A–D), mechanical contractors (Classes MA–MB), and roofing contractors (Class R) must register with the Douglas County Building Division before pulling permits in unincorporated areas such as Highlands Ranch, Roxborough, Sedalia, and Franktown. The county has no testing requirements and currently waives registration fees, but requires business liability insurance and workers' compensation coverage (or a signed exemption). Electrical and plumbing contractors must hold active Colorado DORA state licenses and register with the county at no fee."
  - trades: [general, roofing, hvac, electrical, plumbing, gas, construction-trades]
    url: "https://www.crgov.com/1894/Contractor-Registration"
    note: "Under Town of Castle Rock Municipal Code Title 15.03.010, contractors performing construction, alteration, repair, or demolition work in Castle Rock must register with the Town, carry liability and workers' compensation insurance, and provide proof of an ICC-comparable contractor license from a testing jurisdiction (or a Colorado DORA license for electrical and plumbing)."
  - trades: [general, roofing, hvac, electrical, plumbing, gas, low-voltage, construction-trades]
    url: "https://www.parkerco.gov/1934/Contractor-Registration"
    note: "The Town of Parker requires local contractor licenses with proof of competency (ICC exam, recognized jurisdiction license, state DORA license for electrical and plumbing, or approved experience) for Class A/B/C general, mechanical, roofing, plumbing, electrical, low-voltage, and sign contractors. Homeowners working on their own primary residence are exempt from licensing but still need permits."
  - trades: [general, roofing, hvac, electrical, plumbing, gas, fire-protection, landscaping, construction-trades]
    url: "https://www.castlepinesco.gov/city-services/city-departments/community-development/building-division/contractor-licensing/"
    note: "The City of Castle Pines requires a local contractor license before work begins, covering Class A/B/C general contractors, D-1 roofing, D-2 single trades (including carpentry, siding, windows, fencing, fire protection, landscaping, and pools), E electrical (state license, no fee), F plumbing (state license), G mechanical/HVAC, and H–L paving, concrete, demolition, excavating, and utility contractors. Homeowners doing their own work are exempt."
  - trades: [contractor, general, construction-trades]
    url: "https://cityoflonetree.com/community-development/building/"
    note: "The City of Lone Tree Building Division does not issue or require local trade contractor licenses. However, the Finance Department requires every party listed on a building permit to hold a valid Lone Tree business license before permit issuance, in addition to Colorado DORA state licenses for electrical and plumbing work."
todo:
  - Review Douglas County privacy policy and DougCo Hub terms of use before enabling the All_Permits_View FeatureServer and POSSE scrapers
  - Review Town of Castle Rock eTRAKiT terms before enabling the public contractor lookup scraper
  - Evaluate whether a free public account can be used to access login-gated eTRAKiT permit and contractor searches in Castle Rock and Parker
  - Check whether City of Castle Pines or Town of Larkspur publish a public contractor roster or open-data permit feed outside CommunityCore
offices:
  - name: Douglas County
    topic: licenses
    url: "https://www.douglasco.gov/building-division/contractor-registration/"
  - name: Douglas County
    topic: permits
    url: "https://www.douglasco.gov/building-division/permits/"
  - name: Castle Rock
    topic: licenses
    url: "https://www.crgov.com/1894/Contractor-Registration"
  - name: Castle Rock
    topic: permits
    url: "https://www.crgov.com/1887/Building"
  - name: Parker
    topic: licenses
    url: "https://www.parkerco.gov/1934/Contractor-Registration"
  - name: Parker
    topic: permits
    url: "https://www.parkerco.gov/448/Building-Permits"
  - name: Castle Pines
    topic: licenses
    url: "https://www.castlepinesco.gov/city-services/city-departments/community-development/building-division/contractor-licensing/"
  - name: Castle Pines
    topic: permits
    url: "https://www.castlepinesco.gov/city-services/city-departments/community-development/building-division/"
  - name: Lone Tree
    topic: permits
    url: "https://cityoflonetree.com/community-development/building/"
  - name: Larkspur
    topic: permits
    url: "https://www.townoflarkspur.org/building-department/page/apply-building-permit-contractors"
resources:
  - name: Douglas County Address Jurisdiction Search
    url: https://apps.douglas.co.us/building/services/Default.aspx?PossePresentation=JurisdictionSearch&PosseObjectDef=jv_Bo_JurisdictionSearch
    description: Look up any Douglas County street address to confirm whether it falls in unincorporated Douglas County or a municipality.
  - name: Douglas County Building Division Online Services
    url: https://apps.douglas.co.us/building/services/
    description: POSSE portal for unincorporated Douglas County to search contractors and permits, schedule inspections, and apply for select trade permits.
  - name: DougCo Hub Open Data Portal
    url: https://dcdata-dougco.opendata.arcgis.com/
    description: Douglas County GIS and open data hub hosting the nightly unincorporated building permits table, parcels, and zoning layers.
  - name: City of Lone Tree Address Lookup
    url: https://cityoflonetree.maps.arcgis.com/apps/instant/lookup/index.html?appid=76d8439974034055b92a29d69fc08d49
    description: Verify whether a property lies within City of Lone Tree municipal boundaries before applying for permits.
  - name: City of Lone Tree Daily Building Inspection Times
    url: https://www.arcgis.com/apps/dashboards/1b31af2c8c9047f0a0d02a4ab281ab70
    description: Live ArcGIS dashboard showing daily building inspection schedules in Lone Tree.
  - name: Town of Castle Rock Building Reports
    url: https://www.crgov.com/1896/Building-Reports
    description: Downloadable Excel spreadsheets of Castle Rock building permits issued and certificates of occupancy (latest posted snapshot is August 2024).
photos:
  - file: ./photo-1.jpg
    alt: "I took photo with Canon camera in Castle Rock, CO."
    author: "Billy Hathorn"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:One_of_two_Douglas_county_buildings,_Castle_Rock,_CO_IMG_5192.JPG"
  - file: ./photo-2.jpg
    alt: "I took photo with Canon camera in Castle Rock, CO."
    author: "Billy Hathorn"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Douglas_Co.,_CO,_Events_Center_and_Fairgrounds_IMG_5187.JPG"
  - file: ./photo-3.jpg
    alt: "I took photo with Canon camera in Castle Rock, CO."
    author: "Billy Hathorn"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Second_Douglas_County,_CO,_county_building_IMG_5196.JPG"
---

Colorado licenses electricians and plumbers at the state level through DORA, while leaving general, roofing, mechanical, and specialty contractor licensing to local jurisdictions. In unincorporated Douglas County (which includes Highlands Ranch, Roxborough, Sedalia, and Franktown), the Building Division requires general, mechanical, and roofing contractors to register and provide proof of insurance, though registration fees are currently waived and no county exam is required; state-licensed electricians and plumbers must also register their DORA credentials with the county. Incorporated municipalities set their own rules: Castle Rock, Parker, and Castle Pines all require local contractor licenses or registrations with proof of competency or insurance, whereas Lone Tree does not issue local trade contractor licenses and instead requires a city business license from its Finance Department before issuing permits.

For unincorporated Douglas County, anyone can look up registered contractors and search building permits without logging in through the county's POSSE Building Division Online Services portal, and the county also publishes a nightly open-data ArcGIS FeatureServer of all unincorporated building permits on DougCo Hub (without contractor names). Municipal lookup access varies: Castle Rock's eTRAKiT portal offers an open public contractor search while gating permit search behind a free account login; Lone Tree's Accela Citizen Access portal allows anonymous building permit searches; Parker's eTRAKiT portal requires a free account login to search both contractors and permits; and Castle Pines and Larkspur handle permitting through CommunityCore accounts without anonymous public search portals.
