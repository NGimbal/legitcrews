---
place: Johnson County
kind: county
county: Johnson
wikipedia: https://en.wikipedia.org/wiki/Johnson_County,_Kansas
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Johnson%20County%2C%20Kansas
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: ks
rules:
  - trades: [general, light-commercial, construction-trades]
    url: "https://www.jocogov.org/department/contractor-licensing/new-license-license-types"
    note: "The Johnson County Contractor Licensing Program issues annual licenses for general and building contractors—Class A (unlimited structures), Class B (up to three stories), and Class C (single-family and duplex residential)—as well as Class DS (swimming pools, spas, and hot tubs) and Class DW (wood framing and rough carpentry). Each license requires a designated Qualifying Individual, proof of examination or education, general liability insurance, and workers' compensation coverage or a notarized waiver."
  - trades: [electrical, plumbing, hvac, fire-protection, roofing]
    url: "https://www.jocogov.org/department/contractor-licensing/new-license-license-types"
    note: "Separate specialty licenses are required for electrical (Class DE), plumbing (Class DP), HVAC/mechanical and refrigeration (Class DM), fire suppression (Class DF), fire alarm (Class DFA), and roofing (Class DR). Class A, B, and C general contractor licenses do not authorize HVAC, plumbing, electrical, or fire protection work."
  - trades: [contractor, general, electrical, plumbing, hvac, roofing]
    url: "https://www.jocogov.org/department/building-codes/building-permits"
    note: "Unincorporated Johnson County and participating municipalities—including Overland Park, Olathe, Lenexa, Shawnee, Leawood, Prairie Village, and Gardner—require an active Johnson County contractor license to pull building and trade permits. Homeowners acting as their own contractor on a residence they occupy are exempt, though hired subcontractors must be licensed. Individual cities may also require a local business license, and Kansas state roofing registration and specialty state licenses still apply."
todo:
  - Confirm terms of use before enabling the JCCLP bulk text download and the Overland Park and Olathe ArcGIS permit APIs
  - Check whether Shawnee, Leawood, Gardner, or Prairie Village publish open-data building permit APIs or bulk exports
offices:
  - name: Johnson County Contractor Licensing
    topic: licenses
    url: "https://www.jocogov.org/department/contractor-licensing"
  - name: Johnson County Building Codes (Unincorporated)
    topic: permits
    url: "https://www.jocogov.org/department/building-codes/building-permits"
  - name: Overland Park
    topic: permits
    url: "https://www.opkansas.gov/195/Permits-Licenses-and-Inspections"
  - name: Olathe
    topic: permits
    url: "https://www.olatheks.gov/services/building-codes-permits"
  - name: Lenexa
    topic: permits
    url: "https://www.lenexa.com/Business-Development/Design-Construction/Residential-Construction"
  - name: Shawnee
    topic: permits
    url: "https://www.cityofshawnee.org/212/Building-Permits-Inspections"
  - name: Leawood
    topic: permits
    url: "https://www.leawood.org/160/Code-Services-Building-Permits"
  - name: Prairie Village
    topic: permits
    url: "https://www.prairievillageks.gov/403/Permits-Inspections"
  - name: Gardner
    topic: permits
    url: "https://gardnerkansas.gov/services/building_inspections/index.php"
resources:
  - name: Johnson County Contractor Search
    url: https://cls.jocogov.org/searchcontractor
    description: Search active and inactive county-licensed contractors by company name, company number, person name, or license class.
  - name: Overland Park ePLACE Permit Portal
    url: https://energov.opkansas.org/energov_prod/selfservice#/home
    description: Apply for, pay for, and track Overland Park building and trade permits online.
  - name: Overland Park Building Permit Dashboard
    url: https://overlandpark.maps.arcgis.com/apps/dashboards/91af26fc6fd84b8b8640fa77899c6bd8
    description: Interactive map and summary of Overland Park building permits for the past two full years plus the current year.
  - name: Johnson County AIMS Online Mapping
    url: https://aims.jocogov.org/OnlineMapping
    description: Interactive parcel, zoning, aerial imagery, and jurisdiction lookup across Johnson County.
  - name: Contractor Licensing Open Records Request
    url: https://www.jocogov.org/department/contractor-licensing/contractor-licensing-open-records-request
    description: Submit a Kansas Open Records Act request to Johnson County Contractor Licensing.
photos:
  - file: ./photo-1.jpg
    alt: "Johnson County Courthouse in Olathe, Kansas"
    author: "Ichabod"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Johnson_county_kansas_courthouse_2009.jpg"
---

Johnson County runs a centralized Contractor Licensing Program through its Department of Planning, Housing and Community Development that covers unincorporated Johnson County and participating municipalities across the county, including Overland Park, Olathe, Lenexa, Shawnee, Leawood, Prairie Village, and Gardner. Contractors need an annual county license in the appropriate class—Class A, B, or C for general building construction, or specialty Class DE (electrical), DP (plumbing), DM (HVAC/mechanical), DF (fire suppression), DFA (fire alarm), DR (roofing), DS (pools and spas), or DW (wood framing)—before pulling permits, and some cities also require a municipal business license. Because Kansas does not license general, electrical, plumbing, or HVAC contractors at the state level, the county program is the primary credential here, alongside statewide Kansas Attorney General roofing registration and state-level licenses for elevators, fire alarm/sprinkler firms, propane, asbestos, lead, radon, and manufactured home installers.

You can verify a contractor's status and license classes through the Johnson County Contractor Licensing search portal or download the county's full semicolon-delimited rosters directly from the Contractor Licensing website. Building permits are issued separately by each municipality—or by Johnson County Building Codes via MGOconnect for unincorporated areas—and the county's two largest cities, Overland Park and Olathe, also publish open-data ArcGIS REST APIs for their building permits, while Lenexa provides online permit access through Accela Citizen Access.
