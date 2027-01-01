---
place: Delaware County
kind: county
county: Delaware
wikipedia: https://en.wikipedia.org/wiki/Delaware_County,_Pennsylvania
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Delaware%20County%2C%20Pennsylvania
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: pa
rules:
  - trades: [construction-trades, plumbing, hvac, contractor]
    url: "https://delcopa.gov/health/license-permits-inspections/sewage-water/licensed-contractors"
    note: "Under Delaware County Health Department Well Regulations (Chapter 500) and Solid and Liquid Waste Management Regulations (Chapter 504), the county licenses water well drillers, geothermal well contractors, pump installers (proficiency examination required) and liquid waste haulers countywide, and issues on-lot sewage and private water well permits."
  - trades: [general, electrical, plumbing, hvac, fire-protection, contractor]
    url: "https://www.chestercity.com/departments/public-safety/office-of-the-building-officials/"
    note: "Under City of Chester Code Chapter 199 (originally Article 1721), contractors must hold an annual city trade license ($120/year) for master/journeyman electrical, plumbing, mechanical, heating, A/C and refrigeration, or commercial contracting—plus a separate $150/year fire protection equipment contractor license and a Business Privilege/Mercantile Tax License—before obtaining building permits."
  - trades: [general, electrical, plumbing, hvac, roofing, landscaping, contractor]
    url: "https://ecode360.com/12161132"
    note: "Haverford Township Code Chapter 67 requires local township contractor licenses for general, plumbing, electrical and mechanical/HVAC contractors working in the township, along with a Certificate of Insurance naming Haverford Township as certificate holder and state PA HIC registration for residential home improvement work."
  - trades: [general, electrical, plumbing, hvac, fire-protection, contractor]
    url: "https://ecode360.com/9326498"
    note: "Springfield Township Code Chapter 31 requires general, mechanical, electrical, plumbing and fire prevention contractors to register with the township through its OpenGov portal before performing work, subject to Pennsylvania's HICPA preemption for residential home improvement contractors."
  - trades: [general, electrical, plumbing, hvac, contractor]
    url: "https://www.radnor.com/community/how-do-i/apply-for/construction-permits"
    note: "Radnor Township enforces the Pennsylvania Uniform Construction Code (Chapter 144A) through its Department of Community Development and requires all contractors performing construction or trade work to be licensed/registered with the township."
offices:
  - name: Delaware County Health Department (Well, Geothermal, Pump & Liquid Waste)
    topic: licenses
    url: "https://delcopa.gov/health/license-permits-inspections/sewage-water/licensed-contractors"
  - name: Delaware County Health Department (Sewage & Water)
    topic: permits
    url: "https://www.delcopa.gov/health/license-permits-inspections"
  - name: Upper Darby Township
    topic: permits
    url: "https://portal.upperdarby.org/"
  - name: Haverford Township
    topic: licenses
    url: "https://ecode360.com/12161132"
  - name: Haverford Township
    topic: permits
    url: "https://haverfordtownship.org/Building_and_Codes_Department.html"
  - name: Chester
    topic: licenses
    url: "https://ecode360.com/45944052"
  - name: Chester
    topic: permits
    url: "https://www.chestercity.com/departments/public-safety/office-of-the-building-officials/"
  - name: Radnor
    topic: permits
    url: "https://www.radnor.com/community/how-do-i/apply-for/construction-permits"
  - name: Springfield Township
    topic: licenses
    url: "https://ecode360.com/9326498"
  - name: Springfield Township
    topic: permits
    url: "https://springfielddelco.org/code-department"
  - name: Middletown Township
    topic: permits
    url: "https://middletowndelcopa.gov/planning"
  - name: Media Borough
    topic: permits
    url: "https://www.mediaborough.com/171/Permits"
  - name: Upper Chichester Township
    topic: permits
    url: "https://upperchi.org/departments/license-and-inspection"
  - name: Colwyn
    topic: licenses
    url: "https://ecode360.com/16017108"
  - name: Glenolden
    topic: licenses
    url: "https://ecode360.com/10760832"
  - name: Marcus Hook
    topic: permits
    url: "https://ecode360.com/13047278"
  - name: Trainer
    topic: permits
    url: "https://ecode360.com/15979304"
