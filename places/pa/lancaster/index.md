---
place: Lancaster County
kind: county
county: Lancaster
wikipedia: https://en.wikipedia.org/wiki/Lancaster_County,_Pennsylvania
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Lancaster%20County%2C%20Pennsylvania
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: pa
rules:
  - trades: [plumbing]
    url: "https://ecode360.com/8118755"
    note: "Under City of Lancaster Code Chapter 215, Article II (amended December 16, 2025 by Ord. No. 13-2025), anyone performing plumbing work or operating a plumbing business inside city limits must hold a City-issued Master Plumber, Journeyman Plumber or Apprentice Plumber license, renewed annually by December 31. Examination or reciprocity with an equivalent municipal license (such as Harrisburg, York or Reading) is required; owner-occupants of single-family dwellings doing their own work are exempt."
  - trades: [home-improvement, contractor]
    url: "https://ecode360.com/8117247"
    note: "City of Lancaster Code Chapter 117 still contains a pre-2009 home improvement contractor licensing ordinance, but Pennsylvania's Home Improvement Consumer Protection Act (73 P.S. § 517.12) preempts local home improvement contractor licensing. City building permit applications require state HIC registration numbers for residential home improvement work, while businesses operating inside city limits file a general Business Registration ($35/year) through CityView rather than a local trade license."
todo:
  - Register a free account on City of Lancaster CityView (cityview.cityoflancasterpa.gov) to verify whether "Contractor Search" under Plumbing License lists all active licensed plumbers and check portal terms of use
  - Check terms of use and inspect individual permit detail pages on Millersville Borough's iWorQ portal (millersville.portal.iworq.net/MILLERSVILLE/permits/600) to confirm whether contractor names appear before enabling scraping
  - Review terms of use for East Lampeter Township's quarterly Building Permits Issued PDF reports before enabling automated ingestion
  - Note that Manheim Township's CityView permit lookup (/Permit/Locator) is gated by BotDetect CAPTCHA; check whether the township publishes any non-CAPTCHA permit reports or open-data feeds
  - Check whether City of Lancaster's BuildingBlocks (Tolemi) property portal still has a live public endpoint or has been replaced by CityView Property Search
offices:
  - name: City of Lancaster — Plumbing & Specialty Licensing (CityView)
    topic: licenses
    url: "https://www.cityoflancasterpa.gov/services/permits-licensing/cityview/"
  - name: City of Lancaster — Bureau of Building Code Administration
    topic: permits
    url: "https://www.cityoflancasterpa.gov/services/permits-licensing/building-permits/"
  - name: Manheim Township — Code Compliance
    topic: permits
    url: "https://www.manheimtownship.org/1226/How-to-Obtain-a-Permit"
  - name: East Hempfield Township — Building & Zoning
    topic: permits
    url: "https://easthempfield.org/departments/development_services/building_zoning.php"
  - name: East Lampeter Township — Building & Zoning
    topic: permits
    url: "https://eastlampetertownship.org/departments/buildingzoning/"
  - name: West Lampeter Township — Building Permits
    topic: permits
    url: "https://www.westlampeter.com/2150/Building-Permits"
  - name: Warwick Township — Zoning & Building Permits
    topic: permits
    url: "https://www.warwicktownship.org/1283/Zoning-Building-Permits"
  - name: Lancaster Township — Planning & Zoning
    topic: permits
    url: "https://lancastertownship.org/departments/planning___zoning/forms.php"
  - name: Ephrata Borough — Code & Zoning
    topic: permits
    url: "https://ephrataboro.org/2197/Code-Zoning"
  - name: Columbia Borough — Permit Applications
    topic: permits
    url: "https://www.columbiapa.net/departments/planning/permit_applications.php"
  - name: Millersville Borough — Permit Portal (iWorQ)
    topic: permits
    url: "https://millersville.portal.iworq.net/portalhome/millersville"
  - name: Lititz Borough — Application Forms
    topic: permits
    url: "https://www.lititzborough.org/1230/Application-Forms"
  - name: Adamstown
    topic: permits
    url: "https://ecode360.com/31731612"
  - name: Denver
    topic: permits
    url: "https://ecode360.com/10715608"
  - name: Marietta
    topic: permits
    url: "https://ecode360.com/12331458"
  - name: Mount Joy
    topic: permits
    url: "https://ecode360.com/15434612"
  - name: Quarryville
    topic: permits
    url: "https://ecode360.com/13348721"
resources:
  - name: Lancaster County Property Tax Inquiry
    url: https://lancasterpa.devnetwedge.com/
    description: Search parcels across all 60 Lancaster County municipalities by address, owner or parcel ID to confirm which municipality has permitting jurisdiction.
  - name: Lancaster County PA GIS Hub
    url: https://gis-lancastercountypa.hub.arcgis.com/
    description: Countywide GIS mapping applications, parcel layers, zoning maps and spatial data downloads.
  - name: Lancaster County Planning Data Hub
    url: https://lcpcdatahub-lancastercountypa.hub.arcgis.com/
    description: Municipal and countywide housing, growth area and development data dashboards maintained by Lancaster County Planning.
  - name: City of Lancaster Permit & License Finder
    url: https://www.cityoflancasterpa.gov/services/permits-licensing/permit-license-finder/
    description: Interactive guide to check which City of Lancaster building permits, trade licenses or department reviews apply to a project.
  - name: City of Lancaster Open Data & Public Records
    url: https://www.cityoflancasterpa.gov/open-data/
    description: City open data policy, ArcGIS maps gallery, BuildingBlocks property data overview and Right-to-Know public records portal.
photos:
  - file: ./photo-1.jpg
    alt: "Lancaster County Courthouse"
    author: "Daderot"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Lancaster_County_Courthouse_-_IMG_7712.JPG"
  - file: ./photo-2.jpg
    alt: "Lancaster Amtrak station, Sept 2012"
    author: "Niagara"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Lancaster_Amtrak_station,_Sept_2012.jpg"
  - file: ./photo-3.jpg
    alt: "The Central Market in Lancaster, PA"
    author: "Jared Kofsky/PlaceNJ.com"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Lancaster_Central_Market.JPG"
---

Lancaster County does not license contractors or issue building permits at the county level. Under Pennsylvania law, residential contractors doing $5,000 or more of home improvement work per year register statewide with the Office of Attorney General under HICPA, while building permits and Uniform Construction Code enforcement are handled separately by each of the county's 60 municipalities—one city, 18 boroughs and 41 townships—many of which use certified third-party inspection agencies. The main local trade license in the county is in the City of Lancaster, which requires City-issued Master, Journeyman or Apprentice Plumber licenses (renewed annually under Chapter 215, Article II) for plumbing work inside city limits; other Lancaster County municipalities rely on state HIC registration, proof of workers' compensation and liability insurance, and local building permits rather than separate municipal trade licenses.

Online lookup availability varies by municipality because there is no countywide permit or license portal. The City of Lancaster manages plumbing licenses, fire licenses and business registrations through its CityView portal (account login is required for license search, while property search is public) and accepts commercial building plans through PlansDrop. For building permit records, Millersville Borough offers a public iWorQ permit search without login or CAPTCHA, Manheim Township runs a CityView permit lookup protected by CAPTCHA, and East Lampeter Township publishes quarterly Building Permits Issued PDF reports listing permit numbers, addresses, project descriptions, parcel IDs and applicant or contractor names. Most other townships and boroughs accept PDF or paper applications and provide permit histories through municipal offices or Pennsylvania Right-to-Know requests.
