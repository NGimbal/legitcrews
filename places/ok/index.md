---
place: Oklahoma
kind: state
county: null
wikipedia: https://en.wikipedia.org/wiki/Oklahoma
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Oklahoma%20landscape
status: confirmed
researched: 2026-12-29
reviewed: false
rules:
  - trades: [electrical]
    url: "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os59.pdf?section=59-1681"
    note: "The Construction Industries Board licenses electrical contractors and journeymen and registers apprentices under the Electrical License Act (59 O.S. § 1680 et seq.). Section 1692 exempts minor repairs such as replacing outlets or minor fixture parts, and section 1696 preserves municipal authority to inspect electrical work and require local registration."
  - trades: [plumbing, gas]
    url: "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os59.pdf?section=59-1017"
    note: "The Construction Industries Board licenses plumbing contractors and journeymen under the Plumbing License Law of 1955 (59 O.S. § 1001 et seq.). Section 1017 exempts minor repairs such as replacing faucets or minor fixture parts, and section 1020 allows cities and towns to require local registration, permits and inspections."
  - trades: [hvac, gas]
    url: "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os59.pdf?section=59-1850.10"
    note: "The Construction Industries Board licenses mechanical (HVAC) contractors and journeymen under the Mechanical Licensing Act (59 O.S. § 1850.1 et seq.). Section 1850.10 requires a mechanical or plumbing license to install, replace or repair gas piping, and section 1850.12 preserves local permitting, inspection and registration rules."
  - trades: [roofing]
    url: "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os59.pdf?section=59-1151.9"
    note: "The Construction Industries Board registers roofing contractors statewide under the Roofing Contractor Registration Act (59 O.S. § 1151.1 et seq.), with a commercial endorsement required for commercial roofing under section 1151.25. Section 1151.9 exempts homeowners doing their own single-family roof work not for sale or rent, and section 1151.24 bars cities and counties from requiring additional local roofing registration."
  - trades: [general, home-improvement, handyman]
    url: "https://oklahoma.gov/cib/frequently-asked-questions.html"
    note: "Oklahoma does not license general contractors, residential builders or remodelers at the state level. Cities and counties may require local contractor registration and insurance before issuing building permits."
  - trades: [low-voltage, fire-protection]
    url: "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os59.pdf?section=59-1800.6"
    note: "The Oklahoma Department of Labor licenses alarm, locksmith and fire sprinkler companies and technicians under the Alarm, Locksmith and Fire Sprinkler Industry Act (59 O.S. § 1800.1 et seq.), covering burglar alarms, fire alarms, CCTV, electronic access controls and fire sprinkler systems."
  - trades: [gas]
    url: "https://oklahoma.gov/lpgas.html"
    note: "The Oklahoma Liquefied Petroleum Gas Administration Board licenses propane plumbers, dealers and installers working on LP gas piping and systems."
  - trades: [registered-installer]
    url: "https://oklahoma.gov/oumvdmhc.html"
    note: "The Oklahoma Used Motor Vehicle, Dismantler, and Manufactured Housing Commission licenses manufactured home dealers and installers."
  - trades: [construction-trades]
    url: "https://oklahoma.gov/owrb/wells-and-licensing.html"
    note: "The Oklahoma Water Resources Board licenses water well drillers and pump installers, and the Oklahoma Department of Labor licenses elevator and asbestos abatement contractors."
todo:
  - Check whether the CIB electrical, mechanical, plumbing and inspector GLSuite portal (behind an Azure WAF bot check on 2026-12-29) can be accessed or if CIB provides a bulk licensee roster through an Open Records request
  - Confirm the direct public search path inside the new ODOL Tyler licensing portal as additional programs migrate in 2027
  - Research local contractor registration and building permit portals for Oklahoma City, Tulsa, Norman, Broken Arrow, Edmond, Lawton, Moore and Midwest City
resources:
  - name: Construction Industries Board (CIB)
    url: https://oklahoma.gov/cib.html
    description: State board that licenses electrical, plumbing and mechanical contractors, registers roofers, and licenses building and home inspectors.
  - name: CIB Roofing Consumer Information and Complaints
    url: https://oklahoma.gov/cib/your-industry/roofing/roofing-information-for-consumers.html
    description: Homeowner guidance on verifying a roofing registration and filing a roofing complaint with the CIB.
  - name: Oklahoma State Fire Marshal Plan Reviews
    url: https://oklahoma.gov/fire/plan-reviews.html
    description: Statewide commercial, school and life-safety building plan review and permitting requirements enforced by the State Fire Marshal.
  - name: Oklahoma Uniform Building Code Commission
    url: https://oklahoma.gov/oubcc.html
    description: Statewide minimum residential and commercial building codes adopted for Oklahoma.
  - name: Oklahoma Department of Labor License Verification
    url: https://oklahoma.gov/labor/licensing/verify-licenses--permits--and-registrations.html
    description: Hub for verifying alarm, locksmith, fire sprinkler, elevator and boiler licenses issued by the Department of Labor.
  - name: Oklahoma Workers' Compensation Commission
    url: https://www.wcc.ok.gov/
    description: State agency overseeing employer workers' compensation coverage compliance and proof-of-coverage records.
photos:
  - file: ./photo-1.jpg
    alt: "Downtown Oklahoma City skyline (2)"
    author: "Greater Oklahoma City Chamber and Oklahoma City..."
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Downtown_Oklahoma_City_skyline_(2).jpg"
  - file: ./photo-2.jpg
    alt: "Historic house Broken Arrow Oklahoma"
    author: "Jordanmac at English Wikipedia"
    license: "CC BY 2.5"
    license_url: "https://creativecommons.org/licenses/by/2.5"
    source_url: "https://commons.wikimedia.org/wiki/File:Historic_house_Broken_Arrow_Oklahoma.jpg"
  - file: ./photo-3.jpg
    alt: "A photograph of the Illinois River at the upper end of Tenkiller Ferry Lake in Oklahoma"
    author: "US Army Corps of Engineers"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Illinois_River_Oklahoma.jpg"
---

Oklahoma licenses core mechanical trades at the state level but does not license general contractors, home builders or remodelers. The Construction Industries Board licenses electrical, plumbing and mechanical (HVAC) contractors and journeymen, registers residential and commercial roofing contractors, and licenses building and home inspectors. Separate state agencies license alarm, locksmith, fire sprinkler, elevator and asbestos abatement contractors (Department of Labor), propane plumbers (LP Gas Administration Board), manufactured home installers (Used Motor Vehicle, Dismantler, and Manufactured Housing Commission) and water well drillers and pump installers (Water Resources Board). There is no unified state lookup or bulk open-data export on data.ok.gov; each agency runs its own search portal or posts PDF rosters.

Cities and counties handle local building permits and inspections for residential and most commercial projects, and many major municipalities—including Oklahoma City, Tulsa, Norman, Broken Arrow and Edmond—require local registration for general contractors and state-licensed trade contractors before issuing permits. State law bars local governments from requiring an extra roofing registration on top of the state CIB registration. For covered commercial, public and life-safety projects, the Oklahoma State Fire Marshal conducts statewide plan review and issues permits through a public Accela portal. Pick a county or city page to check local contractor registration rules and building permits.
