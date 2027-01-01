---
place: Maine
kind: state
county: null
wikipedia: https://en.wikipedia.org/wiki/Maine
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Maine%20landscape
status: confirmed
researched: 2026-12-29
reviewed: false
rules:
  - trades: [electrical, low-voltage, handyman]
    url: "https://legislature.maine.gov/statutes/32/title32sec1201-A.html"
    note: "The Electricians' Examining Board licenses electricians statewide under 32 M.R.S. § 1201. Section 1201-A exempts low-energy installers (telephone, cable, CCTV, data, and sound), minor incidental work limited to light fixtures and switches, and owner-occupants working on an existing single-family home."
  - trades: [electrical]
    url: "https://legislature.maine.gov/statutes/32/title32sec1102-C.html"
    note: "A state electrical permit and inspection from the Electricians' Examining Board is required before electrical work unless a municipality enforces its own electrical permit ordinance, the work is in a single-family dwelling, or another statutory exemption applies."
  - trades: [plumbing]
    url: "https://legislature.maine.gov/statutes/32/title32sec3302.html"
    note: "The Plumbers' Examining Board licenses plumbers statewide, with an exemption for owner-occupants working on their own single-family home. Section 3302(2) bars municipalities from requiring a local plumbing license."
  - trades: [hvac, gas]
    url: "https://legislature.maine.gov/statutes/32/title32sec18102.html"
    note: "The Maine Fuel Board licenses technicians who install or service oil, solid fuel (including pellet central heating), propane, or natural gas burning equipment. Under § 18104, owner-occupants are exempt for their personal abode and air-handling or sheet-metal mechanics may work under a licensed fuel or gas technician; Maine has no separate state cooling or refrigeration contractor license."
  - trades: [fire-protection]
    url: "https://legislature.maine.gov/statutes/32/title32sec1372.html"
    note: "The Office of State Fire Marshal licenses fire sprinkler system contractors, certifies responsible managing supervisors, and registers inspectors. Section 1372(3) bars municipalities from requiring a local fire sprinkler contractor license."
  - trades: [registered-installer]
    url: "https://www.maine.gov/moca/programs/manufactured-housing-program/professional-licenses"
    note: "The Manufactured Housing Program, which moved from DPFR to the Maine Office of Community Affairs in July 2026, licenses modular home installers, HUD-code manufactured home mechanics, dealers, developer dealers, and manufacturers under 10 M.R.S. ch. 951."
  - trades: [general, home-improvement, roofing, contractor]
    url: "https://legislature.maine.gov/statutes/10/title10sec1487.html"
    note: "Maine does not license general contractors, home builders, remodelers, or roofers at the state level. Any home construction or repair contract over $3,000 in labor or materials must be in writing, signed by both parties, cap the down payment at one-third of the total price, and include mandatory warranty, dispute-resolution, and Attorney General disclosures."
  - trades: [construction-trades]
    url: "https://legislature.maine.gov/statutes/10/title10sec9724.html"
    note: "Municipalities with more than 4,000 residents must enforce the Maine Uniform Building and Energy Code (MUBEC) through local building permits and inspections. Towns with 4,000 or fewer residents are not required to enforce a building code, and the Land Use Planning Commission handles permits in Unorganized Territories."
todo:
  - Test CSV list export in ALMSOnline (SearchIndividual.aspx and SearchCompany.aspx) for Electricians, Plumbers, Fuel Board, Manufactured Housing, and Fire Sprinklers to confirm columns and row limits
  - Recheck Maine DEP asbestos and lead abatement contractor tables (asbestoscontractors.html and leadcontractors.html), which returned server directive errors on 2026-12-29
  - Research local building permit portals and any municipal contractor requirements for Portland, Lewiston, Bangor, South Portland, Auburn, Biddeford, and Sanford
resources:
  - name: Home Construction and Repair Guide
    url: https://www.maine.gov/ag/consumer-protection/consumer-help-topics/housing/home-construction-and-repair
    description: Maine Attorney General guide explaining the $3,000 written contract law, required contract addendum, and contractors successfully sued by the State.
  - name: Disciplinary Actions Search
    url: https://www.pfr.maine.gov/ALMSOnline/ALMSQuery/SearchCase.aspx
    description: Search licensing and disciplinary actions imposed across state trade boards in ALMSOnline.
  - name: Workers' Compensation Coverage Verification
    url: https://www.maine.gov/wcb/Departments/coverage/verification.html
    description: Maine Workers' Compensation Board page linking to the online lookup to verify whether an employer carries workers' compensation insurance.
  - name: State Fire Marshal Construction Permits & Plans Review
    url: https://www.maine.gov/dps/fmo/inspections-plans-review/applications-permits
    description: State construction, barrier-free, fire alarm, and fire sprinkler permit applications required for public and commercial buildings.
  - name: Unorganized Territory Building Permits (LUPC)
    url: https://www.maine.gov/dacf/lupc/application_forms/building-permit-help.html
    description: Maine Land Use Planning Commission building permit guidance for unorganized areas that do not have a municipal government.
  - name: Licensed Asbestos and Lead Abatement Contractors
    url: https://www.maine.gov/dep/waste/lead/findalp.html
    description: Maine Department of Environmental Protection listings for licensed lead and asbestos abatement contractors.
photos:
  - file: ./photo-1.jpg
    alt: "This is a view of Bangor, Maine from the Indian Trail Park in Brewer, Maine."
    author: "Slashinme"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0/"
    source_url: "https://commons.wikimedia.org/wiki/File:Bangor_Maine.JPG"
  - file: ./photo-2.jpg
    alt: "Bowdoin College Chapel, Bowdoin College, Brunswick, Maine, USA."
    author: "Daderot"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Bowdoin_College_Chapel_-_Bowdoin_College_-_IMG_7793.JPG"
  - file: ./photo-3.jpg
    alt: "Maine, United States"
    author: "Katie Chase katherinechasephotography"
    license: "CC0"
    license_url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    source_url: "https://commons.wikimedia.org/wiki/File:Bundle_of_Blueberries_(Unsplash).jpg"
---

Maine licenses specific skilled trades at the state level and does not license general contractors, home builders, remodelers, or roofers. The Office of Professional and Occupational Regulation (OPOR) licenses electricians, plumbers, and fuel technicians (oil, solid fuel, propane, and natural gas). The Office of State Fire Marshal licenses fire sprinkler system contractors, the Maine Office of Community Affairs licenses manufactured housing installers and mechanics (transferred from DPFR in July 2026), and the Maine Water Well Commission licenses well drillers and pump installers. One unified ALMSOnline portal lets you look up OPOR, fire sprinkler, and manufactured housing licenses and download matching lists as CSV files, while the Water Well Commission posts free PDF rosters. Even without a state general contractor license, any residential construction or repair contract over $3,000 must be in writing with a one-third deposit cap and mandatory consumer disclosures.

State law bars municipalities from adding local licenses for plumbers and fire sprinkler contractors, and Maine cities generally rely on local building permits rather than local general contractor licenses. Towns and cities with more than 4,000 residents enforce the Maine Uniform Building and Energy Code and issue local building and plumbing permits; smaller towns may opt out of local building code enforcement, and the Land Use Planning Commission issues permits in Unorganized Territories. The state also issues electrical permits where no municipal electrical ordinance applies, fire marshal construction and sprinkler permits for public and commercial buildings, and maintains a statewide septic permit (HHE-200) archive. Pick a county to find local permit offices and municipal rules.
