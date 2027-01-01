---
place: McLean County
kind: county
county: McLean
wikipedia: https://en.wikipedia.org/wiki/McLean_County,_Illinois
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=McLean%20County%2C%20Illinois
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: il
rules:
  - trades: [general, electrical, hvac, plumbing, roofing, construction-trades]
    url: "https://www.bloomingtonil.gov/business/contractor-registration"
    note: "All contractors pulling permits in the City of Bloomington must register annually with Development Services (City Code Ch. 10 § 10-401 Sec. 109.18) and carry liability insurance ($100,000 property damage / $300,000 personal injury). Electrical and HVAC contractors must provide an ICC Contractor Test Certificate or municipal license; HVAC ($2,000) and sign ($5,000) contractors require surety permit bonds; roofing and plumbing contractors must provide Illinois state licenses. Single-family owner-occupants who have lived or plan to live in the home for at least one year are exempt."
  - trades: [general, electrical, hvac, plumbing, roofing, fire-protection, low-voltage, construction-trades]
    url: "https://www.normalil.gov/648/Registration-and-Homeowner-Permits"
    note: "The Town of Normal requires annual contractor registration ($50 fee for general, excavation/demolition, roofing, fire alarm, fire suppression, low-voltage and electrical contractors, plus HVAC, plumbing and sign registrations) through the Inspections Department before pulling permits. Roofing and plumbing contractors must provide active Illinois state licenses."
  - trades: [construction-trades, registered-installer]
    url: "https://www.mcleancountyil.gov/1714/Septic-Systems"
    note: "Unincorporated McLean County is a non-building-code jurisdiction with no countywide general, electrical or HVAC contractor license (commercial construction requires third-party qualified-inspector certification under Illinois Public Act 103-0510). However, the McLean County Health Department licenses private sewage disposal (septic) installers and pumpers (County Code § 310-18) and registers geothermal exchange system contractors (§ 310-41)."
offices:
  - name: McLean County
    topic: permits
    url: "https://www.mcleancountyil.gov/78/Building-Zoning"
  - name: McLean County Health Department
    topic: licenses
    url: "https://www.mcleancountyil.gov/1733/Septic-Systems-Contractor-Information"
  - name: Bloomington
    topic: licenses
    url: "https://www.bloomingtonil.gov/business/contractor-registration"
  - name: Bloomington
    topic: permits
    url: "https://www.bloomingtonil.gov/departments/development-services/building-safety/plan-reviews-and-building-permits"
  - name: Normal
    topic: licenses
    url: "https://www.normalil.gov/648/Registration-and-Homeowner-Permits"
  - name: Normal
    topic: permits
    url: "https://www.normalil.gov/149/Inspections"
todo:
  - "Review publisher terms of use on gispub.normal.org and gis.mcleancountyil.gov before enabling automated ArcGIS REST scrapers for Normal contractors, Normal permits and McLean County permit points."
  - "Check whether the City of Bloomington publishes a downloadable registered-contractor roster or exposes monthly building permit PDF links without accordion interaction on bloomingtonil.gov."
  - "Verify whether McLean County Building & Zoning publishes unincorporated permit records newer than the 2019 iWorQ export in BnZ/PermitPoints."
resources:
  - name: Town of Normal Permits & Licensing Open Data Hub
    url: https://town-of-normal-open-data-tongis.hub.arcgis.com/pages/permits-licensing
    description: Interactive ArcGIS Hub with downloadable datasets and dashboards for Town of Normal building permits, licensed contractors and business licenses.
  - name: Town of Normal Building Permits Dashboard
    url: https://www.arcgis.com/apps/dashboards/41a6290562fc457cb07590666db4bee9
    description: Map-based dashboard of building and mechanical permits issued by the Town of Normal.
  - name: Town of Normal eTRAKiT Contractor Portal
    url: https://nrml-trk.aspgov.com/eTRAKiT/
    description: Online permitting and contractor portal for registered Town of Normal contractors (AEC account login required for permit and license search).
  - name: McLean County Building Permit Requirements
    url: https://www.mcleancountyil.gov/687/Building-Permits
    description: Zoning-district checklist and documentation requirements for construction permits in unincorporated McLean County.
  - name: McLean County Parcel Information Look-Up
    url: https://www.mcleancountyil.gov/112/Parcel-Information-Look-Up
    description: County parcel, assessment and property lookup tool for verifying jurisdiction and parcel numbers (PINs).
photos:
  - file: ./photo-1.jpg
    alt: "BUILT 1905; NOW THE HISTORICAL MUSEUM"
    author: "JERRYE & ROY KLOTZ MD"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:FORMER_MCLEAN_COUNTY_COURTHOUSE.jpg"
  - file: ./photo-2.jpg
    alt: "Front of the McLean County Courthouse , located at 210 Main Street ( Kentucky Route 81 ) in Calhoun , Kentucky "
    author: "Nyttend"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:McLean_County_Courthouse,_Calhoun.jpg"
  - file: ./photo-3.jpg
    alt: "McLean County Courthouse13"
    author: "See above"
    license: "CC BY 2.5"
    license_url: "https://creativecommons.org/licenses/by/2.5"
    source_url: "https://commons.wikimedia.org/wiki/File:McLean_County_Courthouse13.JPG"
---

Illinois licenses roofing, plumbing, private alarm, fire sprinkler, elevator, water well and mold remediation contractors at the state level, leaving general, electrical, HVAC and other trade registrations to local governments. In McLean County, rules depend on whether the property is inside the City of Bloomington, the Town of Normal or unincorporated county territory. Both Bloomington and Normal require contractors across general, electrical, HVAC, plumbing, roofing and sign trades to register annually before pulling building permits, with trade exams or bonds required for electrical, HVAC and sign work in Bloomington. Unincorporated McLean County does not license general, electrical or HVAC contractors, though the McLean County Health Department licenses private sewage disposal (septic) installers and registers geothermal exchange system contractors countywide.

The Town of Normal offers the most open public records in the county through its ArcGIS Open Data Hub, which publishes machine-readable REST endpoints for both Town-registered contractors and building permits issued since January 2022 (including contractor names, valuations and addresses), while Normal's eTRAKiT portal requires a contractor AEC login. The City of Bloomington does not publish a public online contractor directory, but its Building Safety Division posts monthly Permits Issued PDF reports (archived back to 2020) that list permit numbers, addresses, valuations and contractor names. For unincorporated areas, McLean County Health Department publishes updated PDF rosters of licensed septic installers and registered geothermal contractors, and McLean County GIS exposes a historical ArcGIS layer of county building permit points exported from iWorQ.
