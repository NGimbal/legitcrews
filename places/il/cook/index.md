---
place: Cook County
kind: county
county: Cook
wikipedia: https://en.wikipedia.org/wiki/Cook_County,_Illinois
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Cook%20County%2C%20Illinois
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: il
rules:
  - trades: [general, electrical, plumbing, hvac, roofing, fire-protection, low-voltage, gas, landscaping, construction-trades]
    url: "https://www.cookcountyil.gov/service/contractor-registration"
    note: "Under Cook County Building Code Section 5.4-3, all contractors working in unincorporated Cook County must register annually with the Department of Building and Zoning ($150 initial fee and $75 annual renewal per trade, expiring December 31) and carry at least $1,000,000 in general liability insurance. Electrical contractors must hold a supervising electrician license from an Illinois municipality with an examining electrical commission; plumbing, roofing and demolition contractors must also provide their Illinois state licenses or bonds."
  - trades: [general, electrical, plumbing, hvac, construction-trades]
    url: "https://www.cookcountyil.gov/service/building-permits"
    note: "All construction work in unincorporated Cook County other than ordinary repairs under Section 102-105.3 of the Cook County Building Code requires a permit from the Department of Building and Zoning, plus signed letters of intent from Cook County-registered contractors. Incorporated cities and villages in Cook County enforce their own building permits and local contractor registrations."
  - trades: [construction-trades]
    url: "https://datacatalog.cookcountyil.gov/Environment/Asbestos-Demolition-Permits/gpmj-6p9q"
    note: "Under Cook County Code Chapter 30 (Sections 30-548 and 30-561), the Department of Environment and Sustainability requires county asbestos abatement and demolition permits across suburban and unincorporated Cook County (outside the City of Chicago) for asbestos removal and structural demolition."
  - trades: [general, electrical, plumbing, hvac, roofing, landscaping, construction-trades]
    url: "https://www.cityofevanston.org/departments/community_development/building_development_services/building_permits/contractor_registration.php"
    note: "Incorporated Cook County municipalities such as Evanston, Skokie, Orland Park, Schaumburg, Arlington Heights, Oak Park, Oak Lawn, Wilmette, Glenview and Des Plaines run their own local contractor licensing or registration programs and building permit offices separate from Cook County."
offices:
  - name: Cook County
    topic: licenses
    url: "https://www.cookcountyil.gov/service/contractor-registration"
  - name: Cook County
    topic: permits
    url: "https://www.cookcountyil.gov/service/building-permits"
  - name: Arlington Heights
    topic: permits
    url: "https://vah.com/government/permits___licenses_/citizen_self_serve_portal.php"
  - name: Barrington Hills
    topic: permits
    url: "https://barringtonhills-il.gov/building-department/"
  - name: Broadview
    topic: permits
    url: "https://broadview-il.gov/village-services/building/"
  - name: Chicago
    topic: licenses
    url: "https://www.chicago.gov/city/en/depts/bldgs/supp_info/TLdetails/SupvEL.html"
  - name: Chicago
    topic: permits
    url: "https://www.chicago.gov/city/en/dataset/building_permits.html"
  - name: Des Plaines
    topic: permits
    url: "https://www.desplainesil.gov/Departments/Community-and-Economic-Development/Building-and-Permits"
  - name: Evanston
    topic: licenses
    url: "https://www.cityofevanston.org/departments/community_development/building_development_services/building_permits/contractor_registration.php"
  - name: Evanston
    topic: permits
    url: "https://www.cityofevanston.org/departments/community_development/building_development_services/building_permits/index.php"
  - name: Glenview
    topic: licenses
    url: "https://www.glenview.il.us/659/Contractor-Registration"
  - name: Indian Head Park
    topic: permits
    url: "https://www.indianheadpark-il.gov/267/Building-Permits"
  - name: Maywood
    topic: permits
    url: "https://maywood-il.gov/services/building___code_enforcement.php"
  - name: Mount Prospect
    topic: permits
    url: "https://www.mountprospect.org/business/licenses-and-permits/building-permits"
  - name: Oak Lawn
    topic: licenses
    url: "https://www.oaklawn-il.gov/departments/community_development/building_division/contractor_licensing.php"
  - name: Oak Lawn
    topic: permits
    url: "https://oaklawn-il.gov/departments/community_development/building_division/index.php"
  - name: Oak Park
    topic: permits
    url: "https://villageview.oak-park.us/CityViewPortal/"
  - name: Orland Park
    topic: licenses
    url: "https://www.orlandpark.org/departments/development-services/permits-licenses-inspections"
  - name: River Grove
    topic: licenses
    url: "https://www.rivergroveil.gov/352/Contractors-License"
  - name: Schaumburg
    topic: permits
    url: "https://www.villageofschaumburg.com/government/community-development/permit-services"
  - name: Skokie
    topic: licenses
    url: "https://www.skokie.org/1669/Registered-Contractors"
  - name: Skokie
    topic: permits
    url: "https://www.skokie.org/204/Building-Renovation-Permits"
  - name: Tinley Park
    topic: permits
    url: "https://www.tinleypark.org/government/departments/community_development/building/building_permits.php"
  - name: Willow Springs
    topic: permits
    url: "https://www.willowsprings-il.gov/departments/building-department/"
  - name: Wilmette
    topic: licenses
    url: "https://www.wilmette.gov/185/Contractor-Licensing-Requirements"