todo:
  - Review Delaware County website terms of use before enabling automated scraping of the three DCHD licensed contractor PDF rosters (welldrillers.pdf, geothermalcontractors.pdf, pumpinstallers.pdf) and check whether DCHD posts a live PDF for Licensed Liquid Waste Pumpers (link currently points back to the parent page)
  - Test Springfield Township's OpenGov / ViewPoint Cloud GraphQL endpoints (search.viewpointcloud.com/graphql and records.viewpointcloud.com/graphql) in a browser to document exact contractor registration and permit fields and check reCAPTCHA/Turnstile enforcement
  - Verify in a browser whether Haverford Township's TRAISR permit portal allows anonymous permit searches without logging in
  - Monitor Upper Darby Township's public portal (portal.upperdarby.org) for launch of its online Permits and Contractor Registration modules (currently marked Coming Soon)
  - Monitor Middletown Township's GovWell portal (app.govwell.com/middletown-township-pa) for any future public non-login permit or contractor lookup view
resources:
  - name: Delaware County Municipalities Directory
    url: https://delcopa.gov/towns
    description: Official directory of all 49 Delaware County townships, boroughs and the City of Chester to identify which local office issues building permits.
  - name: Delaware County GIS Open Data Hub
    url: https://delaware-county-pennsylvania-dcpd.hub.arcgis.com/
    description: Office of Data and Mapping Innovation portal for county GIS layers, municipal boundaries, zoning and land development maps.
  - name: Delaware County Municipal Zoning Map
    url: https://experience.arcgis.com/experience/db0a964bcb0b4cfdb7bae59385c67114/
    description: Interactive countywide zoning map covering all 49 Delaware County municipalities.
  - name: Delaware County Municipal Dashboard
    url: https://experience.arcgis.com/experience/75473abd4eeb45d1be79396d5851edec
    description: Interactive dashboard with links to municipal zoning ordinances, subdivision/land development ordinances and planning documents.
  - name: Delaware County Public Access Parcel Search
    url: https://delcopa.gov/planning/dev/findparcelinfo
    description: Planning Department guide linking to Delaware County's real estate assessment and parcel lookup system.
photos:
  - file: ./photo-1.jpg
    alt: "Delaware County Courthouse, viewed from the south, in Media, Pennsylvania"
    author: "Smallbones"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Media_PA_Delco_Courthouse_South.JPG"
  - file: ./photo-2.jpg
    alt: "Bartrams Bridge NRHP"
    author: "Smallbones"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Bartrams_Bridge_NRHP.JPG"
  - file: ./photo-3.jpg
    alt: "NewlinMill"
    author: "Smallbones at en.wikipedia"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:NewlinMill.JPG"
---

Pennsylvania registers residential home improvement contractors statewide through the Office of Attorney General under HICPA and bars municipalities from adding separate residential home improvement registrations after July 1, 2009, while leaving building permits and grandfathered trade licensing to local governments. Delaware County does not issue general building permits or general, electrical or plumbing contractor licenses countywide; all 49 municipalities enforce the Pennsylvania Uniform Construction Code locally. At the county level, the Delaware County Health Department licenses water well drillers, geothermal well contractors, pump installers and liquid waste haulers under Chapters 500 and 504 and issues on-lot sewage and private well permits. Across the county's major municipalities, local trade licensing and registration rules vary widely: the City of Chester issues annual trade licenses for electrical, plumbing, mechanical, heating, A/C, commercial and fire protection contractors, while Haverford, Springfield, Radnor, Middletown and several boroughs maintain local contractor license or registration requirements alongside proof of insurance and state PA HIC registration.

For county-licensed contractors, the Delaware County Health Department publishes direct-download PDF rosters for licensed well drillers, geothermal well installers and pump installers with license numbers (`WPG-*`), contact names, addresses and phone numbers. Municipal building permit and contractor lookup access is fragmented across local governments: Springfield Township provides public, no-login record search for both building permits and contractor registrations through its OpenGov portal, while Haverford Township uses TRAISR (login-gated for contractor registration), Middletown Township uses GovWell for electronic-only permits and contractor registrations, and Upper Darby Township offers a permit-number and street-number payment lookup while its broader online permit and contractor modules remain under development. Most other municipalities, including the City of Chester, Radnor Township, Media Borough and Upper Chichester Township, still handle permits and contractor registrations through downloadable forms and local code offices without public online search portals.
