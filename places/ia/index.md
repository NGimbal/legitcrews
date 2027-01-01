---
place: Iowa
kind: state
county: null
wikipedia: https://en.wikipedia.org/wiki/Iowa
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Iowa%20landscape
status: confirmed
researched: 2026-12-29
reviewed: false
rules:
  - trades: [contractor, general, roofing, home-improvement, construction-trades]
    url: "https://www.legis.iowa.gov/docs/code/91C.pdf"
    note: "Iowa Code Chapter 91C requires every construction contractor and subcontractor earning at least $2,000 a year from construction to register annually with DIAL ($50 fee). People earning under $2,000 a year or working only on their own property are exempt. Out-of-state contractors must file a $25,000 surety bond."
  - trades: [electrical]
    url: "https://www.legis.iowa.gov/docs/code/103.pdf"
    note: "Iowa Code Chapter 103 requires state licensing from the Electrical Examining Board for electrical contractors, residential electrical contractors, masters, journeymen, residential electricians, and apprentices. Under section 103.22, a homeowner may wire an existing single-family homestead residence without a license, but not new construction."
  - trades: [plumbing, hvac, gas]
    url: "https://www.legis.iowa.gov/docs/code/2026/105.17.pdf"
    note: "Iowa Code Chapter 105 requires Plumbing and Mechanical Systems Board licenses for plumbing, HVAC, refrigeration, sheet metal, hydronic, and medical gas contractors and technicians. Section 105.17 preempts local licensing for these trades, though cities and counties still handle permits and inspections. Under section 105.11, homeowners may work on an existing single-family homestead residence, but not new construction."
  - trades: [fire-protection, low-voltage]
    url: "https://dial.iowa.gov/licenses/alarms-fire/fire-protection-system-licensing"
    note: "Iowa Code Chapters 100C and 100D require DIAL licensing for fire extinguishing system contractors, fire protection system installers, and alarm system contractors and technicians. Under section 100D.12, cities and counties may not impose additional licensing on state-licensed fire protection installers."
  - trades: [registered-installer]
    url: "https://dial.iowa.gov/licenses/building/manufactured"
    note: "Under Iowa Code Chapter 103A and 481 IAC Chapter 325, DIAL licenses manufactured home installers, retailers, and manufacturers, and approves modular structure manufacturers."
  - trades: [general, contractor]
    url: "https://www.legis.iowa.gov/docs/code/2026/103A.20.pdf"
    note: "Iowa Code section 103A.20 bars any building official from issuing a building permit to a contractor who is required to hold a Chapter 91C contractor registration and does not have one."
todo:
  - Capture the direct CSV and API download URLs for Iowa Data Hub dataset 1052 (Active Iowa Construction Contractor Registrations)
  - Confirm whether Iowa Data Hub or DIAL publishes bulk downloads for electrical, plumbing and mechanical, or fire protection licensees
  - Research local building permit portals, grandfathered local electrical inspection programs, and local contractor registration or bonding rules for Des Moines (Polk County), Cedar Rapids (Linn County), Davenport (Scott County), Sioux City (Woodbury County), Iowa City (Johnson County), Waterloo (Black Hawk County), Ames (Story County), and Council Bluffs (Pottawattamie County)
resources:
  - name: Workers' compensation coverage verification
    url: https://dial.iowa.gov/hearings/workers-comp/compliance/reporting/verification
    description: Verify an Iowa employer's workers' compensation policy through the NCCI database or check the Iowa Insurance Division list of self-insured employers.
  - name: File a complaint
    url: https://dial.iowa.gov/i-need/complaints
    description: Report unlicensed work or file a complaint against a contractor, electrician, plumber, or mechanical licensee with DIAL.
  - name: Board disciplinary actions
    url: https://dial.iowa.gov/i-need/board-actions
    description: Review public disciplinary orders and actions issued by DIAL licensing boards.
  - name: Building Code Plan Review
    url: https://dial.iowa.gov/licenses/building/plan-review
    description: Check when DIAL reviews construction, fire alarm, and sprinkler plans and which Iowa cities and counties enforce local building and fire codes.
  - name: Electrical Permits & Inspections
    url: https://dial.iowa.gov/licenses/building/electrical-permits-inspections
    description: State electrical permit rules, fee schedule, and links to the online permitting and inspection system.
photos:
  - file: ./photo-1.jpg
    alt: "The Davenport Skybridge in downtown Davenport, Iowa ."
    author: "davidwilson1949"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:20210925_68_Davenport,_Iowa_-_51829341273.jpg"
  - file: ./photo-2.jpg
    alt: "DeSoto lake at DeSoto National Wildlife Refuge"
    author: "I took this image on 6.24.2007"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Desoto_Lake1.jpg"
  - file: ./photo-3.jpg
    alt: "Ethanol plant under construction, Butler County ."
    author: "Bill Whittaker ( talk"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Ethanol_butler_co_iowa.jpg"
---

Iowa regulates construction contractors and major mechanical trades at the state level through the Department of Inspections, Appeals, and Licensing (DIAL). Any construction contractor or subcontractor earning at least $2,000 a year from construction work must register annually with DIAL, and out-of-state contractors must post a $25,000 surety bond. Iowa does not issue a general contractor competency license, but it licenses electricians through the Electrical Examining Board, plumbers and HVAC, refrigeration, hydronic, and sheet metal contractors through the Plumbing and Mechanical Systems Board, fire protection and alarm system contractors, and manufactured home installers. There is no single unified lookup for every trade; DIAL publishes a weekly open dataset of active construction contractor registrations on Iowa Data Hub alongside separate public search portals for contractor registrations, electrical licenses, plumbing and mechanical licenses, and fire, alarm, and manufactured housing credentials.

State law preempts local trade licensing for electricians, plumbers, HVAC and mechanical contractors, and fire protection installers, though some cities still require local business registration or surety bonds for general contractors and right-of-way work. Building and plumbing permits are issued locally by cities and counties, while DIAL issues electrical permits outside cities that run grandfathered local electrical inspection programs and reviews building plans for state-owned, state-funded, healthcare, and certain institutional projects. Pick a county or city page to check local permit portals and any municipal contractor registration or bonding rules.
