---
place: Dallas
kind: city
county: Dallas
wikipedia: https://en.wikipedia.org/wiki/Dallas
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Dallas%2C%20Texas
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: tx
rules:
  - trades: [general, roofing, home-improvement]
    url: "https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/DCH%20documents/Chapter%2052%20Administrative%20Procedures%20for%20the%20Construction%20Codes%20v2026.pdf"
    note: "Dallas City Code Chapter 52 (Administrative Procedures for the Construction Codes, Subchapter 11) requires local contractor registration with Planning & Development before pulling permits for general construction, residential and commercial remodeling, roofing, foundation repair, pools, fences, demolition, moving and paving. General contractor registration renews annually ($120 fee) with proof of general liability insurance and an established business location."
  - trades: [electrical, plumbing, hvac, gas, landscaping]
    url: "https://dallascityhall.com/departments/sustainabledevelopment/Pages/DallasNow.aspx"
    note: "State-licensed electrical, sign electrical, plumbing, mechanical (HVAC), medical gas, backflow and landscape irrigation contractors must register locally in DallasNow to pull trade permits. City registrations expire with the underlying state license, and Texas law bars cities from charging registration fees to state-licensed electricians, plumbers or HVAC contractors."
  - trades: [fire-protection, low-voltage]
    url: "https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/default.aspx"
    note: "Fire alarm and fire sprinkler contractors must hold Texas State Fire Marshal's Office registration and register locally under DallasNow's Fire Registrations module before pulling fire protection permits."
  - trades: [home-improvement]
    url: "https://codelibrary.amlegal.com/codes/dallas/latest/overview"
    note: "Dallas City Code Chapter 50 (Article X) also governs a separate local Home Repair License for residential repair work; state-licensed electrical, plumbing and mechanical contractors registered under Chapter 52 are exempt."
offices:
  - name: Dallas Planning & Development (Permitting & Inspections)
    topic: licenses
    url: "https://dallascityhall.com/departments/sustainabledevelopment/Pages/DallasNow.aspx"
  - name: Dallas Planning & Development (Permitting & Inspections)
    topic: permits
    url: "https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/default.aspx"
todo:
  - Check whether Dallas publishes a refreshed bulk contractor registration dataset on Dallas OpenData to replace the stale 2017 Active Contractors table (jhgk-eg9m)
  - Review terms of use for DallasNow (Accela) and Dallas OpenData
resources:
  - name: DallasNow portal
    url: https://aca-prod.accela.com/DALLASTX
    description: Apply for permits, register as a contractor, schedule inspections and search public records.
  - name: DallasNow property information lookup
    url: https://aca-prod.accela.com/DALLASTX/APO/APOLookup.aspx
    description: Look up permits, parcels and licensed professionals associated with a Dallas address.
  - name: Permit fee schedule and estimator
    url: https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/fees.aspx
    description: Current Planning & Development fee guide and permit fee estimate worksheet.
  - name: Current City Codes and Ordinances
    url: https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/know_code.aspx
    description: Adopted 2021 ICC codes, 2023 NEC and Chapter 52 administrative procedures with Dallas amendments.
  - name: Dallas OpenData Building Permits
    url: https://www.dallasopendata.com/Services/Building-Permits/e7gq-4sah
    description: Daily-updated public dataset of issued City of Dallas building and trade permits since January 2018.
photos:
  - file: ./photo-1.jpg
    alt: "The interior of the J. Erik Jonsson Central Library in Downtown Dallas"
    author: "Frj"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Biblioteca_Dallas_Interior.jpg"
  - file: ./photo-2.jpg
    alt: "Dallas City Hall"
    author: "Kent Wang"
    license: "CC BY-SA 2.0"
    license_url: "https://creativecommons.org/licenses/by-sa/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:DallasCityHallB.jpg"
  - file: ./photo-3.jpg
    alt: "First Baptist Church, downtown Dallas, Texas."
    author: "Joe Mabel"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0/"
    source_url: "https://commons.wikimedia.org/wiki/File:Dallas_-_First_Baptist_Church_02.jpg"
---

The City of Dallas registers contractors locally through its Planning & Development Department (Permitting & Inspections) under Chapter 52 of the Dallas City Code. Because Texas does not license general contractors, roofers or remodelers at the state level, Dallas requires annual local contractor registration for general construction, residential and commercial remodeling, roofing, foundation repair, pools, fences, demolition, paving and moving before pulling a permit, alongside a separate Chapter 50 home repair license for qualifying residential repair work. State-licensed electricians, sign electricians, plumbers, HVAC contractors, landscape irrigators and fire protection contractors must also register locally with the city to pull trade permits, though Texas law bars Dallas from charging registration fees to state-licensed electricians, plumbers or HVAC contractors.

Active contractor registrations and live permit or inspection records can be searched without logging in through DallasNow, the city's Accela Citizen Access portal launched in May 2025. For bulk permit data, Dallas OpenData publishes a daily-updated Building Permits dataset (API and CSV download) covering issued building and trade permits with contractor names since January 2018, while the older Active Contractors open-data table has not been updated since 2017.
