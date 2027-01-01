---
place: Northampton County
kind: county
county: Northampton
wikipedia: https://en.wikipedia.org/wiki/Northampton_County,_Pennsylvania
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Northampton%20County%2C%20Pennsylvania
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: pa
rules:
  - trades: [general, contractor, electrical, plumbing, hvac, gas, roofing, fire-protection, construction-trades]
    url: "https://ecode360.com/9643304"
    note: "City of Easton Code Chapter 422 requires examination-based local contractor licenses (75% passing score, annual December reregistration) and a City Business License for general, building, plumbing, electrical, mechanical/fuel gas, roofing, masonry, framing/wallcovering, insulation, fire alarm, and fire suppression contractors. Contractors licensed in other Pennsylvania first-, second-, or third-class cities or holding a state license may register without examination by paying the certificate and business license fees. Only licensed contractors may pull permits for new construction or work on buildings other than one- and two-family dwellings."
  - trades: [electrical]
    url: "https://www.bethlehem-pa.gov/CityOfBethlehem/media/Ordinance-PDFs/ARTICLE1703.pdf?ext=.pdf"
    note: "City of Bethlehem Article 1703 requires electrical contractors to hold a City of Bethlehem Master Electrician's License (via ICC examination) or a reciprocal license (currently Allentown and Reading only), along with a City Business/Mercantile License and proof of workers' compensation insurance or notarized exemption."
  - trades: [plumbing]
    url: "https://www.bethlehem-pa.gov/CityOfBethlehem/media/Ordinance-PDFs/ARTICLE1705.pdf?ext=.pdf"
    note: "City of Bethlehem Article 1705 requires plumbing contractors to hold a City of Bethlehem Master Plumber's License (via ICC examination) or a valid Master Plumber's License from a qualifying Pennsylvania third-class city or greater, along with a City Business/Mercantile License and workers' compensation documentation."
offices:
  - name: Easton
    topic: licenses
    url: "https://ecode360.com/9643304"
  - name: City of Easton Planning and Codes
    topic: permits
    url: "https://www.easton-pa.com/171/Permit-Information-Resources"
  - name: City of Bethlehem Code Enforcement
    topic: licenses
    url: "https://www.bethlehem-pa.gov/community-economic-development/code-enforcement/contractor-information/"
  - name: City of Bethlehem Code Enforcement
    topic: permits
    url: "https://www.bethlehem-pa.gov/community-economic-development/code-enforcement/permit-information/"
  - name: Bethlehem Township Community Development
    topic: permits
    url: "https://bethlehemtownship.org/perm_about"
  - name: Palmer Township Building Codes and Permits
    topic: permits
    url: "https://palmertwp.com/codes-about.html"
  - name: Forks Township Building and Zoning
    topic: permits
    url: "https://forkstownship.org/160/Building-Zoning"
  - name: Pen Argyl
    topic: permits
    url: "https://ecode360.com/11583535"
todo:
  - Review OpenGov Terms of Use and test whether Cloudflare Turnstile or reCAPTCHA blocks automated queries on Easton's OpenGov public search portal (eastonpa.portal.opengov.com/search)
  - Verify whether Easton's OpenGov public permit and contractor license records expose contractor names, license numbers, and expiration dates via the search GraphQL endpoint
  - Check whether the City of Bethlehem publishes a public online roster of licensed Master Electricians and Master Plumbers or launches an online permit portal after completing its permit file digitization
  - Check whether Bethlehem Township's SmartGov portal enables public permit search or public reports without login
resources:
  - name: Northampton County GIS Interactive Maps
    url: https://norcopa.gov/map-page
    description: County GIS hub with the Interactive Tax Parcel Map and Interactive Municipal Map to confirm which of Northampton County's 38 municipalities governs a parcel.
  - name: Northampton County GIS Division
    url: https://norcopa.gov/gis
    description: County Geographic Information Services department for property mapping, parcel data, and subdivision mapping rules.
  - name: City of Bethlehem Open Data Portal
    url: https://maps-bethlehem-pa.opendata.arcgis.com/datasets
    description: ArcGIS Hub portal with City of Bethlehem zoning, historic district, and municipal GIS layers.
  - name: City of Easton OpenGov Storefront
    url: https://eastonpa.portal.opengov.com/
    description: Online portal for City of Easton contractor license applications, UCC building/trade permits, inspection scheduling, and public record search.
photos:
  - file: ./photo-1.jpg
    alt: "Northampton County, Pennsylvania, Courthouse 1905"
    author: "Unknown author Unknown author"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Northampton_County,_Pennsylvania,_Courthouse_1905.jpg"
  - file: ./photo-2.jpg
    alt: "Delaware River view from Forks PA looking north"
    author: "Tomwsulcer"
    license: "CC0"
    license_url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    source_url: "https://commons.wikimedia.org/wiki/File:Delaware_River_view_from_Forks_PA_looking_north.jpg"
  - file: ./photo-3.jpg
    alt: "Allen Township, Northampton County."
    author: "Nicholas"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Allen_Twp_Valley_View.jpg"
---

Northampton County government does not license construction contractors or issue building permits; instead, oversight is divided between the Commonwealth of Pennsylvania and the county's 38 municipalities (the cities of Bethlehem and Easton, 19 boroughs, and 17 townships). Statewide, residential home improvement contractors doing $5,000 or more per year must register with the Pennsylvania Office of Attorney General under the Home Improvement Consumer Protection Act (HICPA), which preempts local home improvement registration fees. Local trade licensing still applies in the county's two cities: Easton licenses general, building, electrical, plumbing, mechanical/fuel gas, roofing, masonry, framing, insulation, fire alarm, and fire suppression contractors under Chapter 422, while Bethlehem requires local or reciprocal Master Electrician and Master Plumber licenses under Articles 1703 and 1705. Most townships and boroughs—including Bethlehem Township, Palmer Township, Forks Township, and Pen Argyl—enforce the Pennsylvania Uniform Construction Code locally or through third-party agencies and require only state HICPA registration, proof of workers' compensation insurance, and (in municipalities like Palmer Township) a local business privilege license.

There is no countywide database for local contractor licenses or building permits. For the City of Easton, both contractor licenses and UCC building, electrical, plumbing, and mechanical permits can be searched publicly without logging in on Easton's OpenGov portal. For the City of Bethlehem, active Master Electrician and Master Plumber licenses must be verified by calling the Bureau of Code Enforcement, while issued building, mechanical, plumbing, and electrical permits are published as monthly PDF activity reports dating back to 2011 (listing permit numbers, dates, owners, parcels, and addresses, though not contractor names). Bethlehem Township operates a Granicus SmartGov portal that currently requires an account login to view applications, and most other townships and boroughs process permits through paper forms, office drop-off, or third-party inspection agencies such as SFM Consulting and Barry Isett & Associates.
