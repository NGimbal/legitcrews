---
place: Baldwin County
kind: county
county: Baldwin
wikipedia: https://en.wikipedia.org/wiki/Baldwin_County,_Alabama
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Baldwin%20County%2C%20Alabama
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: al
rules:
  - trades: [general, home-improvement, roofing, electrical, plumbing, gas, hvac, fire-protection]
    url: "https://baldwincountyal.gov/services/building-dept-home/permit-application-checklists"
    note: "Baldwin County does not issue separate county trade licenses; contractors pulling permits in the county's building permit jurisdiction must hold the required Alabama state trade license, hold an active State of Alabama business license issued through a county probate office (municipal business licenses are not accepted for county permits), and register in the county CitizenServe portal."
  - trades: [contractor, general, home-improvement, electrical, plumbing, gas, hvac]
    url: "https://www.orangebeachal.gov/1518/Contractor-Requirements"
    note: "Contractors working or soliciting in the City of Orange Beach must hold a City of Orange Beach business license (processed through the Finance Department's OpenGov portal) in addition to the applicable Alabama state trade license."
  - trades: [contractor, general, home-improvement, electrical, plumbing, gas, hvac]
    url: "https://daphneal.com/151/Permits-Fees-Requirements"
    note: "Contractors pulling building permits in the City of Daphne must provide a City of Daphne business license and submit a full subcontractors list prior to permit issuance."
offices:
  - name: Baldwin County
    topic: licenses
    url: "https://baldwincountyal.gov/government/probate-office/licensing-division/business-license"
  - name: Baldwin County
    topic: permits
    url: "https://baldwincountyal.gov/services/building-dept-home"
  - name: Bay Minette
    topic: permits
    url: "https://bayminette.gov/departments/planning-and-development/building-permits"
  - name: Daphne
    topic: permits
    url: "https://daphneal.com/150/Building-Inspection"
  - name: Fairhope
    topic: permits
    url: "https://www.fairhopeal.gov/175/Building-Permitting"
  - name: Foley
    topic: licenses
    url: "https://cityoffoley.org/revenue/"
  - name: Foley
    topic: permits
    url: "https://cityoffoley.org/building-department/"
  - name: Gulf Shores
    topic: licenses
    url: "https://www.gulfshoresal.gov/619/Online-Services"
  - name: Gulf Shores
    topic: permits
    url: "https://gulfshoresal.gov/502/Building"
  - name: Orange Beach
    topic: licenses
    url: "https://www.orangebeachal.gov/1518/Contractor-Requirements"
  - name: Orange Beach
    topic: permits
    url: "https://www.orangebeachal.gov/204/About-the-Building-Department"
  - name: Robertsdale
    topic: permits
    url: "https://www.robertsdale.org/building-and-engineering"
  - name: Spanish Fort
    topic: permits
    url: "https://www.cityofspanishfort.com/permitapplications"
todo:
  - Review terms of use and test browser-based access for the CitizenServe permit portals used by Baldwin County, Fairhope, Foley, Gulf Shores, and Orange Beach (automated requests encounter a "Verifying your request..." anti-bot check)
  - Review terms of use for Baldwin County's legacy Delta Computer Systems permit archive and Robertsdale's Cloudpermit public records portal before enabling scrapers
  - Check whether Orange Beach's OpenGov portal (orangebeachal.portal.opengov.com) or Daphne's Tyler Portico portal exposes a public business license or permit search without login
resources:
  - name: Baldwin County Search Permits & Reports
    url: https://baldwincountyal.gov/services/building-dept-home/search-permits---reports
    description: Entry point for Baldwin County CitizenServe permit search and reports (November 1, 2020 onward), Certificates of Occupancy, Elevation Certificates, and the legacy pre-November 2020 permit archive.
  - name: Baldwin County Parcel Viewer
    url: https://isv.kcsgis.com/al.baldwin_revenue/
    description: Look up property parcels, ownership, and municipal versus county building permit jurisdiction boundaries across Baldwin County.
  - name: Baldwin County Public GIS Hub
    url: https://al-baldwincounty.hub.arcgis.com/
    description: County ArcGIS Hub providing interactive map viewers for county roads, corporate limits, parcels, and voting precincts.
  - name: Baldwin County Permit Fee Schedules
    url: https://baldwincountyal.gov/services/building-dept-home/permit-fee-schedules
    description: Current residential, commercial, and trade permit fee schedules for the Baldwin County Building Department.
  - name: Robertsdale Active Building Permits Map
    url: https://us.cloudpermit.com/gov/map/US-AL65208
    description: Interactive Cloudpermit map showing active building permits and project statuses within Robertsdale city limits.
photos:
  - file: ./photo-1.jpg
    alt: "The Baldwin County Courthouse in Bay Minette, Alabama"
    author: "Chris Pruitt"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Baldwin_County_Courthouse_Bay_Minette_June_2013_1.jpg"
  - file: ./photo-2.jpg
    alt: "Gulf of Mexico at Gulf State Park, Alabama, USA"
    author: "Jodybwiki"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0/"
    source_url: "https://commons.wikimedia.org/wiki/File:Morning_at_Gulf_State_Park.jpg"
  - file: ./photo-3.jpg
    alt: "Styx River in Baldwin County, Alabama"
    author: "Dofftoubab"
    license: "CC0"
    license_url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    source_url: "https://commons.wikimedia.org/wiki/File:Styx_River,_Baldwin_County,_Alabama.jpg"
---

Alabama licenses major construction trades at the state level, and neither Baldwin County nor its cities issue separate local trade competency licenses. Instead, contractors working in unincorporated Baldwin County (and towns covered by the county's building department, such as Elberta, Magnolia Springs, and Perdido Beach) must hold the applicable Alabama state trade license plus a State of Alabama business license issued through a county probate office, and register in the county's CitizenServe portal to pull permits. Contractors working inside incorporated cities—including Daphne, Fairhope, Foley, Gulf Shores, Orange Beach, Bay Minette, Robertsdale, and Spanish Fort—must also carry that city's municipal business license in addition to their state credentials.

Neither the Baldwin County Probate Office nor the county's major cities publish a public online roster of licensed contractors, so license verification goes through the Alabama state boards while local project history is tracked through building permit portals. Baldwin County provides a live, unauthenticated legacy archive on Delta Computer Systems for permits issued before November 1, 2020 (searchable by contractor name, address, parcel, or permit number) and uses CitizenServe for permits and reports from November 1, 2020 onward. Fairhope, Foley, Gulf Shores, and Orange Beach also run CitizenServe portals, Robertsdale publishes an open Cloudpermit public-records feed and permit map, Daphne uses Tyler Portico Navigator for permit and business-license payments, and Bay Minette and Spanish Fort handle permit applications via downloadable PDF forms.