todo:
  - "Review Cook County terms of use (https://www.cookcountyil.gov/terms-use) and municipal portal terms before enabling automated scrapers"
  - "Test whether Arlington Heights and Orland Park EnerGov Civic Access portals expose public CSV/JSON search endpoints without login and whether contractor names appear on permit detail records"
  - "Check whether Schaumburg OpenGov GraphQL public search returns contractor fields and building permit records without authentication"
  - "Note that Des Plaines EnerGov Civic Access (cityofdesplainesil-energovweb.tylerhost.net) redirects search to SSO login and Oak Park CityView requires account registration for permit and contractor applications"
resources:
  - name: CookViewer parcel and jurisdiction map
    url: https://maps.cookcountyil.gov/cookviewer/
    description: Interactive Cook County GIS map to verify whether a property lies in unincorporated Cook County or inside an incorporated municipality and to find its 14-digit PIN.
  - name: Cook County Building Permit Status Search
    url: https://bzpermits.cookcountyil.gov/permit-status/
    description: Look up unincorporated Cook County building permit review status and pay permit invoices online using the permit application number and Property Index Number (PIN).
  - name: Cook County Building and Zoning fee schedule
    url: https://www.cookcountyil.gov/content/building-and-zoning-fees
    description: Official permit, inspection and contractor registration fee schedule for unincorporated Cook County.
  - name: Cook County Open Data Catalog
    url: https://datacatalog.cookcountyil.gov/
    description: Countywide Socrata open-data portal hosting Assessor Permits, Asbestos and Demolition Permits, and property datasets.
photos:
  - file: ./photo-1.jpg
    alt: "View of Chicago from Willis Tower"
    author: "Andrew Horne"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Chicago-00.jpg"
  - file: ./photo-2.jpg
    alt: "BusseWoods6"
    author: "Alanscottwalker"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:BusseWoods6.JPG"
  - file: ./photo-3.jpg
    alt: "Evanston, IL"
    author: "Wikimedia Commons contributor"
    license: "CC0"
    license_url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    source_url: "https://commons.wikimedia.org/wiki/File:Evanston,_IL_Aerial_View.jpg"
---

Illinois licenses roofing contractors, plumbers, fire sprinkler contractors, private alarm contractors and mold remediators at the state level, but leaves general contractors, electricians, HVAC contractors and most specialty trades to local governments. In unincorporated Cook County, the Cook County Department of Building and Zoning requires all contractors to register annually by trade, carry $1,000,000 in general liability insurance, and provide underlying state licenses or municipal examining-board electrical licenses before pulling permits. Incorporated municipalities inside Cook County set their own contractor licensing or registration rules and issue their own building permits; see the separate Chicago page for City of Chicago trade licenses, home repair licenses and building permits.

You can verify contractors registered for unincorporated Cook County through the county's online Registered Contractors Search, and check countywide permit history through two Cook County Open Data Socrata APIs: the Assessor Permits dataset covering municipal and township permits countywide, and the Department of Environment and Sustainability's Asbestos and Demolition Permits dataset covering suburban and unincorporated Cook County outside Chicago. Several major Cook County suburbs also publish public contractor lookups or permit portals, including Evanston's Accela Citizen Access portal, Skokie's full Registered Contractors directory by trade, Orland Park's registered contractor PDF roster and EnerGov Civic Access portal, Arlington Heights' Civic Access portal, and Schaumburg's OpenGov portal.
