---
place: Cumberland County
kind: county
county: Cumberland
wikipedia: https://en.wikipedia.org/wiki/Cumberland_County,_Pennsylvania
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Cumberland%20County%2C%20Pennsylvania
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: pa
rules:
  - trades: [plumbing]
    url: "https://ecode360.com/10681578"
    note: "Carlisle Borough (Chapter 175: Plumbing) requires a borough Master Plumber License ($50 annual fee, $100 exam fee under § 120-6) to pull plumbing, sewer tapping, and water/sewer utility permits, and requires master plumbers to register journeyman and apprentice plumbers annually."
  - trades: [plumbing, contractor]
    url: "https://www.hampdentownship.us/township_departments/community_development/other_permits.php"
    note: "Hampden Township requires an annual local Plumbing License ($50 for Master Plumbers, $30 for Journeyman Plumbers) and maintains a township Contractor License application (accepting a Pennsylvania HIC registration number on residential building permit applications)."
  - trades: [contractor, general, electrical, plumbing, hvac, roofing]
    url: "https://www.pa.gov/agencies/dli/programs-services/labor-management-relations/bureau-of-occupational-and-industrial-safety/uniform-construction-code-home/municipal-elections-and-contact-information"
    note: "Cumberland County does not issue countywide contractor licenses or building permits. All 33 boroughs and townships administer Pennsylvania Uniform Construction Code (UCC) building permits locally, while residential home improvement contractors doing $5,000 or more per year register statewide with the PA Office of Attorney General under HICPA."
offices:
  - name: Carlisle Borough Plumbing Licensing (Code Ch. 175)
    topic: licenses
    url: "https://ecode360.com/10681578"
  - name: Carlisle Borough Building Permits
    topic: permits
    url: "https://www.carlislepa.org/business_development/permits/building_permits.php"
  - name: Hampden Township Community Development (Contractor & Plumbing Licenses)
    topic: licenses
    url: "https://www.hampdentownship.us/township_departments/community_development/other_permits.php"
  - name: Silver Spring Township Permit Forms & Online Portal
    topic: permits
    url: "https://sstwp.org/departments/community_development/permit_forms_applications.php"
  - name: Upper Allen Township Online Permit Portal (BS&A Online)
    topic: permits
    url: "https://bsaonline.com/?uid=3053"
  - name: Lemoyne Borough Online Permit Portal (iWorQ)
    topic: permits
    url: "https://lemoynepa.portal.iworq.net/portalhome/lemoynepa"
  - name: Lower Allen Township Community Development Permits
    topic: permits
    url: "https://latwp.org/departments/community_development/do_i_need_a_permit_.php"
  - name: Mechanicsburg Borough Codes & Zoning Enforcement
    topic: permits
    url: "https://mechanicsburgpa.org/services/codes___zoning_enforcement"
  - name: Camp Hill Borough Forms & Applications
    topic: permits
    url: "https://camphillborough.com/departments/community/general_information/forms___applications.php"
  - name: South Middleton Township Permitting
    topic: permits
    url: "https://smiddleton.com/2300/Permitting"
  - name: New Cumberland Borough Uniform Construction Code (Ch. 174)
    topic: permits
    url: "https://ecode360.com/37673947"
  - name: New Cumberland Borough Permits & Documents
    topic: permits
    url: "https://newcumberlandborough.com/permits/"
  - name: Shippensburg Borough Uniform Construction Code (Ch. 80)
    topic: permits
    url: "https://ecode360.com/8123798"
  - name: Shippensburg Borough Codes & Zoning
    topic: permits
    url: "https://borough.shippensburg.pa.us/Government/Codes-Zoning"
todo:
  - Review Cumberland County GIS / Open Data terms of use before enabling the three ArcGIS REST building permit FeatureServer scrapers
  - Review BS&A Online Terms of Use and test whether Upper Allen Township (uid=3053) and Silver Spring Township (uid=2622) permit detail pages expose contractor name and license number
  - Test Lemoyne Borough iWorQ permit detail views to verify whether contractor names and license numbers are published
  - Check whether Carlisle Borough or Hampden Township publish or provide via PA Right-to-Know Law an active roster of locally licensed master and journeyman plumbers
resources:
  - name: Cumberland County Open Data Portal
    url: https://open-data-ccpa.hub.arcgis.com/
    description: County GIS open data hub for property assessment, addressing, zoning, and municipal datasets in CSV, GeoJSON, and Shapefile formats.
  - name: Cumberland County Property Mapper
    url: https://gis.ccpa.net/propertymapper
    description: Interactive parcel and tax assessment map to look up property ownership, parcel IDs (PIN/PID), and assessment records across Cumberland County.
  - name: Cumberland County Planning HUB
    url: https://gis.cumberlandcountypa.gov/planning-hub
    description: County Planning Department maps, subdivision and land development review tracker, and municipal zoning map links.
photos:
  - file: ./photo-1.jpg
    alt: "Carlisle, Pennsylvania"
    author: "Doug Kerr"
    license: "CC BY-SA 2.0"
    license_url: "https://creativecommons.org/licenses/by-sa/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Carlisle,_Pennsylvania.jpg"
  - file: ./photo-2.jpg
    alt: "This is where the government of Carlisle, Pennsylvania, sits, and where government offices reside."
    author: "J. Passepartout"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Carlisle-Borough-hall.jpg"
---

Cumberland County does not issue countywide contractor licenses or building permits. Residential home improvement contractors performing $5,000 or more of work per year must register statewide with the Pennsylvania Office of Attorney General under the Home Improvement Consumer Protection Act (HICPA), which preempts new local home improvement registrations. However, pre-existing municipal trade licensing still applies in parts of the county: Carlisle Borough requires an annual Master Plumber License (with exam) and journeyman/apprentice registration under Chapter 175, and Hampden Township requires an annual Master or Journeyman Plumbing License alongside its local Contractor License application. Building permits and Uniform Construction Code inspections are handled individually by each of the county's 33 boroughs and townships.

Neither Cumberland County nor Carlisle Borough or Hampden Township publishes a public online roster of locally licensed plumbers or contractors, so local trade credentials must be verified directly with the municipality alongside state HICPA registrations. For building permits, Cumberland County's Property Assessment GIS server exposes public ArcGIS REST APIs aggregating more than 132,000 historical municipal building permit applications (1971–2026), current-year closed permits, and permit valuation changes countywide, though those county assessment tables do not list contractor business names. Individual municipalities with public online building permit search portals include Upper Allen Township and Silver Spring Township (both on BS&A Online) and Lemoyne Borough (on iWorQ).
