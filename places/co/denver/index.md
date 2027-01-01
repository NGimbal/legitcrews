---
place: Denver County
kind: county
county: Denver
wikipedia: https://en.wikipedia.org/wiki/Denver_County,_Colorado
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Denver%20County%2C%20Colorado
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: co
rules:
  - trades: [general, contractor, home-improvement, roofing, construction-trades]
    url: "https://denvergov.org/files/assets/public/v/3/community-planning-and-development/documents/ds/building-codes/policies/dcbc_120a.pdf"
    note: "Under Denver Commercial Building Code Administrative Section 120 (Policy 25-DCBC 120A), Community Planning and Development licenses General Contractor Class A, Building Contractor Class B and B2, Residential Building Contractor Class C, Demolition Class A and B, Moving, and over 30 Specialty Class D trades (including roof covering and waterproofing, residential shingles, metal roofing, non-structural residential remodel, open decks, siding, masonry, concrete, and drywall). Each license requires an approved Supervisor Certificate holder and minimum insurance ($1M/$2M general liability and workers' compensation). Denver does not reciprocate licenses from other counties or states."
  - trades: [hvac, gas]
    url: "https://denvergov.org/files/assets/public/v/3/community-planning-and-development/documents/ds/building-codes/policies/dcbc_120a.pdf"
    note: "Community Planning and Development licenses mechanical and fuel-gas trades locally, including Heating and Ventilating Class A and B, Residential HVAC, Refrigeration Class A and B, Steam and Hot Water, Hot Water, Boilermaker, and Gas Service contractors. Each license requires a matching Denver Supervisor Certificate and renews every three years."
  - trades: [electrical, plumbing]
    url: "https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Community-Planning-and-Development/Contractor-Licensing"
    note: "State-licensed electrical and plumbing contractors must hold a local Denver Electrical Registration or Plumbing Registration Class A before pulling permits. A State of Colorado Master Electrician or Master Plumber license and state contractor card substitute for a Denver supervisor certificate; electrical registration renews every three years at no fee."
  - trades: [fire-protection, low-voltage]
    url: "https://denvergov.org/files/assets/public/v/3/community-planning-and-development/documents/ds/building-codes/policies/dcbc_120a.pdf"
    note: "Community Planning and Development licenses Fire Protection Contractors (Class A, B, and C), Electrical Signal Contractors (fire alarm, detection, and low-voltage signaling up to 48V), and Access Control System Contractors. Fire Protection Class A and B applicants must also hold a current State of Colorado Fire Suppression certificate."
offices:
  - name: Denver Community Planning and Development
    topic: licenses
    url: "https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Community-Planning-and-Development/Contractor-Licensing"
  - name: Denver Community Planning and Development
    topic: permits
    url: "https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Community-Planning-and-Development/E-permits"
todo:
  - Review terms of use for Denver Open Data Catalog (CC BY 3.0) and Accela e-permits portal before enabling automated scraping
  - Check whether Community Planning and Development publishes a bulk open-data export of active contractor licenses or if CORA is required
resources:
  - name: Denver e-Permits (Accela)
    url: https://aca-prod.accela.com/DENVER/Default.aspx
    description: Search contractor licenses, building and trade permits, plan review status, and inspection history online.
  - name: Verify a contractor's license
    url: https://aca-prod.accela.com/DENVER/GeneralProperty/PropertyLookUp.aspx?isLicensee=Y
    description: Look up licensed Denver contractors by license type, license number (LIC########), business name, address, or phone.
  - name: Contractor licensing fees
    url: https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Community-Planning-and-Development/Contractor-Licensing/CL-Resources-and-Downloads/Fees-for-Contractor-Licenses-and-Supervisor-Certificates
    description: Current fee schedule for Denver contractor licenses, supervisor certificates, and right-of-way licenses.
  - name: Denver inspections dashboard
    url: https://www.denvergov.org/inspectionslist
    description: Check scheduled inspections and 2-hour inspector estimated arrival windows.
  - name: Denver Property Assessment and Tax Records
    url: https://www.denvergov.org/property
    description: Verify whether an address is inside the City and County of Denver and view parcel records.
  - name: Denver Open Data Catalog
    url: https://opendata-geospatialdenver.hub.arcgis.com/
    description: Download daily residential, commercial, and demolition permit datasets as CSV, GeoJSON, or via ArcGIS REST API.
photos:
  - file: ./photo-1.jpg
    alt: "Skyline of Denver, Colorado, the 19th-most populous city in the United States (715,522)."
    author: "Quintin Soloviev"
    license: "CC BY 4.0"
    license_url: "https://creativecommons.org/licenses/by/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Denver,_Colorado_skyline_(cropped_3x5).jpg"
  - file: ./photo-2.jpg
    alt: "The Lola and Rob Salazar Student Wellness Center and CU Denver Student Commons Building."
    author: "Nove1986"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:CU_Denver_Student_Wellness_Center_and_Student_Commons_Building_on_the_Downtown_Denver_Campus_.jpg"
  - file: ./photo-3.jpg
    alt: "I took photo at Denver, CO, with Canon camera."
    author: "Billy Hathorn"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Broncho_Buster,_Denver,_CO_IMG_5544.JPG"
---

The City and County of Denver is a consolidated city-county, and Community Planning and Development (CPD) licenses contractors locally across nearly all building and trade scopes. General and building contractors must hold a Denver Class A, B, B2, or C license, while roofers, remodelers, concrete, masonry, siding, and other specialty trades hold Specialty Class D licenses, and mechanical, HVAC, gas service, refrigeration, demolition, fire protection, and low-voltage electrical signal contractors hold their own local licenses backed by a certified supervisor. Denver does not reciprocate licenses from other counties or states. Electricians and plumbers are licensed by the state of Colorado through DORA, and fire suppression contractors register with the state Division of Fire Prevention and Control, but all three must also register or hold a corresponding local Denver license before pulling city permits.

You can verify a Denver contractor license or search building and trade permits online through Denver's Accela e-Permits portal using a license number, business name, record number, or street address. While CPD does not publish a bulk open-data download of active contractor licenses, the Denver Open Data Catalog publishes daily ArcGIS FeatureServer APIs and downloadable tables for residential construction permits, commercial construction permits, and demolition permits issued since June 2015, each listing the contractor name, valuation, address, and permit dates.
