---
place: Cape Girardeau County
kind: county
county: Cape Girardeau
wikipedia: https://en.wikipedia.org/wiki/Cape_Girardeau_County,_Missouri
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Cape%20Girardeau%20County%2C%20Missouri
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: mo
rules:
  - trades: [general, electrical, plumbing, hvac, construction-trades]
    url: "https://www.cityofcapegirardeau.org/departments/development/licenses/trades-licenses/"
    note: "The City of Cape Girardeau requires annual local tradesman licenses (Code of Ordinances Sec. 15-426 to 15-430) with $300,000 minimum general liability insurance and workers' compensation coverage (or a self-employed waiver). Construction Contractors and Plumbing Fixture Installers register without an exam; Master and Journeyman Plumbers, Master Drainlayers, Master/Journeyman/Residential Electricians, Electrical Maintenance, Mechanical Installers (HVAC), and Sign Contractors must pass an ICC or Prometric exam (or reciprocate/hold a Missouri statewide electrical contractor license)."
  - trades: [general, contractor, electrical, low-voltage, plumbing, hvac, roofing, landscaping, construction-trades]
    url: "https://www.cityofjacksonmo.gov/197/Contractor-Licenses"
    note: "The City of Jackson requires all contractors and subcontractors working inside city limits to hold an annual calendar-year City of Jackson Contractor License (no exam required; proof of workers' compensation insurance or a notarized waiver is required). Categories cover General (including landscaping and tree trimming), Building, Brick, Concrete, Electrical (including low-voltage/communications), Excavating & Grading, Painting, Plastering, Plumbing/HVAC, and Roofing."
  - trades: [construction-trades]
    url: "https://www.capecountyhealth.com/on-site-sewage.php"
    note: "Unincorporated Cape Girardeau County has no countywide general building department or general contractor license, but the Cape Girardeau County Public Health Center enforces the County On-Site Sewage Ordinance countywide: new or repaired septic systems require a county permit and must be installed by a Missouri-registered installer who also holds a Cape Girardeau County On-Site Sewage Installer's License."
offices:
  - name: City of Cape Girardeau — Trades Licenses
    topic: licenses
    url: "https://www.cityofcapegirardeau.org/departments/development/licenses/trades-licenses/"
  - name: City of Cape Girardeau — Inspection Services
    topic: permits
    url: "https://www.cityofcapegirardeau.org/departments/development/inspection-services/"
  - name: Jackson — Contractor Licenses
    topic: licenses
    url: "https://www.cityofjacksonmo.gov/197/Contractor-Licenses"
  - name: Jackson — Building & Permits
    topic: permits
    url: "https://www.cityofjacksonmo.gov/189/Building"
  - name: Cape Girardeau County Public Health Center — On-Site Sewage
    topic: permits
    url: "https://www.capecountyhealth.com/on-site-sewage.php"
todo:
  - Check terms of use before enabling scrapers for Jackson's contractor license CSV, Jackson's monthly issued permit PDFs, and Cape Girardeau's MUNIS Citizen Self-Service permit portal
  - Verify whether City of Cape Girardeau Inspection Services publishes or provides a bulk roster of licensed tradesmen/contractors via public records request (its MUNIS Business License portal only looks up bills by Account ID and Bill number)
  - Test a live search query on Cape Girardeau's MUNIS PermitsInspections portal to confirm whether contractor names and license numbers appear on permit detail pages
  - Check whether Jackson's CivicGov portal (civicgov4.com/mo_jackson/portal) exposes any public search endpoints without login
resources:
  - name: Cape Girardeau County Assessor Property Search
    url: https://capegirardeau.missouriassessors.com/search.php
    description: Search Cape Girardeau County real estate parcels, ownership, and assessment records via CAMAvision.
  - name: Cape Girardeau County GIS Parcel Map
    url: https://maps.camavision.com/capegirardeaumo
    description: Interactive countywide parcel and boundary map maintained by the Cape Girardeau County Assessor.
  - name: City of Cape Girardeau GIS Open Data & Interactive Maps
    url: https://public-cocg.opendata.arcgis.com/
    description: Interactive municipal zoning, parcel, flood inundation, and street-project maps for the City of Cape Girardeau.
  - name: City of Cape Girardeau Citizen Self Service
    url: https://www.cityofcapegirardeau.org/departments/development/inspection-services/citizen-self-service/
    description: Guides and links for applying for permits, requesting inspections, and paying contractor license fees online via MUNIS.
  - name: City of Jackson Issued Permits
    url: https://www.cityofjacksonmo.gov/193/Issued-Permits
    description: Direct links to Jackson's current contractor license list, monthly issued building permit PDFs, and annual permit summaries.
  - name: Cape Girardeau County Floodplain Development Permit
    url: https://www.capecounty.us/wp-content/uploads/2021/10/Floodplain-Development-Permit.pdf
    description: Application form for construction or development in unincorporated county Special Flood Hazard Areas under Ordinance No. 98-03.
photos:
  - file: ./photo-1.jpg
    alt: "The old Cape Girardeau County Courthouse in Jackson, Missouri. November 2026."
    author: "TCP04"
    license: "CC BY 4.0"
    license_url: "https://creativecommons.org/licenses/by/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Old_Cape_Girardeau_County_Courthouse.jpg"
---

Missouri does not license general contractors, plumbers, HVAC technicians, or roofers at the state level, and unincorporated Cape Girardeau County has no countywide building department or general contractor licensing program. Instead, local licensing and building permits are handled primarily by the county's two largest cities, Cape Girardeau and Jackson, while the Cape Girardeau County Public Health Center regulates on-site sewage (septic) permits and licenses septic installers countywide. Inside the City of Cape Girardeau, contractors must register annually and carry at least $300,000 in general liability insurance, with ICC or Prometric trade exams required for plumbers, drainlayers, electricians, mechanical (HVAC) installers, and sign contractors (the city recognizes Missouri's optional statewide electrical contractor license). Inside the City of Jackson, every contractor and subcontractor—from general and building contractors to electrical, plumbing/HVAC, roofing, concrete, excavation, painting, and landscaping firms—must hold an annual calendar-year city contractor license with proof of workers' compensation insurance or a notarized waiver, though no trade exam is required.

To verify contractors and building permits, the City of Jackson publishes a directly downloadable CSV roster of current contractor licenses alongside a monthly archive of issued building permit PDFs dating back to 2014 (its CivicGov portal is login-gated for account holders). The City of Cape Girardeau offers a public Tyler MUNIS Citizen Self-Service portal for searching building permits and inspections by location or application reference without a login, though it does not publish an online licensed-contractor directory; trade license status in Cape Girardeau can be verified with Inspection Services at (573) 339-6327. For septic work anywhere in the county, verify both state registration and the separate Cape Girardeau County Public Health Center installer license.
