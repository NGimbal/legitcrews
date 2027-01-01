---
place: Multnomah County
kind: county
county: Multnomah
wikipedia: https://en.wikipedia.org/wiki/Multnomah_County,_Oregon
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Multnomah%20County%2C%20Oregon
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: or
rules:
  - trades: [contractor, general, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://www.portland.gov/ppd/development-permit-processes/contractor-license-requirements"
    note: "Portland Permitting & Development issues permits in line with Oregon CCB and BCD state licensing rules and does not issue separate local trade licenses. Contractors pulling electrical, mechanical, or plumbing permits must hold active state CCB and applicable BCD licenses."
  - trades: [contractor, landscaping, construction-trades]
    url: "https://www.oregonmetro.gov/apply-contractors-business-license"
    note: "Under ORS 701.015 and Metro Code 2.09, CCB- and LCB-licensed contractors working in multiple metro cities may obtain a single annual Metro Regional Contractor's Business License honored in Gresham, Troutdale, Fairview, and Wood Village (not Portland), provided their principal place of business is not in that city and annual city revenue is $250,000 or less."
  - trades: [contractor, construction-trades]
    url: "https://www.portland.gov/revenue/business-tax"
    note: "Contractors performing work in Portland or Multnomah County must register with the City of Portland Revenue Division for the City of Portland Business License Tax and Multnomah County Business Income Tax, in addition to holding required state CCB, BCD, or LCB licenses."
offices:
  - name: Multnomah County
    topic: permits
    url: "https://multco.us/info/permit-records"
  - name: Portland
    topic: licenses
    url: "https://www.portland.gov/ppd/development-permit-processes/contractor-license-requirements"
  - name: Portland
    topic: permits
    url: "https://www.portland.gov/ppd/building-and-zoning-permit-application"
  - name: Portland Revenue Division
    topic: licenses
    url: "https://www.portland.gov/revenue/business-tax"
  - name: Metro
    topic: licenses
    url: "https://www.oregonmetro.gov/apply-contractors-business-license"
  - name: Gresham
    topic: permits
    url: "https://www.greshamoregon.gov/services/building-permits-and-inspections/"
  - name: Gresham
    topic: licenses
    url: "https://www.greshamoregon.gov/business-licenses/"
  - name: Fairview
    topic: permits
    url: "https://fairvieworegon.gov/96/Building-Services"
  - name: Troutdale
    topic: permits
    url: "https://www.troutdaleoregon.gov/268/Building-Division"
  - name: Wood Village
    topic: permits
    url: "https://www.woodvillageor.gov/services/permits-inspections/"
todo:
  - Review PortlandMaps and Portland Open GeoData terms of use and robots.txt before enabling the Portland BDS_Permit FeatureServer/22 API scraper
  - Check whether Gresham and Multnomah County Tyler EnerGov portals expose JSON search endpoints and review terms of use before enabling scrapers
  - Check whether Wood Village's Cloudpermit portal adds an unauthenticated public permit lookup (currently login-gated)
resources:
  - name: PortlandMaps
    url: https://www.portlandmaps.com/
    description: Look up property details, zoning, historic permits, and building permit records across Portland and Multnomah County.
  - name: Portland Open GeoData Portal
    url: https://gis-pdx.opendata.arcgis.com/
    description: Download City of Portland GIS and building permit datasets in CSV, GeoJSON, and shapefile formats or access ArcGIS REST services.
  - name: GreshamMap historical permits (2005–2020)
    url: https://gis.greshamoregon.gov/GreshamMap/
    description: Interactive GIS map for searching City of Gresham building permits and land use applications issued between 2005 and 2020.
  - name: Multnomah County zoning plan review
    url: https://multco.us/info/submitting-building-plan-zoning-review
    description: Guidance and portal access for submitting building plans for county zoning compliance review in unincorporated Multnomah County.
  - name: Oregon ePermitting portal
    url: https://aca-oregon.accela.com/oregon/
    description: Statewide Accela portal used by Fairview and Troutdale for online building permit applications, public permit searches, and inspections.
photos:
  - file: ./photo-1.jpg
    alt: "Portland, Oregon skyline from the Ross Island Bridge"
    author: "Visitor7"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Portland,_Oregon_skyline_from_the_Ross_Island_Bridge.jpg"
  - file: ./photo-2.jpg
    alt: "Lobby of new Multnomah County Central Courthouse from 2nd floor Oct 2020"
    author: "Steve Morgan"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Lobby_of_new_Multnomah_County_Central_Courthouse_from_2nd_floor_Oct_2020.jpg"
  - file: ./photo-3.jpg
    alt: "The Multnomah County Courthouse in Downtown Portland."
    author: "Gary Halvorson, Oregon State Archives"
    license: "CC BY 4.0"
    license_url: "https://creativecommons.org/licenses/by/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Multnomah_County_Courthouse,_Portland_-_DPLA_-_b807419591047512de7e4b8ebc726ba1.jpg"
---

Oregon preempts local contractor trade licensing under ORS 701.325(6), so contractors in Multnomah County are licensed at the state level by the Construction Contractors Board (CCB), Building Codes Division (BCD), and Landscape Contractors Board (LCB). Neither Multnomah County nor its cities issue separate local trade licenses, though contractors must register with the City of Portland Revenue Division for City of Portland and Multnomah County business taxes and hold either a city business license or Metro's Regional Contractor's Business License when working in Gresham, Troutdale, Fairview, or Wood Village.

Because local business tax and Metro license records are not published as public rosters, verify contractor credentials through Oregon's state CCB, BCD, and LCB lookups. Building permits are administered by each city, with Portland Permitting & Development and the City of Gresham also issuing structural building permits for unincorporated Multnomah County after county zoning review. Portland publishes more than 1.48 million permit records via the PortlandMaps ArcGIS REST API and Advanced Permit Search, Gresham and Multnomah County Land Use Planning provide unauthenticated Tyler EnerGov permit portals, Fairview and Troutdale use the statewide Oregon ePermitting portal, and Wood Village uses a login-gated Cloudpermit system.
