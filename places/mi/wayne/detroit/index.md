---
place: Detroit
kind: city
county: Wayne
wikipedia: https://en.wikipedia.org/wiki/Detroit
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Detroit%2C%20Michigan
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: mi
rules:
  - trades: [electrical, low-voltage]
    url: "https://detroitmi.gov/departments/buildings-safety-engineering-and-environmental-department-bseed/bseed-divisions/construction-inspection/electrical-inspection-team/electrical-1"
    note: "Under Detroit Municipal Code Electrical Code Article III Sec. 80.50 and MCL 339.5733, BSEED and the Board of Electrical Examiners examine and license Detroit-based electrical contractors, master electricians, and journeyman electricians, and register electrical and fire alarm apprentices. Detroit electrical licenses are reciprocally valid statewide; electrical, fire alarm, and sign specialty contractors based outside Detroit must hold a Michigan (or Grand Rapids) license and register annually with BSEED before pulling permits."
  - trades: [construction-trades, contractor, hvac]
    url: "https://detroitmi.gov/departments/buildings-safety-engineering-and-environmental-department-bseed/bseed-divisions/construction-inspection/bseed-contractor-license-application"
    note: "BSEED's Construction Division examines and issues local licenses for Class A, B, and C wrecking (demolition) contractors, boiler and refrigeration operators/contractors, elevator operators/journeymen/contractors, awning erectors, sign erectors, steeplejacks, welders, and window washers."
  - trades: [general, home-improvement, plumbing, hvac, electrical, contractor]
    url: "https://detroitmi.gov/departments/buildings-safety-engineering-and-environmental-department-bseed/building-permits"
    note: "State-licensed residential builders, maintenance and alteration contractors, plumbers, mechanical contractors, and out-of-city electrical contractors must register their state licenses with BSEED and renew annually before pulling permits in Detroit. Commercial-only general contractors do not require a state or city builder's license, though applicable trade permits and sealed architectural plans are required."
todo:
  - Review Detroit Open Data Portal terms of use for the BSEED ArcGIS FeatureServer permit layers
  - Confirm whether BSEED eLAPS license search exposes license status and expiration dates for all local trade license types without login
offices:
  - name: Detroit BSEED Construction Inspection (Licensing & Testing)
    topic: licenses
    url: "https://detroitmi.gov/departments/buildings-safety-engineering-and-environmental-department-bseed/bseed-divisions/construction-inspection/bseed-contractor-license-application"
  - name: Detroit Board of Electrical Examiners
    topic: licenses
    url: "https://detroitmi.gov/government/boards/board-electrical-examiners"
  - name: Detroit BSEED Building Permits
    topic: permits
    url: "https://detroitmi.gov/departments/buildings-safety-engineering-and-environmental-department-bseed/building-permits"
  - name: Detroit BSEED Trade Permits
    topic: permits
    url: "https://detroitmi.gov/departments/buildings-safety-engineering-and-environmental-department-bseed/trade-permits"
resources:
  - name: BSEED Connect (eLAPS)
    url: https://detroit-prod.accela.com/portal/core/index
    description: Online portal for applying for building permits, trade permits, and trade licenses, checking transaction status, and paying BSEED fees (account login required).
  - name: BSEED Construction Fee Schedule
    url: https://detroitmi.gov/document/bseed-construction-fee-schedule
    description: Official BSEED fee schedule for trade licenses, contractor registrations, examinations, and building and trade permits.
  - name: Detroit Open Data Portal — Building Permits Dashboard
    url: https://data.detroitmi.gov/apps/c565573e944f48d7a79098512c356b5f
    description: Interactive map and dashboard of BSEED building permits issued across Detroit.
  - name: BSEED Online Permitting and Licensing Help
    url: https://detroitmi.gov/departments/buildings-safety-engineering-and-environmental-department-bseed/business-licensing-and-permitting/online-permitting-and-licensing-system-help
    description: Troubleshooting guide for eLAPS (Accela) license verification, permit applications, and inspection scheduling.
photos:
  - file: ./photo-1.jpg
    alt: "Detroit Skyline from Windsor 2025-09-01"
    author: "TheWxResearcher"
    license: "CC0"
    license_url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    source_url: "https://commons.wikimedia.org/wiki/File:Detroit_Skyline_from_Windsor_2025-09-01.jpg"
  - file: ./photo-2.jpg
    alt: "Ambassador and Gordie Howe Bridges from the Detroit River, Windsor, Ontario, 2025-07-27"
    author: "Chris Woodrich"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Ambassador_Bridge_from_the_Detroit_River,_Windsor,_Ontario,_2025-07-27_01.jpg"
  - file: ./photo-3.jpg
    alt: "Comerica Park, Home of the Detroit Tigers Baseball Team"
    author: "Ngooding1"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Comerica_Park,_Home_of_the_Detroit_Tigers_Baseball_Team.jpg"
---

Detroit's Buildings, Safety Engineering, and Environmental Department (BSEED) handles local contractor licensing, trade registration, and permitting alongside Michigan's state licensing system. Under Michigan's grandfathered municipal electrical authority (MCL 339.5733), Detroit's Board of Electrical Examiners tests and licenses Detroit-based electrical contractors, master electricians, and journeyman electricians, while BSEED also examines and licenses wrecking (demolition), boiler and refrigeration, elevator, sign erector, awning erector, steeplejack, welder, and window washer trades. State-licensed residential builders, plumbers, mechanical contractors, and out-of-city electrical contractors do not take a second city trade exam, but they must register their licenses with BSEED and renew annually before pulling permits.

You can verify Detroit trade licenses and local contractor registrations without logging in through the Licenses tab of Detroit's Accela Citizen Access portal (eLAPS), though BSEED does not publish a bulk open-data download of contractor licenses. For permit history, the Detroit Open Data Portal publishes daily-updated ArcGIS REST APIs and downloads for BSEED Building Permits, Trades Permits (which include contractor business names and addresses for electrical, mechanical, plumbing, boiler, elevator, fire alarm, and generator permits), and Demolition Permits (which include the demolition contractor name).
