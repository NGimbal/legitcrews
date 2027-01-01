---
place: Montgomery County
kind: county
county: Montgomery
wikipedia: https://en.wikipedia.org/wiki/Montgomery_County,_Pennsylvania
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Montgomery%20County%2C%20Pennsylvania
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: pa
rules:
  - trades: [contractor, general, plumbing, electrical, hvac, fire-protection, low-voltage]
    url: "https://www.lowermerion.org/departments/building-and-planning-department/building-division/licensed-contractor-list"
    note: "Lower Merion Township requires a township contractor license for commercial contractors and residential home builders (state HICPA-registered home improvement contractors are exempt from this general license), and separately licenses mechanical trades—plumbing, electrical, heating, HVAC, burglar/fire alarm, and fire protection—based on experience, testing, and trade licensure."
  - trades: [electrical]
    url: "https://ecode360.com/6527911"
    note: "Under Lower Merion Township Code Chapter 72 (Electrical Standards), master electrical contractors, limited-special master electricians, chief plant electricians, oil/gas burner and refrigeration service dealers, and journeyman/apprentice electricians must be licensed and registered through the Township Examining Board."
  - trades: [electrical]
    url: "https://ecode360.com/6443171"
    note: "Under Cheltenham Township Code Chapter 135 (Electrical Registration), master electrical contractors, chief plant electricians, and apprentice electricians must be licensed and registered through the Township Electrical Examining Board before pulling electrical permits."
  - trades: [contractor, general, plumbing, electrical, hvac, fire-protection]
    url: "https://ecode360.com/11550038"
    note: "Under Norristown Code Chapter 133, contractors must obtain an annual municipal license/registration from the Department of Buildings & Code Enforcement before working or pulling permits, covering residential contractors, non-residential general contractors, construction managers, demolition contractors, master mechanical, master electrical, master plumbing, and fire safety contractors."
  - trades: [contractor, general, plumbing, electrical, hvac]
    url: "https://pottstown.org/116/Business-Licenses"
    note: "Pottstown Borough requires contractors working in the borough to register with proof of liability and workers' compensation insurance, and requires plumbing permits to be applied for by the property owner or a master plumber licensed by the borough."
  - trades: [contractor, general, plumbing, electrical]
    url: "https://ecode360.com/11655490"
    note: "Under Upper Merion Township Code Chapter 70, commercial contractors, plumbers, and electricians must complete annual online contractor registration; residential home improvement contractors supply their Pennsylvania HICPA registration."
  - trades: [plumbing, electrical, contractor]
    url: "https://ecode360.com/14511124"
    note: "Under Upper Moreland Township Code Chapter 119, local trade licensing based on testing and trade-specific certification applies to master, restricted master, journeyman, and apprentice plumbers and other covered trades."
  - trades: [contractor, home-improvement]
    url: "https://ecode360.com/12533829"
    note: "Skippack Township (Chapter 77) and Montgomery Township (Chapter 82) require contractors to register locally and/or present proof of Pennsylvania HICPA registration and insurance prior to receiving building permits."
offices:
  - name: Abington Township
    topic: licenses
    url: "https://abingtonpa.portal.opengov.com/"
  - name: Abington Township
    topic: permits
    url: "https://abingtonpa.portal.opengov.com/"
  - name: Cheltenham Township
    topic: licenses
    url: "https://ecode360.com/6443171"
  - name: Cheltenham Township
    topic: permits
    url: "https://cheltenhamtownship.portal.opengov.com/"
  - name: Horsham
    topic: permits
    url: "https://ecode360.com/9949935"
  - name: Lansdale
    topic: permits
    url: "https://www.lansdale.org/545/Permit-Applications"
  - name: Lower Merion Township
    topic: licenses
    url: "https://www.lowermerion.org/departments/building-and-planning-department/building-division/licensed-contractor-list"
  - name: Lower Merion Township
    topic: permits
    url: "https://www.lowermerion.org/departments/building-and-planning-department/building-division/online-permitting-portal"
  - name: Norristown
    topic: licenses
    url: "https://ecode360.com/11550038"
  - name: Norristown
    topic: permits
    url: "https://norristown.gov/181/Building-Construction"
  - name: Pottstown
    topic: licenses
    url: "https://pottstown.org/116/Business-Licenses"
  - name: Pottstown
    topic: permits
    url: "https://pottstown.org/110/Permits"
  - name: Schwenksville
    topic: permits
    url: "https://ecode360.com/6328029"
  - name: Skippack
    topic: licenses
    url: "https://ecode360.com/12533829"
  - name: Skippack
    topic: permits
    url: "https://ecode360.com/6989705"
  - name: Upper Dublin Township
    topic: permits
    url: "https://upperdublinpa.portal.opengov.com/"
  - name: Upper Merion Township
    topic: licenses
    url: "https://ecode360.com/11655490"
  - name: Upper Merion Township
    topic: permits
    url: "https://www.umtownship.org/176/Building-Permits"
  - name: Upper Moreland Township
    topic: licenses
    url: "https://ecode360.com/14511124"
  - name: Upper Moreland Township
    topic: permits
    url: "https://uppermoreland.onlinegovt.com/"
