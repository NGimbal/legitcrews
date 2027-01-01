---
place: Pittsylvania County
kind: county
county: Pittsylvania
wikipedia: https://en.wikipedia.org/wiki/Pittsylvania_County,_Virginia
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Pittsylvania%20County%2C%20Virginia
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: va
rules:
  - trades: [contractor, general, home-improvement, electrical, plumbing, hvac, gas, construction-trades]
    url: "https://www.pittsylvaniacountyva.gov/239/Contractor-License-Information"
    note: "Pittsylvania County does not require a general county business license or local bonding for contractors, but enforces Virginia DPOR contractor licensing for projects over $1,000 and requires a signed affidavit stating who will perform the work at building permit application."
  - trades: [construction-trades, general, electrical, plumbing, hvac, gas]
    url: "https://www.pittsylvaniacountyva.gov/242/Building-Permits"
    note: "Pittsylvania County Community Development Building Inspections enforces the Virginia Uniform Statewide Building Code and issues building, electrical, plumbing, mechanical, and gas permits."
  - trades: [contractor, general, construction-trades]
    url: "https://www.chatham-va.gov/administration/page/chatham-business-license"
    note: "Contractors working within Town of Chatham limits must obtain a Town business license ($0.16 per $100 of gross receipts, $30 minimum) and file a town building/zoning permit application alongside a Pittsylvania County building permit."
  - trades: [contractor, general, construction-trades]
    url: "https://www.townofgretna.org/business/business-license"
    note: "Contractors working within Town of Gretna limits must obtain an annual Town BPOL business license (due March 1) and present proof of a valid Virginia DPOR contractor license before issuance or renewal."
offices:
  - name: Pittsylvania County Building Inspections (Contractor License Information)
    topic: licenses
    url: "https://www.pittsylvaniacountyva.gov/239/Contractor-License-Information"
  - name: Pittsylvania County Commissioner of the Revenue (Business Licenses)
    topic: licenses
    url: "https://www.pittsylvaniacountyva.gov/384/Business-Licenses"
  - name: Pittsylvania County Building Inspections (Building Permits)
    topic: permits
    url: "https://www.pittsylvaniacountyva.gov/242/Building-Permits"
  - name: Town of Chatham (Business Licenses)
    topic: licenses
    url: "https://www.chatham-va.gov/administration/page/chatham-business-license"
  - name: Town of Chatham (Town Forms & Building/Zoning Permits)
    topic: permits
    url: "https://www.chatham-va.gov/administration/page/town-forms"
  - name: Town of Gretna (Business Licenses)
    topic: licenses
    url: "https://www.townofgretna.org/business/business-license"
  - name: Town of Hurt (Business License & Zoning Forms)
    topic: licenses
    url: "https://www.townofhurtva.gov/government/town_forms.php"
todo:
  - Check terms of use and GIS disclaimer before enabling automated downloads from the Pittsylvania County ArcGIS FeatureServer and Laserfiche WebLink permit archive
  - Monitor Pittsylvania County's planned OpenGov Community Development online permitting portal rollout (discussed by the Board of Supervisors in November 2026) and add it once live
  - Verify whether OCR extraction of the monthly Laserfiche WebLink permit packets reliably yields contractor names and Virginia DPOR license numbers to join with the ArcGIS permit layer
resources:
  - name: Pittsylvania County Building Inspections
    url: https://www.pittsylvaniacountyva.gov/237/Building-Inspections
    description: Overview of Virginia Uniform Statewide Building Code enforcement, residential and commercial permit guides, and certificates of occupancy.
  - name: Pittsylvania County FY2027 Fee Schedule
    url: https://www.pittsylvaniacountyva.gov/DocumentCenter/View/1738/FY2027-Fee-Schedule
    description: Current Community Development building, trade, and zoning permit fee schedule effective July 1, 2026.
  - name: Pittsylvania County GIS Viewer
    url: https://experience.arcgis.com/experience/72964533b5b14058835193306c7a33bc
    description: Interactive county GIS map for looking up tax parcels, zoning districts, and property locations.
  - name: Pittsylvania County Open Data Portal
    url: https://open-data-pittsylvania.hub.arcgis.com/
    description: ArcGIS Hub catalog of downloadable county GIS layers including building permits, zoning, and inspector areas of interest.
  - name: Pittsylvania County Real Estate Data Lookup
    url: https://keyweb.pittgov.net/WebPAAS/
    description: Public property assessment and parcel lookup maintained by the Commissioner of the Revenue.
photos:
  - file: ./photo-1.jpg
    alt: "Three quarter view of the Pittsylvania County courthouse in Chatham, Virginia, 2022"
    author: "Mojo Hand"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Pittsylvania_courthouse.jpg"
---

Virginia licenses contractors and individual building tradespeople at the state level through the Department of Professional and Occupational Regulation (DPOR), and state law exempts DPOR-licensed contractors from local trade competency exams. Pittsylvania County does not require a local contractor license, bonding, or a general county business license (BPOL tax), though Building Inspections verifies state DPOR credentials and requires a signed owner or contractor affidavit before issuing a building permit for work over $1,000. Contractors working inside the incorporated towns of Chatham, Gretna, or Hurt must still obtain a local town business license and check town zoning requirements before starting work.

Because neither Pittsylvania County nor its towns maintain a local contractor registry, license lookups are handled through the Virginia DPOR portal on the Virginia state page. Building, electrical, plumbing, mechanical, and gas permits are issued by Pittsylvania County Building Inspections using PDF applications submitted in person, by mail, by fax, or by email to permits@pittgov.org. Previously issued county building permits can be reviewed online through two public sources: a spatial Building Permits layer on the county's ArcGIS Open Data portal covering 2000–2026 (permit numbers, dates, and parcel GPINs) and a Laserfiche WebLink document repository containing monthly scanned permit packets from 2017 through 2026.
