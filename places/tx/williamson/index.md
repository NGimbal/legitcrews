---
place: Williamson County
kind: county
county: Williamson
wikipedia: https://en.wikipedia.org/wiki/Williamson_County,_Texas
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Williamson%20County%2C%20Texas
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: tx
rules:
  - trades: [contractor, fire-protection, general, light-commercial]
    url: "https://www.wilcotx.gov/392/Construction-Permits"
    note: "Unincorporated Williamson County enforces the 2018 International Fire Code and Williamson County Fire Code for commercial buildings, public buildings, multi-family dwellings of four or more units, and fire alarm or sprinkler systems. The county does not issue residential building permits or local contractor licenses."
  - trades: [plumbing, registered-installer]
    url: "https://www.wilcotx.gov/644/On-Site-Sewage-Facilities-OSSF"
    note: "The Williamson County Engineer's Office administers TCEQ On-Site Sewage Facility (septic) permits countywide outside the City of Austin under 30 TAC Chapter 285."
  - trades: [electrical, general, hvac, landscaping, plumbing]
    url: "https://www.roundrocktexas.gov/city-departments/planning-and-development-services/building-inspection/"
    note: "Round Rock requires general, plumbing, mechanical, electrical, and irrigation contractors to submit a Contractor Registration Sheet and create a Permit Portal account before pulling building or standalone trade permits."
  - trades: [electrical, fire-protection, general, hvac, landscaping, plumbing, roofing]
    url: "https://georgetowntexas.gov/development_services/permits/information/contractor_registration.php"
    note: "Georgetown requires free contractor registration through MGO Connect (with driver's license and state trade license where applicable) for general, plumbing, electrical, mechanical, fire sprinkler/alarm, sign, pool, water softener, irrigator, and roofing contractors before pulling permits."
  - trades: [construction-trades, contractor, electrical, general, hvac, landscaping, plumbing, roofing]
    url: "https://www.cedarparktexas.gov/163/Building-Permits-Inspections"
    note: "Cedar Park requires all new and existing contractors to complete free contractor registration through MGO Connect before pulling building or trade permits."
  - trades: [construction-trades, contractor, electrical, general, hvac, plumbing]
    url: "https://www.leandertx.gov/325/Permits-Building-Inspection"
    note: "Leander requires all contractors and subcontractors to register in the Development Hub (EnerGov) and email a current Certificate of Insurance and state trade licenses prior to permit issuance."
  - trades: [construction-trades, contractor, electrical, general, hvac, landscaping, plumbing]
    url: "https://www.huttotx.gov/163/Building-Permit-Applications"
    note: "Hutto requires contractors to create a GovWell account and complete contractor registration before submitting building permit applications; fire-related reviews are submitted separately to Williamson County ESD #3 (HFRPermits.com)."
  - trades: [construction-trades, contractor, electrical, general, hvac, plumbing]
    url: "https://www.taylortx.gov/898/Building-Permits"
    note: "Taylor requires free online contractor registration through MGO Connect before applying for building permits or scheduling inspections."
offices:
  - name: Williamson County Fire Marshal
    topic: permits
    url: "https://www.wilcotx.gov/392/Construction-Permits"
  - name: Williamson County On-Site Sewage Facilities (OSSF)
    topic: permits
    url: "https://www.wilcotx.gov/644/On-Site-Sewage-Facilities-OSSF"
  - name: Cedar Park
    topic: permits
    url: "https://www.cedarparktexas.gov/163/Building-Permits-Inspections"
  - name: Georgetown
    topic: licenses
    url: "https://georgetowntexas.gov/development_services/permits/information/contractor_registration.php"
  - name: Georgetown
    topic: permits
    url: "https://georgetowntexas.gov/development_services/permits"
  - name: Hutto
    topic: licenses
    url: "https://app.govwell.com/hutto/32/pick"
  - name: Hutto
    topic: permits
    url: "https://www.huttotx.gov/163/Building-Permit-Applications"
  - name: Leander
    topic: permits
    url: "https://www.leandertx.gov/325/Permits-Building-Inspection"
  - name: Liberty Hill
    topic: permits
    url: "https://www.libertyhilltx.gov/486/Building-Permits-Inspections"
  - name: Round Rock
    topic: licenses
    url: "https://www.roundrocktexas.gov/wp-content/uploads/2024/09/Building-Inspections-Contractor-Registration-Sheet-1.pdf"
  - name: Round Rock
    topic: permits
    url: "https://www.roundrocktexas.gov/city-departments/planning-and-development-services/building-inspection/"
  - name: Taylor
    topic: permits
    url: "https://www.taylortx.gov/898/Building-Permits"
