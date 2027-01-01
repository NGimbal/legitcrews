---
place: Alamance County
kind: county
county: Alamance
wikipedia: https://en.wikipedia.org/wiki/Alamance_County,_North_Carolina
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Alamance%20County%2C%20North%20Carolina
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: nc
rules:
  - trades: [general, electrical, plumbing, hvac]
    url: "https://www.alamancecountync.gov/property_records/inspections/permits/diy_projects/contractor_licensing.php"
    note: "Alamance County does not issue local trade licenses; state law requires NC licenses for all electrical, plumbing, and heating and air conditioning contractors regardless of job cost and for general contractors on projects costing $40,000 or more."
  - trades: [general, electrical, plumbing, hvac, fire-protection]
    url: "https://cityofmebanenc.gov/question/when-is-a-contractor-license-required/"
    note: "The City of Mebane enforces North Carolina's $40,000 general contractor license threshold (with a homeowner exemption affidavit for owner-occupants living in the home at least 12 months) and requires contractors pulling permits online to register their credentials through Mebane's GovWell portal."
offices:
  - name: Alamance County Inspections Department
    topic: permits
    url: "https://www.alamancecountync.gov/property_records/inspections"
  - name: Burlington
    topic: permits
    url: "https://burlingtonnc.gov/2248/Inspections-Permits"
  - name: Graham
    topic: permits
    url: "https://www.cityofgraham.com/departments/inspections/index.php"
  - name: Mebane
    topic: permits
    url: "https://cityofmebanenc.gov/building-permits/"
  - name: Mebane Contractor Registration
    topic: licenses
    url: "https://app.govwell.com/mebane-nc/638/pick"
todo:
  - Review terms of use and rate limits before enabling the Alamance County ArcGIS, Alamance County ASP.NET, Burlington SmartGov, Graham iWorQ, and Mebane GovWell/iWorQ permit scrapers
  - Check whether Alamance County ASP.NET permit detail pages expose state contractor license numbers that are omitted from the ArcGIS MapServer layer
  - Check whether Mebane GovWell generated permit PDFs include contractor names and state license numbers beyond the public record summary fields
resources:
  - name: Alamance County GIS Interactive Map
    url: https://apps.alamance-nc.com/CountyGISMap/default.aspx
    description: Look up parcels, zoning, and property boundaries across Alamance County.
  - name: Alamance County Real Estate Tax System
    url: https://property.spatialest.com/nc/alamance#/
    description: Search Alamance County property ownership, parcel numbers, and tax assessment records.
  - name: Burlington Development Dashboard
    url: https://burlingtonnc.gov/2689/Burlington-Development-Dashboard
    description: Interactive ArcGIS dashboard tracking major commercial, residential, and subdivision projects in Burlington since 2021.
  - name: City of Graham Inspections Fee Schedule
    url: https://www.cityofgraham.com/Documents/Departments/Inspections/Fee%20Schedule.pdf?t=202608170817120
    description: Official permit and inspection fee schedule for the City of Graham.
photos:
  - file: ./photo-1.jpg
    alt: "Alamance County Courthouse, Graham, NC"
    author: "Warren LeMay"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Alamance_County_Courthouse,_Graham,_NC.jpg"
  - file: ./photo-2.jpg
    alt: "Alamance Cotton Mill Edwin M Holt photograph 1837"
    author: "Unknown author Unknown author"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Alamance_Cotton_Mill_Edwin_M_Holt_photograph_1837.jpg"
  - file: ./photo-3.jpg
    alt: "I40i85NC"
    author: "Wikimedia Commons contributor"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:I40i85NC.jpg"
---

North Carolina licenses construction contractors at the state level, so Alamance County and its cities do not issue separate local trade licenses for general, electrical, plumbing, HVAC, or fire sprinkler work. General contractors need a state license for projects costing $40,000 or more, while electrical, plumbing, gas, HVAC, and fire sprinkler contractors must hold a state license at any dollar amount. The City of Burlington no longer issues general business licenses, and while the City of Mebane asks building and trade contractors to submit an online contractor registration through its GovWell portal before pulling permits, that registration records state credentials rather than issuing a separate municipal trade license.

Verify a contractor's license through the North Carolina state licensing boards listed on the state page. Building and trade permits are split across four local offices: Alamance County Inspections covers unincorporated areas plus Elon, Gibsonville, Green Level, Haw River, Ossipee, Swepsonville, and the Village of Alamance, with both an online permit search portal and a nightly updated ArcGIS REST MapServer. Burlington, Graham, and Mebane run their own permitting offices with public online permit lookups through Burlington SmartGov (including public permit reports), Graham's iWorQ portal, and Mebane's GovWell public dashboard alongside its legacy iWorQ search.
