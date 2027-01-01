---
place: Missouri
kind: state
county: null
wikipedia: https://en.wikipedia.org/wiki/Missouri
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Missouri%20landscape
status: confirmed
researched: 2026-12-29
reviewed: false
rules:
  - trades: [electrical]
    url: "https://revisor.mo.gov/main/OneSection.aspx?section=324.920"
    note: "The Office of Statewide Electrical Contractors (Division of Professional Registration) issues an optional statewide electrical contractor license requiring $500,000 in liability insurance, a nationally accredited exam, and verifiable experience. Contractors working under a local license or in a locality without one do not need the statewide license."
  - trades: [electrical, low-voltage]
    url: "https://revisor.mo.gov/main/OneSection.aspx?section=324.925"
    note: "Cities and counties may still issue local electrical and communication contractor licenses, require business licenses, and issue permits, but they must recognize a statewide electrical contractor license in lieu of a local license for contracting and pulling permits."
  - trades: [registered-installer]
    url: "https://revisor.mo.gov/main/OneSection.aspx?section=700.656"
    note: "Under the Manufactured Home Installation Act (RSMo 700.650 to 700.692), the Missouri Public Service Commission licenses manufactured home installers statewide. No local installer license may be required."
  - trades: [plumbing]
    url: "https://revisor.mo.gov/main/OneChapter.aspx?chapter=341"
    note: "Missouri does not license plumbers at the state level. RSMo 341.010 to 341.080 requires master and journeyman plumbers in cities of 15,000 or more people to hold a local municipal certificate, and RSMo 341.090 to 341.220 authorizes first-class counties to license plumbers and issue plumbing permits."
  - trades: [gas]
    url: "https://revisor.mo.gov/main/OneSection.aspx?section=323.060"
    note: "Under the Missouri Propane Safety Act (RSMo Chapter 323), companies selling, handling, or installing liquefied petroleum gas systems and appliances must register with the Missouri Propane Safety Commission. Section 323.050 prohibits conflicting local ordinances."
  - trades: [construction-trades]
    url: "https://dfs.dps.mo.gov/programs/elevator/"
    note: "The Division of Fire Safety licenses elevator contractors and elevator mechanics and issues installation and alteration permits statewide, except in Kansas City and municipalities contracting with St. Louis County."
  - trades: [construction-trades]
    url: "https://dnr.mo.gov/land-geology/businesses-landowners-permittees/wells-drilling"
    note: "The Department of Natural Resources permits well and pump installation contractors (RSMo 256.600 to 256.640) and registers asbestos abatement contractors. The Department of Health and Senior Services licenses lead abatement contractors and registers onsite wastewater (septic) installers (RSMo 701.053), with an owner-installer exemption under RSMo 701.055."
  - trades: [general, home-improvement, hvac, roofing, fire-protection, handyman]
    url: "https://revisor.mo.gov/main/OneSection.aspx?section=407.725"
    note: "Missouri does not license general contractors, residential builders, remodelers, HVAC contractors, roofers, fire sprinkler contractors, or handymen at the state level, and has no statewide building code. RSMo 407.725 sets consumer-protection and cancellation rules for exterior and roofing contracts paid by property insurance."
todo:
  - Open mopro.mo.gov/license/s/license-downloads in a browser to check direct download format and fields for Electrical Contractor listings
  - Verify whether the Missouri DHSS registered OWTS (septic) installers directory moved to a new public URL (previous /prevention/environmental-factors/ path returned 404 on 2026-12-29)
  - Inspect the Missouri DHSS lead abatement contractors ArcGIS Experience app and check for a direct feature-layer endpoint
  - Research local contractor licensing and building permit portals for St. Louis City, St. Louis County, Kansas City (Jackson/Clay/Platte), St. Charles County, Springfield (Greene), Columbia (Boone), Independence, Jefferson County, and Joplin (Jasper)
resources:
  - name: Office of Statewide Electrical Contractors
    url: https://pr.mo.gov/electricalcontractors.asp
    description: State licensing rules, forms, and news for Missouri's optional statewide electrical contractor license.
  - name: Workers' compensation coverage check
    url: https://labor.mo.gov/DWC/are-you-covered
    description: Verify whether a Missouri construction employer (required with one or more employees) carries workers' compensation insurance or is authorized to self-insure.
  - name: Consumer complaints (Attorney General)
    url: https://ago.mo.gov/get-help/programs-services-from-a-z/consumer-complaints/
    description: File a home repair or contractor complaint with the Missouri Attorney General's Consumer Protection Section.
  - name: Manufactured Housing Program
    url: https://psc.mo.gov/ManufacturedHousing/
    description: Missouri Public Service Commission licensing, installation standards, and Consumer Recovery Fund for manufactured homes.
  - name: Onsite wastewater (septic) installers
    url: https://health.mo.gov/business-professionals/onsite-wastewater-treatment/onsite-wastewater-treatment-systems
    description: Missouri DHSS rules and guidance for basic and advanced registered onsite wastewater treatment system installers.
photos:
  - file: ./photo-1.jpg
    alt: "Located on the south wall of the Westport Alehouse. Art by Sike Style Industries"
    author: "Cpuckett100"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Art_Wall_KC_Chiefs_Westport_Alehouse.jpg"
  - file: ./photo-2.jpg
    alt: "Brookings"
    author: "Wikimedia Commons contributor"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Brookings.jpg"
  - file: ./photo-3.jpg
    alt: "Busch Stadium Panoramic 2022"
    author: "Lightmetro"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Busch_Pano_2022.jpg"
---

Missouri leaves most contractor licensing to cities and counties. At the state level, the Office of Statewide Electrical Contractors (in the Division of Professional Registration) issues an optional statewide electrical contractor license that every Missouri city and county must recognize in place of a local electrical license, and the MO PRO portal updates active and inactive electrical contractor records nightly alongside a downloadable listings tool. Separate state agencies license or register a handful of specialty trades: manufactured home installers (Public Service Commission, with a public PDF roster), elevator contractors and mechanics (Division of Fire Safety), well and pump installation contractors and asbestos abatement contractors (Department of Natural Resources, with online search and CSV/API data), lead abatement contractors and septic system installers (Department of Health and Senior Services), and LP gas installers (Missouri Propane Safety Commission).

Missouri does not license general contractors, home builders, remodelers, plumbers, HVAC contractors, roofers, fire sprinkler contractors, or handymen at the state level, and it has no statewide building code. Building permits are issued locally by cities and counties, except for state-regulated equipment such as elevators and boilers. State law requires cities of 15,000 or more to examine and license plumbers locally and lets first-class counties do the same. Check the county or city page where the work takes place for local trade licenses and building permits.
