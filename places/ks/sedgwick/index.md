---
place: Sedgwick County
kind: county
county: Sedgwick
wikipedia: https://en.wikipedia.org/wiki/Sedgwick_County,_Kansas
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Sedgwick%20County%2C%20Kansas
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: ks
rules:
  - trades: [general, contractor, roofing, fire-protection, construction-trades]
    url: "https://www.sedgwickcounty.org/mabcd/contractor-licensing/"
    note: "The Wichita-Sedgwick County Metropolitan Area Building and Construction Department (MABCD) licenses General Contractors (Class A, B, C, and D) and specialty building contractors including Roofing and/or Siding, Fire Sprinkler, Solar, Swimming Pool, Wrecking, Cell Tower, and NOC. Licenses require a qualified person with a 75%+ Kansas Standard ICC exam score, at least $300,000 in general liability insurance, workers' compensation and auto coverage (or notarized exemptions), and expire December 31 of even-numbered years. Roofing contractors must also hold a Kansas Attorney General roofing registration certificate."
  - trades: [electrical, plumbing, hvac, gas, fire-protection, registered-installer, construction-trades]
    url: "https://www.sedgwickcounty.org/mabcd/contractor-licensing/"
    note: "MABCD licenses trade contractors and certifies master and journeyman tradespeople for Electrical, Plumbing, Mechanical (HVAC), Gas Fitter, Sheet Metal, Refrigeration, Elevator, Fire Suppression, Drain Layer, Drain Cleaner, Lawn Irrigation, Handicap Accessibility, Solid Fuel, and Mobile Home Installer work. Trade contractor licenses expire December 31 of odd-numbered years, and MABCD does not reciprocate licenses from other jurisdictions."
  - trades: [general, contractor, electrical, plumbing, hvac, construction-trades]
    url: "https://www.sedgwickcounty.org/mabcd/codes-resolutions-ordinances/"
    note: "Licensing, permitting, and inspections in Wichita and unincorporated Sedgwick County are governed by the Wichita-Sedgwick County Unified Building and Trade Code (UBTC), adopting the 2024 IBC, 2024 IEBC, 2018 IRC, 2023 NEC, 2024 IMC, 2024 IFGC, and 2021 UPC with local amendments."
  - trades: [general, contractor, electrical, plumbing, hvac, roofing]
    url: "https://www.sedgwickcounty.org/mabcd/contracted-small-cities/"
    note: "Contractors working in MABCD-contracted small cities (Andale, Bentley, Cheney, Clearwater, Colwich, Garden Plain, Goddard, Maize, Mulvane, and Valley Center) must hold an active MABCD license, though permitting starts with each city (and Valley Center also requires its own city license). Independent cities such as Derby, Haysville, Bel Aire, Kechi, and Park City administer their own permitting and licensing."
offices:
  - name: Sedgwick County / Wichita (MABCD)
    topic: licenses
    url: "https://www.sedgwickcounty.org/mabcd/contractor-licensing/"
  - name: Sedgwick County / Wichita (MABCD)
    topic: permits
    url: "https://www.sedgwickcounty.org/mabcd/permits/"
  - name: Derby
    topic: permits
    url: "https://www.derbyks.gov/196/Building-Inspections-Codes"
  - name: Haysville
    topic: permits
    url: "https://www.haysvilleks.gov/permits-plans"
  - name: Valley Center
    topic: permits
    url: "https://www.valleycenterks.gov/departments/community_development/building_permits.php"
todo:
  - Check terms of use and rate limits for MABCD Reporting (ssc.sedgwickcounty.org/MabcdReporting/) before enabling automated scraping
  - Confirm whether MABCD Reporting Contractor search supports prefix or letter-by-letter enumeration to collect the complete active contractor roster
  - Evaluate adding separate city pages or sources for independent Sedgwick County cities that publish contractor rosters (Derby, Valley Center)
resources:
  - name: MABCD Online LookUp Portal
    url: https://mabcdportal.sedgwickcounty.org/Views/CDR/CDRLookUpMain.aspx
    description: Search MABCD contractor licenses, building permits, plan reviews, planning applications, and elevator or wastewater use permits.
  - name: MABCD Reporting inspection lookup
    url: https://ssc.sedgwickcounty.org/MabcdReporting/Inspection
    description: Search scheduled and completed MABCD building and trade inspections by date range, permit number, or address.
  - name: MABCD license and permit fee schedules
    url: https://www.sedgwickcounty.org/mabcd/fees/
    description: Official fee tables for MABCD general and trade contractor licenses (Table A) and building, electrical, mechanical, plumbing, and fire sprinkler permits.
  - name: MABCD adopted codes and UBTC
    url: https://www.sedgwickcounty.org/mabcd/codes-resolutions-ordinances/
    description: Full Wichita-Sedgwick County Unified Building and Trade Code (UBTC) and current adopted building, electrical, mechanical, and plumbing codes.
  - name: MABCD contracted small cities
    url: https://www.sedgwickcounty.org/mabcd/contracted-small-cities/
    description: Directory of small Sedgwick County municipalities that contract with MABCD for plan review and inspections versus independent cities.
photos:
  - file: ./photo-1.jpg
    alt: "Old Sedgwick County Courthouse in Wichita, Kansas"
    author: "Ichabod"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Sedgwick_county_kansas_courthouse_2009.jpg"
---

The Metropolitan Area Building and Construction Department (MABCD) is the joint agency that licenses contractors and issues building and trade permits for the City of Wichita and unincorporated Sedgwick County under the Unified Building and Trade Code. MABCD licenses Class A, B, C, and D general contractors along with specialty categories such as roofing, fire sprinkler, solar, swimming pool, and wrecking, and separately licenses trade contractors and master/journeyman tradespeople in electrical, plumbing, mechanical (HVAC), gas fitting, sheet metal, refrigeration, elevator, fire suppression, and related trades. Statewide Kansas credentials still apply alongside MABCD licensing—most notably Kansas Attorney General roofing registration, which MABCD requires before issuing a local roofing license, as well as state Fire Marshal, KDHE, and manufactured-home installer credentials. Several small cities in Sedgwick County contract with MABCD for plan review and inspections while issuing permits locally, whereas independent suburbs such as Derby, Haysville, Bel Aire, Kechi, and Park City run their own permitting and licensing offices.

Neither Sedgwick County nor the City of Wichita publishes bulk open-data CSV or ArcGIS downloads for contractor licenses or building permits, so lookups go through MABCD's two public web portals. You can verify contractor licenses and search building and trade permits without logging in through MABCD Reporting (`ssc.sedgwickcounty.org/MabcdReporting/`), which serves paginated HTML tables with current records, or through the MABCD Online LookUp Application (`mabcdportal.sedgwickcounty.org`), an Infor DynamicPortal site covering contractor licenses, building permits, plan reviews, and elevator or wastewater use permits.
