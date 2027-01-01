---
place: Illinois
kind: state
county: null
wikipedia: https://en.wikipedia.org/wiki/Illinois
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Illinois%20landscape
status: confirmed
researched: 2026-12-29
reviewed: false
rules:
  - trades: [roofing]
    url: "https://www.ilga.gov/Legislation/ILCS/Articles?ActID=1346&ChapterID=24"
    note: "The Illinois Roofing Industry Licensing Act (225 ILCS 335) requires a state license from the Department of Financial and Professional Regulation for limited (residential) and unlimited (residential, commercial and industrial) roofing contractors. There is no small-dollar or handyman exemption; only property owners working on their own property are exempt."
  - trades: [plumbing]
    url: "https://www.ilga.gov/legislation/ilcs/ilcs3.asp?ActID=1343&ChapterID=24"
    note: "The Illinois Plumbing License Law (225 ILCS 320) requires state licensing for plumbers and apprentices and annual registration for plumbing contractors and lawn irrigation contractors through the Department of Public Health. Section 16 lets municipalities of 500,000 or more (Chicago) run their own plumbing board with statewide reciprocity; Section 3 exempts owner-occupants working on their own single-family home."
  - trades: [fire-protection]
    url: "https://www.ilga.gov/Legislation/ILCS/Articles?ActID=2473&ChapterID=24"
    note: "The Fire Sprinkler Contractor Licensing Act (225 ILCS 317) requires a license from the Office of the State Fire Marshal to plan, sell, install, maintain or service fire protection sprinkler systems."
  - trades: [low-voltage]
    url: "https://www.ilga.gov/Legislation/ILCS/Articles?ActID=2474&ChapterID=24"
    note: "The Private Detective, Private Alarm, Private Security, Fingerprint Vendor, and Locksmith Act of 2004 (225 ILCS 447) requires a state license from the Department of Financial and Professional Regulation for private alarm contractors."
  - trades: [mold]
    url: "https://dph.illinois.gov/topics-services/environmental-health-protection/toxicology/indoor-air-quality-healthy-homes/mold-remediation-registration.html"
    note: "Under the Mold Remediation Registration Act (410 ILCS 105) and rules effective September 23, 2026 (77 Ill. Adm. Code 835), mold remediation contractors must register with the Department of Public Health and carry approved third-party certification and insurance. Mold assessors do not need to register."
  - trades: [registered-installer]
    url: "https://dph.illinois.gov/topics-services/environmental-health-protection/manufactured-modular-homes-mobile-structures.html"
    note: "The Manufactured Home Quality Assurance Act (430 ILCS 117) requires manufactured home installers to complete approved training and hold a license from the Department of Public Health."
  - trades: [electrical]
    url: "https://www.ilga.gov/ftp/ILCS/Ch%200065/Act%200005/006500050K11-33-1.html"
    note: "Illinois does not license electricians or electrical contractors at the state level. Under 65 ILCS 5/11-33-1, municipalities may register electrical contractors locally, and registration in one Illinois municipality satisfies registration in other Illinois municipalities."
  - trades: [general, home-improvement, hvac, handyman, landscaping]
    url: "https://www.ilga.gov/Documents/legislation/ilcs/documents/081505130K10.htm"
    note: "Illinois does not license general contractors, home builders, remodelers, HVAC contractors, handymen or landscapers at the state level; cities and counties set local rules. The Home Repair and Remodeling Act (815 ILCS 513) requires written contracts, a consumer rights pamphlet and liability insurance for residential jobs over $1,000."
  - trades: [construction-trades]
    url: "https://dph.illinois.gov/topics-services/environmental-health-protection/private-water.html"
    note: "The state also licenses water well and pump installation contractors (225 ILCS 345) through the Department of Public Health and elevator contractors (225 ILCS 312, outside Chicago) through the Office of the State Fire Marshal."
todo:
  - "Check local contractor and trade licensing and permit portals in Chicago, Aurora, Joliet, Naperville, Rockford, Elgin, Springfield, Peoria, Champaign, Evanston and Cook, DuPage, Lake, Will and Kane counties"
  - "Test the IDPH plumbing and water well GL Suite portals in a browser (automated requests return HTTP 403 from Azure WAF) and check whether IDPH publishes bulk plumbing contractor rosters"
  - "Inspect the Smartsheet-hosted IDPH registered mold remediators table in a browser to confirm columns and export options"
  - "Check whether OSFM publishes an updated public lookup portal for fire sprinkler and elevator contractors after its September 2025 migration to GL Solutions"
resources:
  - name: IDFPR enforcement actions
    url: https://idfpr.illinois.gov/news/disciplines/discreports.html
    description: Monthly disciplinary reports listing actions against state-licensed roofing contractors, alarm contractors and other IDFPR licensees.
  - name: IDFPR complaint form
    url: https://idfpr.illinois.gov/admin/dpr/dprcomplaint.html
    description: File a complaint against a roofing contractor, private alarm contractor or other Division of Professional Regulation licensee.
  - name: Workers' compensation coverage search
    url: https://iwcc.illinois.gov/coverage.html
    description: Look up whether an Illinois contractor carries active workers' compensation insurance through the Illinois Workers' Compensation Commission.
  - name: Home repair consumer rights guide
    url: https://illinoisattorneygeneral.gov/consumer-protection/home-repair
    description: Illinois Attorney General guidance on the Home Repair and Remodeling Act, written contracts over $1,000 and home repair scams.
  - name: Illinois building codes
    url: https://cdb.illinois.gov/business/codes.html
    description: Capital Development Board overview of the statewide building code baseline, Accessibility Code and Energy Conservation Code. Building permits are issued locally.
photos:
  - file: ./photo-1.jpg
    alt: "Foellinger Auditorium University of Illinois at Urbana-Champaign closer"
    author: "Beyond My Ken"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Foellinger_Auditorium_University_of_Illinois_at_Urbana-Champaign_closer.jpg"
  - file: ./photo-2.jpg
    alt: "Mississippi/Ohio river confluence, Cairo, Illinois"
    author: "Nick Jordan"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Cairo_Ohio_River_Bridge_at_sunset.jpg"
  - file: ./photo-3.jpg
    alt: "CBQ 1926 20050716 Illinois Railway Museum"
    author: "Wikimedia Commons contributor"
    license: "CC BY-SA 2.0"
    license_url: "https://creativecommons.org/licenses/by-sa/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:CBQ_1926_20050716_Illinois_Railway_Museum.jpg"
---

Illinois licenses only a handful of trades at the state level and spreads them across three agencies. The Department of Financial and Professional Regulation (IDFPR) licenses roofing contractors—with no small-dollar or handyman exemption—and private alarm contractors, and publishes a weekly bulk dataset on Illinois Open Data alongside a daily online lookup. The Department of Public Health (IDPH) licenses plumbers, registers plumbing and lawn irrigation contractors, registers mold remediators under rules that took effect in September 2026, and licenses manufactured home installers and water well contractors. The Office of the State Fire Marshal (OSFM) licenses fire sprinkler contractors and, outside Chicago, elevator contractors, publishing active rosters as PDFs.

Illinois does not license general contractors, home builders, remodelers, electricians, HVAC contractors, handymen or landscapers at the state level, though residential jobs over $1,000 require a written contract, liability insurance and a consumer rights pamphlet under the Home Repair and Remodeling Act. Cities and counties license or register those trades locally, and Chicago runs its own municipal plumbing board with statewide reciprocity. Building permits are also local, even though a statewide structural building code baseline took effect in 2025 alongside the state plumbing, energy and accessibility codes. Pick a county or city to check local contractor licenses and building permits.