todo:
  - Review terms of use and test the CSV export workflow on Lower Merion Township's Licensed Contractor List before enabling automated scraping
  - Check Norristown's Buildings & Code Enforcement DocumentCenter periodically for newer dated editions of the Licensed Contractors List PDF
  - Verify whether the Abington, Cheltenham, and Upper Dublin OpenGov public search portals allow unauthenticated GraphQL queries or trigger Cloudflare Turnstile/reCAPTCHA challenges, and check what contractor fields appear on permit and registration records
  - Confirm whether Lower Merion, Lower Providence, and Plymouth Township TRAISR portals offer any unauthenticated permit search or remain strictly login-gated
resources:
  - name: Montgomery County Geospatial Open Data Portal
    url: https://gis.montcopa.org/opendata/
    description: Search and download countywide parcel, municipal boundary, and community atlas GIS datasets (CSV, GeoJSON, Shapefile) to confirm which of the 62 municipalities covers a property.
  - name: Montgomery County Municipal Websites Directory
    url: https://www.montgomerycountypa.gov/your-government/additional-county-information/municipal-websites
    description: Official county directory linking to all 62 Montgomery County townships and boroughs that handle local building permits and code enforcement.
  - name: Montgomery County Highway Occupancy Permits
    url: https://montgomerycountypa.gov/departments/assets-infrastructure/roads-bridges/applications-permits
    description: County Roads & Bridges permits required for driveway installations or construction within a Montgomery County road right-of-way.
  - name: Pennsylvania Home Improvement Contractor Search
    url: https://hicsearch.attorneygeneral.gov/
    description: Official Attorney General lookup to verify active state HICPA registration for residential home improvement contractors working in Montgomery County.
photos:
  - file: ./photo-1.jpg
    alt: "Montgomery County Courthouse in Norristown, Pennsylvania Montgomery County Courthouse"
    author: "Douglas Muth"
    license: "CC BY-SA 2.0"
    license_url: "https://creativecommons.org/licenses/by-sa/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Montgomery_County_Courthouse_Pennsylvania_-_Douglas_Muth.jpg"
---

Montgomery County does not run a countywide building department or issue countywide contractor licenses; instead, Pennsylvania Uniform Construction Code enforcement, building permits, and local trade licensing are handled individually by the county's 62 townships and boroughs. Across the county, residential home improvement contractors performing $5,000 or more in annual work must register at the state level with the Pennsylvania Office of Attorney General under HICPA, which preempts separate municipal home improvement registrations. However, pre-existing local trade licensing and commercial or builder registration rules remain in force in major municipalities such as Lower Merion, Cheltenham, Norristown, Pottstown, Upper Merion, and Upper Moreland—especially for master electricians, master plumbers, HVAC/mechanical contractors, fire protection contractors, and commercial builders.

Because there is no single countywide permit or license database, lookups are split across municipal portals and rosters. Lower Merion Township publishes a live public Licensed Contractor List that updates every 24 hours and exports to CSV or PDF by trade category, while the Municipality of Norristown publishes a multi-trade Licensed Contractors List PDF covering nearly 300 residential, general, electrical, plumbing, mechanical, demolition, and fire safety licensees. For online building permit and contractor registration lookups, Abington, Cheltenham, and Upper Dublin Townships all run public OpenGov portals with unauthenticated record search by address or record number, while Lower Merion uses a login-gated TRAISR portal and Montgomery County's Geospatial Open Data Portal provides parcel and municipal boundary maps to identify the right local office.