todo:
  - Review terms of use for Cedar Park's ArcGIS FeatureServer (DEVSERV_MPN), WilcoPermits.com, and Hutto's GovWell public dashboard before enabling automated permit scraping
  - Inspect Leander's EnerGov Citizen Self Service network endpoints to verify whether permit search JSON can be scraped without a browser session and whether contractor records are exposed
  - Monitor whether Round Rock adds an open-data permit feed or removes hCaptcha from its Guest Access permit search
  - Check whether Georgetown, Taylor, or Liberty Hill publish public permit data outside the login-gated MGO Connect portal
resources:
  - name: Williamson County Address Search Tool
    url: https://gis.wilco.org/search/addressSearch.html
    description: "Look up any Williamson County address to see whether it sits in an unincorporated area, a municipality, or an Emergency Services District (ESD) and which fire code applies."
  - name: WilcoPermits Jurisdiction Lookup
    url: https://www.wilcopermits.com/properties/jurisdictions/public
    description: "Verify whether a property falls within Williamson County Fire Marshal commercial permitting jurisdiction."
  - name: Round Rock CityView GIS Map
    url: https://cityview.roundrocktexas.gov/
    description: "Interactive GIS map for checking parcels, city limits, zoning, and development activity in Round Rock."
  - name: Georgetown Building Permit Statistics & Reports
    url: https://georgetowntexas.gov/development_services/permits/information/statistics_and_reports.php
    description: "Instructions for running exportable Permits Issue Reports and Monthly Permit Reports inside MGO Connect."
  - name: Liberty Hill City Limits Map
    url: https://libertyhill.maps.arcgis.com/apps/webappviewer/index.html?id=53b11c137696441e8085a7028287eb19
    description: "Check whether a property is inside Liberty Hill city limits or in unincorporated Williamson County."
photos:
  - file: ./photo-1.jpg
    alt: "Williamson County Courthouse in Georgetown, Texas"
    author: "Renelibrary"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Williamson_County_Courthouse_(1_of_1).jpg"
  - file: ./photo-2.jpg
    alt: "Confederate statue at Williamson County, TX, Courthouse"
    author: "No machine-readable author provided. Billy Hathorn..."
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Confederate_statue_at_Williamson_County,_TX,_Courthouse_IMG_7113.JPG"
  - file: ./photo-3.jpg
    alt: "View of Lake Travis facing North from Thurmann Cove in Pace Bend State Park. Photo taken by Reid Sullivan 1/2/06."
    author: "Redsully at English Wikipedia"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Pacebend.jpg"
---

Texas licenses electricians, HVAC contractors, plumbers, fire-protection contractors, landscape irrigators, and other specialty trades at the state level, while general contractors, home builders, remodelers, and roofers are not licensed by the state. Unincorporated Williamson County does not license or register contractors and does not issue residential building permits, though the Williamson County Fire Marshal permits commercial buildings, multi-family projects of four or more units, and fire-protection systems under the 2018 International Fire Code, and the County Engineer permits septic systems (OSSFs) outside Austin city limits. Major municipalities in the county — including Round Rock, Georgetown, Cedar Park, Leander, Hutto, Taylor, and Liberty Hill — issue local building permits and require free administrative contractor registration (along with proof of state trade licensing and insurance where applicable) before issuing permits, in line with Texas statutes that bar municipal registration fees on state-licensed electricians, plumbers, and HVAC contractors.

None of Williamson County's cities publish a standalone public roster of locally registered contractors, so verify state trade licenses directly through Texas agencies (TDLR, TSBPE, SFMO, and TCEQ) and check local permit history by jurisdiction. Three jurisdictions offer direct, login-free public permit data: Cedar Park publishes an ArcGIS FeatureServer (`DEVSERV_MPN`) with more than 28,000 permit records and a linked 90,000-row contractor/contact table, the Williamson County Fire Marshal publishes a rolling 36-month public table of unincorporated commercial and fire permits on WilcoPermits.com, and Hutto publishes a live GovWell public dashboard of issued building permits. Leander provides public permit search through its EnerGov Development Hub, Round Rock offers a guest permit search protected by hCaptcha, and Georgetown, Taylor, and Liberty Hill handle permit searches and exportable reports inside MGO Connect (which requires a free account).
