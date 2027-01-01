---
place: Hillsborough County
kind: county
county: Hillsborough
wikipedia: https://en.wikipedia.org/wiki/Hillsborough_County,_Florida
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Hillsborough%20County%2C%20Florida
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: fl
rules:
  - trades: [contractor, general, construction-trades, roofing, plumbing, hvac, electrical]
    url: "https://hcfl.gov/businesses/hillsgovhub/contractor-licensing/apply-for-a-hillsborough-county-contractor-license"
    note: "Hillsborough County issues local Certificates of Competency for all State Registered Chapter 489 trades and 8 Local Specialty trades (Aluminum Structure, Demolition, Drywall, Garage Door Installation, Glass & Glazing, Irrigation, Plaster & Stucco, Windows & Doors). State Certified contractors register in HillsGovHub at no fee to pull permits."
  - trades: [electrical, plumbing]
    url: "https://hcfl.gov/businesses/hillsgovhub/contractor-licensing/journeyman-electrician-or-plumber-certificate-of-competency"
    note: "Hillsborough County issues Journeyman Electrician and Journeyman Plumber Certificates of Competency. Holders must work under a properly licensed electrical or plumbing contractor and cannot contract on their own."
  - trades: [contractor, general, construction-trades]
    url: "https://www.tampa.gov/sites/default/files/document/2026/requirements-for-contractor-license-registrations-and-insurance-updates_rev102126.pdf"
    note: "The City of Tampa does not issue local trade licenses; licensing is managed by Florida DBPR. State-certified and state-registered contractors register their license and workers' compensation insurance in Tampa Accela at no fee before pulling permits."
offices:
  - name: Hillsborough County
    topic: licenses
    url: "https://hcfl.gov/businesses/hillsgovhub/contractor-licensing"
  - name: Hillsborough County
    topic: permits
    url: "https://hcfl.gov/businesses/permits-and-records"
  - name: City of Tampa
    topic: licenses
    url: "https://www.tampa.gov/construction-services/contractor-resources"
  - name: City of Tampa
    topic: permits
    url: "https://www.tampa.gov/guide/permits"
  - name: City of Plant City
    topic: permits
    url: "https://www.plantcitygov.com/departments/development/building/index.php"
  - name: City of Temple Terrace
    topic: permits
    url: "https://www.templeterrace.gov/123/Building-and-Permitting"
todo:
  - Verify whether Hillsborough County HillsGovHub contractor license lookup requires an authenticated session for automated access and review portal terms of use
  - Query City of Tampa PermitsAll ArcGIS FeatureServer from a direct US non-VPN IP to verify schema, row count, and contractor fields
  - Review BS&A Online Terms of Use and Accela terms before enabling any Hillsborough County, Tampa, or Temple Terrace scrapers
resources:
  - name: Hillsborough County Building Permit Fees
    url: https://hcfl.gov/businesses/permits-and-records/permit-fees/building-permit-fees
    description: "Current building permit fee schedule for unincorporated Hillsborough County."
  - name: Hillsborough County Building Construction Activity Dashboard
    url: https://hillsborough.maps.arcgis.com/apps/dashboards/8cced676c3154b9787936bd485e7d2b5
    description: "Interactive ArcGIS dashboard tracking Permits Issued and Certificates of Occupancy in unincorporated Hillsborough County."
  - name: Hillsborough County Map Viewer
    url: https://maps.hillsboroughcounty.org/MapHillsborough/MapHillsborough.html
    description: "GIS property viewer for parcel numbers, zoning, flood zones, and land use across Hillsborough County."
  - name: City of Tampa Active Permits Map
    url: https://experience.arcgis.com/experience/25641c3e2dab4eff803ed286bef11bf8/
    description: "Interactive ArcGIS map of active residential and commercial construction permits in the City of Tampa."
  - name: City of Tampa GeoHub
    url: https://city-tampa.opendata.arcgis.com/
    description: "City of Tampa open data and GIS portal for planning, permitting, and property datasets."
photos:
  - file: ./photo-1.jpg
    alt: "Downtown Tampa, Florida"
    author: "Clément Bardot"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Downtown_Tampa,_Florida.jpg"
  - file: ./photo-2.jpg
    alt: "Courthouse & Confederate Memorial-Hillsborough County, Florida"
    author: "TampAGS , for AGS Media"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Courthouse_%26_Confederate_Memorial-Hillsborough_County,_Florida.jpg"
  - file: ./photo-3.jpg
    alt: "The old Hillsborough County Courthouse in Tampa Florida, since demolished."
    author: "Unknown author Unknown author"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Hillsborough_County_Courthouse,_Tampa,_FL.jpg"
---

Florida licenses most construction and electrical contractors at the state level through the Department of Business and Professional Regulation (DBPR), and Hillsborough County supplements state licensing with local Certificates of Competency for state-registered Chapter 489 trades, eight local specialty categories (aluminum structure, demolition, drywall, garage door installation, glass and glazing, irrigation, plaster and stucco, and windows and doors), and journeyman electrician and plumber cards. State-certified contractors do not need a county competency exam, but they register their DBPR license and insurance in HillsGovHub at no fee to pull county permits. Within the county's three municipalities—Tampa, Plant City, and Temple Terrace—trade licensing is handled through Florida DBPR, and contractors register their state credentials and insurance with each city's building division to pull municipal permits.

Unincorporated Hillsborough County building permits (from January 2021 onward) can be searched without a login in HillsGovHub (Accela), and bulk issued permit data is published via the county's public ArcGIS FeatureServer, though searching county contractor license records in HillsGovHub requires a free portal login. The City of Tampa provides public Accela searches for both registered licensed professionals and building permits without a login, plus an ArcGIS FeatureServer for active permits. Plant City handles permits through its MaintStar public portal, and Temple Terrace publishes building department records through BS&A Online.
