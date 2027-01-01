---
place: Omaha
kind: city
county: Douglas
wikipedia: https://en.wikipedia.org/wiki/Omaha,_Nebraska
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Omaha%2C%20Nebraska
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: ne
rules:
  - trades: [contractor, general, home-improvement, roofing, construction-trades]
    url: "https://planning.omaha.gov/licensing-information/"
    note: "The City of Omaha Planning Department's Building and Development Division (Permits and Inspections) licenses building contractors in five classes under Chapter 43: Class A (all commercial and residential work), Class B (commercial up to four stories and residential), Class C (residential home and duplex builders), Class D (residential remodeling, renewal or reciprocal only) and Class E (residential roofing, siding, windows and decks, no exam required), plus Master and Journeyman Sign Erectors. All building contractors must carry a $10,000 bond, general liability insurance ($1,000,000 for Classes A/B and Master Sign Erectors, $500,000 for Class C, $300,000 for Classes D/E) and complete nine continuing education hours for renewal."
  - trades: [electrical]
    url: "https://planning.omaha.gov/licensing-information/"
    note: "Under Omaha Municipal Code Chapter 44, Master Electricians/Electrical Contractors, Journeyman Electricians and Residential Journeyman Electricians must hold a current Nebraska State Electrical Division license and also register locally with the City of Omaha. Bonded Master Electricians must maintain a $12,500 city bond. Apprentice electricians register annually with the city without a state license and must work under a licensed journeyman. Omaha operates its own electrical inspection program."
  - trades: [hvac, gas]
    url: "https://planning.omaha.gov/licensing-information/"
    note: "Under Chapter 40, Omaha licenses Air Conditioning/Air Distribution (ACAD) Masters, Journeymen and Apprentices as well as Mechanical Steamfitters (Master and Journeyman), Oil Burner and Oil Tank Installers, LPG Tank Installers and Stationary Engineers. Master ACAD and Master Steamfitter licensees must carry a $10,000 bond and $300,000 general liability insurance; Master and Journeyman licenses expire December 31 of odd years and ACAD renewals require eight continuing education hours."
  - trades: [plumbing, fire-protection, landscaping]
    url: "https://planning.omaha.gov/licensing-information/"
    note: "Under Omaha Municipal Code Chapter 49, the city licenses Master, Journeyman and Apprentice Plumbers, Lawn Sprinkler Contractors and Installers, Water Conditioning Contractors and Installers, Sewer Layers and Sewer & Drain Cleaners, and requires $0 local registration for Fire Suppression and Street Excavation contractors. Master Plumbers, Lawn Sprinkler Contractors and Water Conditioning Contractors must carry a $10,000 bond and $1,000,000 general liability insurance."
offices:
  - name: Omaha Planning Department — Building and Development Division
    topic: licenses
    url: "https://planning.omaha.gov/licensing-information/"
  - name: Omaha Planning Department — Building and Development Division
    topic: permits
    url: "https://planning.omaha.gov/building-and-development-division/"
todo:
  - Test the Accela List of Licenses report (reportID=439) in a browser to capture Trade(s) and License Type(s) dropdown values and confirm export formats
  - Test the Accela City of Omaha License Search report (reportID=1998) with wildcard (%) inputs to confirm whether it returns a full active license roster
  - Check whether the City of Omaha or DOGIS launches a replacement open-data building permits feed after CivicData.com retires at the end of 2026
resources:
  - name: Omaha Permits (Accela Citizen Access)
    url: https://aca-prod.accela.com/OMAHA/Default.aspx
    description: Official online portal to search city contractor licenses and building permits, apply for permits and schedule inspections.
  - name: Permit jurisdiction lookup
    url: https://planning.omaha.gov/find-who-issues-permits-map-for-building-dev/
    description: Interactive GIS map ("What Agency Do I Pull a Permit With?") to verify whether an address is under City of Omaha or Douglas County jurisdiction.
  - name: Find My Inspector
    url: https://planning.omaha.gov/find-my-inspector-map-for-building-dev/
    description: Interactive map to look up the assigned Omaha building and trade inspectors for an address.
  - name: Demolition Tracker
    url: https://planning.omaha.gov/demolition-tracker-map-for-building-dev/
    description: Interactive GIS map tracking demolition permits and activity in Omaha.
  - name: Permit fee schedules
    url: https://planning.omaha.gov/permit-fees/
    description: Official fee tables for building, sign, electrical, plumbing, mechanical, refrigeration, steamfitting and fire protection permits.
  - name: Current codes and amendments
    url: https://planning.omaha.gov/codes-amendments/
    description: Adopted Omaha building, residential, plumbing, mechanical, electrical and fire codes with local amendments.
photos:
  - file: ./photo-1.jpg
    alt: "Aerial view of downtown Omaha, Nebraska, the state’s largest city, with a population of 486,051 on the Missouri River."
    author: "Quintin Soloviev"
    license: "CC BY 4.0"
    license_url: "https://creativecommons.org/licenses/by/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Omaha,_Nebraska.jpg"
  - file: ./photo-2.jpg
    alt: "TD Ameritrade Park Omaha"
    author: "Collinulness"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Inside_TD_Ameritrade_Park_Omaha.jpg"
  - file: ./photo-3.jpg
    alt: "Desert Dome at the Henry Doorly Zoo and Aquarium"
    author: "Collinulness"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Desert_Dome_Omaha_Zoo.jpg"
---

Omaha licenses and registers building and trade contractors locally through the Planning Department's Building and Development Division (Permits and Inspections). Anyone performing construction work for hire that requires a building permit needs a city Building Contractor license (Classes A through E, covering commercial, residential, remodeling and Class E roofing, siding, windows and decks), and the city also issues local licenses for plumbers, lawn sprinkler and water conditioning contractors, sewer layers, ACAD/HVAC contractors, steamfitters and sign erectors. Local credentials apply on top of Nebraska's statewide Department of Labor contractor registration; electricians must hold a Nebraska State Electrical Division license and register it with the city, and fire suppression contractors must hold a State Fire Marshal certificate alongside local registration.

You can verify active city contractor licenses and search building, electrical, plumbing and mechanical permits without logging in through Omaha's Accela Citizen Access portal (OmahaPermits.com), which also hosts parameterized license search and license list reports. Omaha does not currently publish a live open-data bulk download for contractor licenses or building permits—its legacy CivicData.com permit CSVs reached end-of-life in June 2026 and are scheduled for removal after December 31, 2026, so Accela is the primary public lookup.
