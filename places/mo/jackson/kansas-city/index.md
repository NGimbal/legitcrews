---
place: Kansas City
kind: city
county: Jackson
wikipedia: https://en.wikipedia.org/wiki/Kansas_City,_Missouri
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Kansas%20City%2C%20Missouri
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: mo
rules:
  - trades: [contractor, general, electrical, plumbing, hvac, gas, fire-protection, low-voltage, construction-trades]
    url: "https://www.kcmo.gov/city-hall/departments/city-planning-development/contractor-licensing"
    note: "The City Planning and Development Department (Permits Division) administers 17 local contractor license categories under Chapter 18, Article XII of the Kansas City Building and Rehabilitation Code: Residential Building Contractor, Electrical Class I–III (including low-voltage and alarm systems), Plumbing, Mechanical, Pipe Fitting, Gas-Fired Appliance, Fire Protection Class I–III, Demolition Class I–II, Elevator Class I–III, and Sign Contractor. Each licensed company must hold a Kansas City business license and employ a full-time qualified supervisor with a city Certificate of Qualification."
  - trades: [general, home-improvement, roofing]
    url: "https://www.kcmo.gov/home/showpublisheddocument/16450/639096056404900000"
    note: "Under Information Bulletin IB152, a Residential Building Contractor license is required to construct, structurally alter, or enlarge one- or two-family dwellings, townhouses, or detached accessory structures over 400 square feet. Commercial building permits, non-structural remodeling, roofing, swimming pools, uncovered decks, and retaining walls require a Kansas City Finance Department business license rather than a CPD trade license."
  - trades: [electrical, construction-trades]
    url: "https://library.municode.com/mo/kansas_city/codes/code_of_ordinances?nodeId=PTIICOOR_CH18BURECO_ARTXIICO"
    note: "Under RSMo 324.925, Kansas City must recognize a Missouri Statewide Electrical Contractor License in place of a local electrical license, though city permits and a city business license still apply. Kansas City is exempt from Missouri Division of Fire Safety elevator oversight and licenses and inspects elevator contractors locally."
offices:
  - name: Kansas City
    topic: licenses
    url: "https://www.kcmo.gov/city-hall/departments/city-planning-development/contractor-licensing"
  - name: Kansas City
    topic: permits
    url: "https://www.kcmo.gov/city-hall/departments/city-planning-development/permits-division"
todo:
  - Read the terms of use for Open Data KC (data.kcmo.org), CompassKC, and the Find KCMO Licensed Contractors lookup
  - Verify whether the Open Data KC Permits - CPD Dataset (ntw8-aacc, last refreshed May 2025) resumes updates or if contractor fields are added to City Issued Permits (w8jz-wjgn)
  - Test POST form submissions on city.kcmo.org/kc/Codes/LicensedContractors across all 16 license types to confirm returned fields and row counts
resources:
  - name: CompassKC public search
    url: https://compasskc.kcmo.org/EnerGov_Prod/SelfService#/search
    description: Search Kansas City building permits, plans, inspections, code cases, and contractor licenses online.
  - name: Find KCMO Licensed Contractors
    url: https://city.kcmo.org/kc/Codes/LicensedContractors
    description: Look up active Kansas City licensed contractors by trade license category.
  - name: Contractor Licensing Requirements (IB118)
    url: https://www.kcmo.gov/home/showpublisheddocument/16444/639096051134730000
    description: Official City Planning and Development bulletin detailing all 17 contractor license categories, supervisor exam rules, and renewal fees.
  - name: Kansas City Parcel Viewer
    url: https://maps.kcmo.org/apps/parcelviewer/
    description: Interactive city map for parcel details, zoning, and neighborhood permit activity.
  - name: BizCare contractor licensing
    url: https://bizcare.kcmo.gov/contractor-licensing
    description: Finance Department business license requirements that apply alongside CPD trade licenses.
photos:
  - file: ./photo-1.jpg
    alt: "Kansas City - Downtown - panoramio (15)"
    author: "Stephen Edmonds"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Kansas_City_-_Downtown_-_panoramio_(15).jpg"
  - file: ./photo-2.jpg
    alt: "Crown Center, plaza & fountains, Kansas City, Missouri"
    author: "User:Charvex"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Crown_Center_1_Kansas_City_MO.jpg"
  - file: ./photo-3.jpg
    alt: "Downtown - panoramio (15)"
    author: "Stephen Edmonds"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Kansas_City_-_Downtown_-_panoramio_(15).jpg"
---

Kansas City licenses construction trades locally through the City Planning and Development Department (Permits Division) under Chapter 18, Article XII of the Kansas City Building and Rehabilitation Code. Companies need both a Kansas City business license and a city contractor license backed by a full-time certified supervisor for residential building construction (one- and two-family homes, townhouses, and detached structures over 400 square feet), electrical (including low-voltage), plumbing, mechanical, pipe fitting, gas-fired appliances, fire protection, demolition, elevators, and signs. Commercial building permits, non-structural remodeling, and roofing require a city business license rather than a separate CPD trade license. Under Missouri law, Kansas City recognizes the optional statewide electrical contractor license in place of a local electrical license, while elevator licensing and inspection remain under city authority rather than the state Division of Fire Safety.

You can check active trade licenses by category through the city's Find KCMO Licensed Contractors database or search both permits and licenses in CompassKC, the city's EnerGov portal. Open Data KC publishes weekly City Issued Permits (`w8jz-wjgn`) and Business License Holders (`pnm4-68wg`) via Socrata API and CSV download, as well as the historical CPD Permits dataset (`ntw8-aacc`), which includes contractor company names through May 2025.
