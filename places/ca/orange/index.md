---
place: Orange County
kind: county
county: Orange
wikipedia: https://en.wikipedia.org/wiki/Orange_County,_California
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Orange%20County%2C%20California
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: ca
rules: []
offices:
  - name: Orange County (unincorporated)
    topic: permits
    url: "https://pwds.oc.gov/service-areas/oc-development-services/building-safety/building-grading-information/building-permit"
  - name: Anaheim
    topic: permits
    url: "https://aca-prod.accela.com/ANAHEIM/Default.aspx"
  - name: Santa Ana
    topic: permits
    url: "https://santa-ana.gov/accela-launch-going-paperless/"
  - name: Irvine
    topic: permits
    url: "https://cityofirvine.gov/building-permits-and-inspections"
  - name: Huntington Beach
    topic: permits
    url: "https://aca-prod.accela.com/cohb/Default.aspx"
  - name: Garden Grove
    topic: permits
    url: "https://ggcity.org/index.php/building-and-safety"
  - name: Costa Mesa
    topic: permits
    url: "https://costamesaca.gov/government/departments-and-divisions/community-development/building-safety/permit-types-submittal-requirements/building-permits"
  - name: Newport Beach
    topic: permits
    url: "https://css.newportbeachca.gov/EnerGov_Prod/SelfService#/home"
  - name: Fountain Valley
    topic: permits
    url: "https://fountainvalley.gov/393/Building-Division"
  - name: La Habra
    topic: permits
    url: "https://lahabraca.gov/205/Building-Safety"
  - name: Laguna Woods
    topic: permits
    url: "https://www.lagunawoods.gov/building-permitting/"
  - name: San Clemente
    topic: permits
    url: "https://www.sanclemente.gov/248/Building-Services"
  - name: Seal Beach
    topic: permits
    url: "https://sealbeachca.gov/departments/community-development/building-safety/permit-contractors-license/"
todo:
  - "Review terms of use and robots.txt for Anaheim ArcGIS FeatureServer and Garden Grove annual permit tables before enabling automated scraping"
  - "Confirm whether unincorporated Orange County myOCeServices or Santa Ana Accela expose any unauthenticated permit search endpoints"
  - "Verify public search access and any WAF/bot-protection rules on Costa Mesa TESSA and La Habra EnerGov portals before scraping"
resources:
  - name: Orange County Open GIS Data Portal
    url: "https://data-ocpw.opendata.arcgis.com/"
    description: "OC Public Works ArcGIS Hub with county parcel, zoning, boundary, and infrastructure datasets."
  - name: Anaheim Open Data — Accela Building Permits
    url: "https://main-anaheim.opendata.arcgis.com/datasets/bc02b0c8c493471484c2fb93a0e71950_0"
    description: "City of Anaheim open-data landing page for the daily-updated Accela building permits GIS layer."
  - name: Newport Beach Active Building Permits Map
    url: "https://nbgis.newportbeachca.gov/gispub/Dashboards/BuildingPermitsDash.htm"
    description: "Interactive GIS dashboard displaying active building permits across Newport Beach."
  - name: OC Public Works Public Records Portal
    url: "https://orangecounty.nextrequest.com/"
    description: "Submit California Public Records Act requests for historical unincorporated Orange County building permit files."
photos:
  - file: ./photo-1.jpg
    alt: "North Laguna Aerial photo by D Ramey Logan alt"
    author: "Don Ramey Logan"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:North_Laguna_Aerial_photo_by_Don_Ramey_Logan.jpg_alt.jpg"
  - file: ./photo-2.jpg
    alt: "6505-Disneyland&Hotel"
    author: "Robert J. Boser EditorASC ( talk"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:6505-Disneyland%26Hotel.jpg"
  - file: ./photo-3.jpg
    alt: "IMAG0063"
    author: "Newcorp"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:IMAG0063.jpg"
---

California licenses contractors at the state level through the Contractors State License Board (CSLB), and state law (Business and Professions Code section 7032) bars Orange County and its 34 incorporated cities from issuing local trade licenses or setting separate contractor qualification rules. Contractors working in Orange County only need their state CSLB license, though individual cities—such as Seal Beach—often require a general local business license or business tax certificate before issuing a building permit.

Building permits, plan review, and inspections are handled locally by OC Development Services (OC Public Works) for unincorporated Orange County and by each city's own building division within city limits. You can look up state contractor licenses in the statewide CSLB registry, while building permit records are available through local municipal portals and open datasets—most notably Anaheim's daily-updated ArcGIS building permits API (over 193,000 records with contractor names), Garden Grove's public annual permit tables, and public Accela, Tyler EnerGov, and eTRAKiT portals in Huntington Beach, Newport Beach, Costa Mesa, San Clemente, Seal Beach, and La Habra. Unincorporated Orange County (myOCeServices) and Santa Ana (Accela) currently require an account login to access portal record tools.
