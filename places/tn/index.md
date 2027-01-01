---
place: Tennessee
kind: state
county: null
wikipedia: https://en.wikipedia.org/wiki/Tennessee
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Tennessee%20landscape
status: confirmed
researched: 2026-12-29
reviewed: false
rules:
  - trades: [general, electrical, plumbing, hvac, roofing, landscaping, mold, construction-trades]
    url: "https://www.tn.gov/commerce/regboards/contractors/license/get/contractor.html"
    note: "Under T.C.A. Title 62, Chapter 6, a state contractor license is required before bidding or contracting on projects of $25,000 or more as a prime contractor or construction manager, and for electrical, mechanical, plumbing, HVAC, or roofing subcontracts of $25,000 or more ($100,000 or more for masonry). Homeowners building a single residence for their own personal use are exempt (limited to one permit every 24 months), though hired primes and covered subcontractors at $25,000 or more must be licensed."
  - trades: [home-improvement, handyman]
    url: "https://www.tn.gov/commerce/regboards/contractors/license/get/home-improvement.html"
    note: "A Home Improvement Contractor license is required for residential remodeling, repair, roofing, painting, fences, driveways, pools, and landscaping jobs from $3,000 to $24,999, but only in the nine adopting counties: Bradley, Davidson, Hamilton, Haywood, Knox, Marion, Robertson, Rutherford, and Shelby. Jobs under $3,000 are exempt."
  - trades: [electrical]
    url: "https://www.tn.gov/commerce/regboards/contractors/license/get/lle.html"
    note: "A Limited Licensed Electrician (LLE) license covers electrical jobs under $25,000 in jurisdictions that use the State Fire Marshal's Division of Fire Prevention for permits or inspections. Cities and counties with their own electrical inspection programs may require a local license instead."
  - trades: [plumbing]
    url: "https://www.tn.gov/commerce/regboards/contractors/license/get/llp.html"
    note: "A Limited Licensed Plumber (LLP) license covers plumbing jobs under $25,000 in jurisdictions using the Division of Fire Prevention for permits or inspections, with general maintenance under $500 exempt. Local governments with their own plumbing programs may require a local license instead."
  - trades: [low-voltage, fire-protection]
    url: "https://www.tn.gov/commerce/regboards/alarm/license/get.html"
    note: "Under T.C.A. Title 62, Chapter 32, Part 3, companies, Designated Qualifying Agents, and employees who sell, install, service, or monitor burglar alarms, fire alarms, or CCTV must be licensed or registered with the Alarm Systems Contractors program."
  - trades: [fire-protection]
    url: "https://www.tn.gov/commerce/fire/permit/licensing/sprinklers.html"
    note: "The State Fire Marshal's Office registers fire protection sprinkler systems contractors and licenses Responsible Managing Employees for both residential and commercial fire sprinkler installations under T.C.A. §§ 62-32-101 and 62-32-103."
  - trades: [gas]
    url: "https://www.tn.gov/commerce/fire/permit/licensing/lp-gas.html"
    note: "The State Fire Marshal's Office licenses Class I through Class VI liquefied petroleum (LP) gas dealers and inspects storage and dispensing installations."
  - trades: [registered-installer]
    url: "https://www.tn.gov/commerce/fire/sections-programs/manufactured-housing/installer.html"
    note: "The State Fire Marshal's Manufactured Housing and Modular Building Section licenses manufactured home installers under the Tennessee Manufactured Home Installation Act (T.C.A. Title 68, Chapter 126, Part 4)."
todo:
  - Research local trade licensing and permit portals for Davidson (Nashville), Shelby (Memphis), Knox (Knoxville), Hamilton (Chattanooga), Rutherford, Williamson, Montgomery, Sumner, and Bradley counties
  - Test Tableau View Data and CSV export behavior on the Contractor QA, state electrical permit, and state residential permit dashboards in a browser
  - Check whether the Workers' Compensation Exemption Registry online search has returned from emergency maintenance and capture its direct search URL
resources:
  - name: Board for Licensing Contractors
    url: https://www.tn.gov/commerce/regboards/contractors.html
    description: State board overseeing general contractors, home improvement contractors, Limited Licensed Electricians (LLE), and Limited Licensed Plumbers (LLP).
  - name: File a contractor complaint
    url: https://access.cloud.commerce.tn.gov/portal/public/information/complaint
    description: Online TDCI portal for filing complaints against licensed or unlicensed contractors.
  - name: Regulatory Board disciplinary actions
    url: https://www.tn.gov/commerce/dar/rb/archive.html
    description: Monthly PDF reports of formal disciplinary actions across Tennessee Department of Commerce and Insurance boards.
  - name: Workers' Compensation Exemption Registry
    url: https://www.tn.gov/workforce/injuries-at-work/employers/employers/wc-exemption-registry.html
    description: Bureau of Workers' Compensation registry of construction business owners exempt from carrying workers' compensation coverage on themselves.
  - name: State Fire Marshal commercial plans review
    url: https://www.tn.gov/commerce/fire/codes-enforcement/plans-submittal.html
    description: State plan review and inspection requirements for commercial buildings outside locally exempt jurisdictions.
  - name: TDCI Public Records Request
    url: https://www.tn.gov/commerce/contact-us/public-records-request.html
    description: Request custom licensee rosters from TDCI under the Tennessee Public Records Act (available to Tennessee citizens).
photos:
  - file: ./photo-1.jpg
    alt: "Woodcut representing the waterfront of Memphis, Tennessee."
    author: "engraved by John Filmer, based on a work by another..."
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:AmCyc_Memphis_(Tennessee).jpg"
  - file: ./photo-2.jpg
    alt: "Downtown Gatlinburg, Tennessee"
    author: "No machine-readable author provided. Blinutne assumed..."
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0/"
    source_url: "https://commons.wikimedia.org/wiki/File:Downtown_Gatlinburg,_Tennessee.JPG"
  - file: ./photo-3.jpg
    alt: "The Nashville Predators playing at Bridgestone Arena in Nashville (2017)"
    author: "Stephen Yeargin from Nashville, Tenn., United States"
    license: "CC BY-SA 2.0"
    license_url: "https://creativecommons.org/licenses/by-sa/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Bridgestone_Arena_Predators_2017.jpg"
---

Tennessee licenses contractors statewide through the Department of Commerce and Insurance (TDCI). The Board for Licensing Contractors regulates prime contractors and construction managers on jobs of $25,000 or more, electrical, mechanical, plumbing, HVAC, and roofing subcontractors at $25,000 or more ($100,000 for masonry), Limited Licensed Electricians (LLE) and Limited Licensed Plumbers (LLP) under $25,000 in state-inspected areas, and Home Improvement Contractors for $3,000 to $24,999 residential jobs in nine adopting counties. TDCI also licenses alarm systems contractors, fire protection sprinkler contractors, LP gas dealers, and manufactured home installers. One state portal (`verify.tn.gov`) searches all of these licenses daily, and the Board publishes an interactive Tableau dashboard for contractors and qualifying agents, though the state does not post static bulk CSV downloads.

Major cities and counties run their own building code offices and may require local trade licenses or registrations for electrical, plumbing, and mechanical work under $25,000 instead of accepting an LLE or LLP. Outside those locally exempt or opted-out jurisdictions, the State Fire Marshal's Office issues residential building and electrical permits and publishes searchable Tableau dashboards for both. Pick a county below to check local trade licensing and building permit offices.
