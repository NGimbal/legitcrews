---
place: Will County
kind: county
county: Will
wikipedia: https://en.wikipedia.org/wiki/Will_County,_Illinois
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Will%20County%2C%20Illinois
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: il
rules:
  - trades: [general, contractor, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://codelibrary.amlegal.com/codes/willcounty/latest/willcounty_il/0-0-0-7780"
    note: "Will County Code Chapter 150 and the Land Use Department Building Division require contractors working in unincorporated Will County to register annually ($150 general contractor, $250 general contractor with trades, $75 subcontractor per trade, $150 construction manager; half-price after July 1) with a $10,000 license and permit surety bond (exempt for plumbing), $1,000,000 general liability insurance and workers' compensation coverage or a no-employee affidavit. Electrical contractors must file a valid Illinois municipal electrical license per 65 ILCS 5/11-33-1, and roofing and plumbing contractors must file active state licenses."
  - trades: [general, contractor, electrical, plumbing, hvac, roofing, fire-protection, low-voltage, construction-trades]
    url: "https://www.joliet.gov/Government/Departments/Community-Development/Building-Inspections/Building-Code-Information"
    note: "Joliet requires all contractors and subcontractors performing permitted work to register with Building & Inspectional Services before permit issuance (no fee except Sign Erectors and HVAC testing) with a Certificate of Insurance naming the City of Joliet as certificate holder. Electrical contractors must hold an accepted Illinois municipal electrical license, HVAC/mechanical/refrigeration contractors must pass Joliet HVAC testing or hold an accepted municipal HVAC license, plumbing/roofing/fire-sprinkler/fire-alarm/elevator contractors must file state licenses, and electrical, plumbing (notarized), HVAC, generator and solar/EV jobs require per-project Letters of Intent."
  - trades: [general, contractor, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://www.cityoflockport.net/305/Contractor-Registration"
    note: "Lockport Municipal Code § 115.05 requires all contractors and subcontractors performing permitted work (other than homeowners working on their own personal residence) to obtain an annual certificate of registration ($100 fee), file a $20,000 surety bond and carry general liability ($500,000 occurrence / $1,000,000 aggregate) and workers' compensation insurance."
  - trades: [general, contractor, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://www.newlenox.net/179/Contractor-Registration"
    note: "New Lenox requires all contractors and subcontractors to register annually with Community Development ($150 fee, $10,000 surety bond, general liability and workers' compensation insurance) before any building permit is issued."
  - trades: [general, contractor, electrical, plumbing, hvac, roofing, construction-trades]
    url: "https://shorewoodil.gov/departments/building_department/contractor_registration.php"
    note: "Shorewood Municipal Code requires annual contractor registration with the Chief Building Official, including bond, insurance and proof of Illinois state licensure for state-regulated trades; the village publishes downloadable PDF rosters of currently registered contractors by company name and by trade."
offices:
  - name: Will County Land Use Department (Building Division)
    topic: licenses
    url: "https://willcounty.gov/County-Offices/Economic-Development/Will-County-Land-Use-Department/Development-Services-Division/Building"
  - name: Will County Land Use Department (Building Division)
    topic: permits
    url: "https://co-will-il.smartgovcommunity.com/Public/Home"
  - name: Joliet Building & Inspectional Services
    topic: licenses
    url: "https://www.joliet.gov/Government/Departments/Community-Development/Building-Inspections/Building-Code-Information"
  - name: Joliet Building & Inspectional Services
    topic: permits
    url: "https://www.joliet.gov/Government/Departments/Community-Development/Building-Inspections/Building-Permit-Forms"
  - name: Bolingbrook Building Division
    topic: licenses
    url: "https://bolingbrookil.portal.opengov.com/categories/1085/record-types/6592"
  - name: Bolingbrook Building Division
    topic: permits
    url: "https://www.bolingbrook.gov/forms_permits"
  - name: Plainfield Building & Code Enforcement
    topic: licenses
    url: "https://plainfieldil.portal.opengov.com/"
  - name: Plainfield Building & Code Enforcement
    topic: permits
    url: "https://www.plainfieldil.gov/departments/building-and-code-enforcement"
  - name: Romeoville Building Division
    topic: licenses
    url: "https://www.romeoville.org/321/Contractors-Registration"
  - name: Romeoville Building Division
    topic: permits
    url: "https://romeovilleil.portal.opengov.com/"
  - name: New Lenox Building Department
    topic: licenses
    url: "https://www.newlenox.net/179/Contractor-Registration"
  - name: New Lenox Building Department
    topic: permits
    url: "https://www.newlenox.net/180/Online-Permitting"
  - name: Lockport Building Services
    topic: licenses
    url: "https://www.cityoflockport.net/305/Contractor-Registration"
  - name: Lockport Building Services
    topic: permits
    url: "https://www.cityoflockport.net/480/Building-Permits-Information"
  - name: Shorewood Building Department
    topic: licenses
    url: "https://shorewoodil.gov/departments/building_department/contractor_registration.php"
  - name: Frankfort Building Services
    topic: permits
    url: "https://bsaonline.com/Home/MunicipalityHome?uid=2965"
todo:
  - "Review terms of use on Will County SmartGov, OpenGov (Bolingbrook, Plainfield, Romeoville) and BS&A Online (New Lenox, Frankfort) before enabling automated scrapers"
  - "Test ViewpointCloud GraphQL search responses on Bolingbrook, Plainfield and Romeoville OpenGov portals to confirm whether contractor names and license numbers are returned on public permit and registration records"
  - "Test Will County SmartGov ApplicationSearchAdvanced date-range queries to confirm pagination limits and exact contractor fields returned"
  - "Check whether Joliet launches a public online permit or registered contractor lookup portal beyond its current email/drop-box and commercial e-Plan submittal workflow"
resources:
  - name: Will County SmartGov Parcel Search
    url: "https://co-will-il.smartgovcommunity.com/Parcels/ParcelHome"
    description: Search unincorporated Will County parcels by address or PIN (without dashes) to view associated land-use and building permit activity.
  - name: Will County Contractor Registration Application
    url: "https://willcounty.gov/County-Offices/Economic-Development/Land-Use/Building-Division/FileId/3092"
    description: Official Will County contractor registration form detailing fees, $10,000 surety bond, liability insurance and trade license submittal requirements.
  - name: Joliet Contractor Registration Guide
    url: "https://www.joliet.gov/files/assets/city/v/1/building-amp-inspections/documents/contractor_registration_guide.pdf"
    description: Trade-by-trade matrix of license, insurance, bond and Letter of Intent requirements for contractors working in the City of Joliet.
  - name: Will County GIS REST Services
    url: "https://gis.willcountyillinois.com/hosting/rest/services"
    description: County GIS directory providing parcel, zoning, tax district and utility map services (no public building permits layer is published).
  - name: Plainfield GIS Maps Portal
    url: "https://plainfieldgis.maps.arcgis.com/home"
    description: Interactive ArcGIS mapping hub for verifying Plainfield municipal boundaries, zoning and construction projects.
photos:
  - file: ./photo-1.jpg
    alt: "Flanders House in Plainfield (1840)"
    author: "Teemu008 from Palatine, Illinois"
    license: "CC BY-SA 2.0"
    license_url: "https://creativecommons.org/licenses/by-sa/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Flanders_House_(5978683004).jpg"
  - file: ./photo-2.jpg
    alt: "Bison at Midewin National Tallgrass Prairie in Will County, Illinois."
    author: "QuartierLatin1968"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Midewin_bison_2016-06-05_16.32.59_crop3.jpg"
  - file: ./photo-3.jpg
    alt: "2020aug-derecho-tornado-damage-Kendall-Will-County-Illinois"
    author: "National Weather Service in Chicago"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:2020aug-derecho-tornado-damage-Kendall-Will-County-Illinois.jpg"
---

Illinois licenses roofers, plumbers, plumbing and irrigation contractors, fire sprinkler contractors, private alarm contractors, elevator contractors and mold remediators at the state level, while leaving general contractors, electricians and HVAC contractors to local governments. In unincorporated Will County, the Land Use Department's Building Division requires contractors to register annually with a $10,000 surety bond (exempt for plumbers), $1,000,000 in general liability insurance, workers' compensation coverage or a no-employee affidavit, and copies of applicable state or Illinois municipal electrical licenses. Incorporated municipalities set their own rules: Joliet requires free contractor registration for most trades along with municipal electrical or HVAC licenses and per-project Letters of Intent for mechanical trades, while Bolingbrook, Plainfield, Romeoville, New Lenox, Lockport, Frankfort and Shorewood each require annual local contractor registration with bonds and insurance before pulling building permits.

Public online lookup varies by jurisdiction across Will County. Unincorporated Will County permits can be searched without a login on the county's SmartGov Advanced Search portal, including by primary contractor, parcel number, address or permit dates. Bolingbrook, Plainfield and Romeoville all run public OpenGov portals where residents can search permits—and in Plainfield and Romeoville, contractor registrations and licenses—without signing in, while New Lenox and Frankfort offer public BS&A Online building department record searches. Shorewood publishes downloadable PDF rosters of currently registered contractors sorted by company name and by trade, whereas Joliet and Lockport do not publish a public online permit or contractor search portal.
