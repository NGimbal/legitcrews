---
place: Austin
kind: city
county: Travis
wikipedia: https://en.wikipedia.org/wiki/Austin,_Texas
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Austin%2C%20Texas
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: tx
rules:
  - trades: [general, contractor, home-improvement]
    url: "https://www.austintexas.gov/development-services/contractor-registration"
    note: "Texas does not license general contractors at the state level, but Austin Development Services (Building and Trade Contractor Services) requires any general contractor—or homeowner acting as general contractor—assigned to a building permit to hold an Austin Build + Connect (AB+C) account and register once with a Letter of Authorization. No annual renewal is required unless company, address or agent details change."
  - trades: [electrical, hvac, plumbing, gas, landscaping, fire-protection]
    url: "https://www.austintexas.gov/development-services/contractor-registration"
    note: "Mechanical, electrical, plumbing and irrigation trade contractors must hold an active Texas state license (TDLR, TSBPE or TCEQ; fire line contractors through the State Fire Marshal's Office) and register with Austin Building and Trade Contractor Services before pulling or activating trade permits. Trade contractors must update their City registration annually and whenever their state license or insurance changes."
  - trades: [public-work, contractor]
    url: "https://www.austintexas.gov/transportation-public-works/right-way-contractors"
    note: "Austin Transportation and Public Works requires a local Right-of-Way (ROW) Contractor License, proof of insurance, a $10,000 surety bond, a Resolution of Authority and an Authorized Agent Form for driveway/sidewalk and excavation permits in the public right-of-way. Licenses stay active until the bond or insurance on file expires."
  - trades: [electrical, hvac, plumbing]
    url: "https://www.austintexas.gov/development-services/homeowners-permit"
    note: "Under Land Development Code § 25-11-36, a homeowner with a homestead exemption on their principal residence may obtain a Homestead Permit to perform mechanical, electrical or plumbing work without a state license, excluding main electric service, refrigerant work on ducted HVAC, LP-gas plumbing and auxiliary water systems."
todo:
  - Review the City of Austin Open Data Terms of Use before enabling automated Socrata ingestion
  - Check periodically whether Austin Development Services publishes a standalone open-data list of BTCS-registered general and trade contractors
offices:
  - name: Austin Development Services — Contractor Registration
    topic: licenses
    url: "https://www.austintexas.gov/development-services/contractor-registration"
  - name: Austin Transportation and Public Works — Right-of-Way Contractors
    topic: licenses
    url: "https://www.austintexas.gov/transportation-public-works/right-way-contractors"
  - name: Austin Development Services — Building and Trade Contractor Services
    topic: permits
    url: "https://www.austintexas.gov/development-services/building-and-trade-contractor-services"
resources:
  - name: Austin Build + Connect (AB+C) Public Search
    url: https://abc.austintexas.gov/citizenportal/app/public-search
    description: Search City of Austin building and trade permits, plan review cases and inspection histories without logging in.
  - name: City of Austin Development Tracker
    url: https://developmenttracker.austintexas.gov/
    description: Track active development and sign up for permit alerts by location or criteria.
  - name: How to Select a Contractor (Austin DSD)
    url: https://www.austintexas.gov/development-services/how-select-contractor
    description: City guidance on verifying state trade licenses, checking active permits and reviewing inspection records.
  - name: Work Exempt from Building Permits
    url: https://www.austintexas.gov/development-services/work-exempt-building-permits
    description: Lists minor residential and commercial repairs that do not require an Austin building permit.
photos:
  - file: ./photo-1.jpg
    alt: "The skyline of Austin, the capital city of Texas. With a population of 961,855, it's the 13th-most populous city in"
    author: "Quintin Soloviev"
    license: "CC BY 4.0"
    license_url: "https://creativecommons.org/licenses/by/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Skyline_of_Austin,_Texas_(cropped).jpg"
  - file: ./photo-2.jpg
    alt: "Skyline of Austin, Texas from Zilker Metropolitan Park"
    author: "Mwyzykowski0821"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Austin-skyline.jpg"
  - file: ./photo-3.jpg
    alt: "City Hall of Austin, Texas since 2006"
    author: "WhisperToMe"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:AustinTXCityHall.JPG"
---

Austin registers contractors locally through Austin Development Services (Building and Trade Contractor Services) and licenses right-of-way contractors through Austin Transportation and Public Works. Texas does not license general contractors at the state level, so Austin requires any general contractor pulling or activating a building permit to register once with the city and maintain an Austin Build + Connect (AB+C) account. Electricians, plumbers, mechanical (HVAC) contractors, landscape irrigators and fire line contractors must hold their Texas state licenses and register with the city before pulling trade permits, updating their city registration each year when state credentials or insurance renew. Contractors doing driveway, sidewalk or excavation work in the public right-of-way need a separate City of Austin Right-of-Way Contractor License backed by insurance and a $10,000 surety bond.

Austin does not publish a standalone public directory of BTCS-registered general or trade contractors, so verify state trade licenses directly with Texas agencies and check permit assignments through Austin Build + Connect (AB+C) Public Search. For bulk or programmatic lookups, the city's open data portal (data.austintexas.gov) updates daily with the Issued Construction Permits dataset (`3syk-w9eu`, covering building, electrical, mechanical, plumbing and driveway/sidewalk permits with contractor names and trades) and the Active Right-of-Way Contractor License Holders dataset (`8d92-wsiw`).
