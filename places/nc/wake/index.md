---
place: Wake County
kind: county
county: Wake
wikipedia: https://en.wikipedia.org/wiki/Wake_County,_North_Carolina
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Wake%20County%2C%20North%20Carolina
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: nc
rules: []
offices:
  - name: Wake County
    topic: permits
    url: "https://www.wake.gov/departments-government/permits-and-inspections"
  - name: Raleigh
    topic: permits
    url: "https://raleighnc.gov/permits"
  - name: Cary
    topic: licenses
    url: "https://www.carync.gov/services-publications/residential-permits-inspections/home-construction-projects/contractor-licensing"
  - name: Cary
    topic: permits
    url: "https://www.carync.gov/services-publications/residential-permits-inspections"
  - name: Apex
    topic: permits
    url: "https://www.apexnc.org/183/Building-Inspections-Permits"
  - name: Wake Forest
    topic: permits
    url: "https://www.wakeforestnc.gov/inspections"
  - name: Holly Springs
    topic: permits
    url: "https://www.hollyspringsnc.gov/2170/Development-Services"
  - name: Garner
    topic: permits
    url: "https://www.garnernc.gov/departments/inspections/required-building-inspections"
  - name: Fuquay-Varina
    topic: permits
    url: "https://fuquay-varina.org/229/Inspections-Department"
  - name: Morrisville
    topic: permits
    url: "https://www.morrisvillenc.gov/Government/Departments-Services/Inspections"
  - name: Knightdale
    topic: permits
    url: "https://www.knightdalenc.gov/development-services/permits-and-inspections"
  - name: Wendell
    topic: permits
    url: "https://townofwendellnc.gov/departments/planning/building_permits/index.php"
todo:
  - Review terms of use and rate limits for Wake County ArcGIS, Open Data Raleigh ArcGIS, Cary Opendatasoft (CC0 1.0), and Morrisville Opendatasoft (ODbL) APIs before enabling automated permit scrapers.
  - Check whether Wake County EnerGov Self-Service permit detail pages expose contractor name and NC license number via the LINK URLs in the Wake County BuildingPermits ArcGIS layer (where the CONTRACTOR column is null).
  - Verify whether Apex MyServices (myservices.apexnc.org) offers a public permit search without login after its go-live transition.
resources:
  - name: Wake County iMAPS
    url: https://maps.wakegov.com/imaps/
    description: Interactive GIS parcel, property ownership, zoning, and permit lookup covering Wake County and Raleigh.
  - name: Wake County Search Permit Records guide
    url: https://www.wake.gov/departments-government/permits-and-inspections/search-permit-records
    description: Instructions for searching post-July 2018 permits in EnerGov and pre-July 2018 records in the legacy Wake County Permit Database.
  - name: Wake County Find My Inspector
    url: https://experience.arcgis.com/experience/e4acc8f4c25748f88d73157a4847cbbb
    description: Map tool to identify the assigned Wake County building or trade inspector for a property.
  - name: Wake County Permits and Inspections Fee Schedule
    url: https://www.wake.gov/departments-government/planning-development-inspections/inspections-permits/inspections-permits-fee-schedule
    description: Current building, trade, and inspection fee schedule for Wake County Permits and Inspections.
  - name: Wake County Open Data Portal
    url: https://data.wakegov.com/
    description: ArcGIS Hub open data portal hosting Wake County GIS layers, including Building Permits.
  - name: Open Data Raleigh
    url: https://data-ral.opendata.arcgis.com/
    description: City of Raleigh ArcGIS Hub open data portal hosting building and trade permit datasets.
  - name: Cary Open Data Portal
    url: https://data.carync.gov/
    description: Town of Cary Opendatasoft portal with downloadable BLDS-compliant building permit applications data.
photos:
  - file: ./photo-1.jpg
    alt: "Southwest Raleigh, Raleigh, NC, USA"
    author: "James Willamor"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Southwest_Raleigh,_Raleigh,_NC,_USA_-_panoramio.jpg"
  - file: ./photo-2.jpg
    alt: "Falls Lake at Falls Lake State Recreation Area near Raleigh, North Carolina."
    author: "DiscoA340"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Falls_Lake_in_August_2022_3.jpg"
  - file: ./photo-3.jpg
    alt: "B. Everett Jordan Lake boat ramp"
    author: "Abhiram Juvvadi"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Jordan_Lake_Boat_Ramp.jpg"
---

Contractor licensing in Wake County is handled entirely at the state level by North Carolina's occupational licensing boards. Neither Wake County nor its municipalities issue separate local trade licenses or local contractor registrations; instead, local inspection departments verify state licenses before issuing building and trade permits under North Carolina law. Even where a town publishes a contractor licensing page, such as Cary, it directs homeowners and builders to the state boards for general, electrical, plumbing, heating, fire sprinkler, and irrigation contractors.

Wake County Permits and Inspections issues building and trade permits for all unincorporated areas of the county and, by contract, performs inspections and shares its Tyler EnerGov Permit Portal with Knightdale, Rolesville, Wendell, and Zebulon. Raleigh, Cary, Apex, Wake Forest, Holly Springs, Garner, Fuquay-Varina, and Morrisville each run their own building inspection departments and online permit portals. For bulk permit research, Wake County and Raleigh publish live ArcGIS FeatureServer APIs (Raleigh's building and trade permit layers include contractor names and license numbers), while Cary and Morrisville publish downloadable Opendatasoft APIs (Cary's BLDS-compliant dataset includes contractor company name, trade, and phone number).
