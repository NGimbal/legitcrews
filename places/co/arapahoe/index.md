---
place: Arapahoe County
kind: county
county: Arapahoe
wikipedia: https://en.wikipedia.org/wiki/Arapahoe_County,_Colorado
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Arapahoe%20County%2C%20Colorado
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: co
rules:
  - trades: [general, light-commercial, home-improvement, roofing, hvac, fire-protection, construction-trades]
    url: "https://www.arapahoeco.gov/Your-County/County-Departments/Public-Works-and-Development/PWD-Divisions/Building/Contractor-Licensing"
    note: "Unincorporated Arapahoe County requires all building, mechanical, roofing, solar (NABCEP-certified), retaining wall/fence, fire alarm (NICET-certified) and specialty contractors to hold an annual county contractor license (Classes A, B, C and D) with general liability insurance ($1M per occurrence / $2M aggregate) and ICC or reciprocal certification where required. State-licensed electrical, plumbing, radon and water conditioning contractors must register with the county before pulling permits."
  - trades: [general, light-commercial, home-improvement, roofing, hvac, fire-protection, public-work, registered-installer, construction-trades]
    url: "https://www.auroragov.org/business_services/building_division/contractor_licensing_and_lookup"
    note: "The City of Aurora licenses Commercial, Residential and Limited Commercial building contractors, mechanical systems, roofing, remodeling, demolition, sign, swimming pool, mobile home installer, right-of-way and fire alarm/extinguishing/sprinkler contractors (requiring ICC exams, NICET/DFPC credentials or documented experience). State-licensed electricians and plumbers do not need a separate Aurora trade license but must keep current Colorado master and contractor licenses on file with the Building Division."
  - trades: [general, light-commercial, home-improvement, roofing, hvac, low-voltage, landscaping, public-work, construction-trades]
    url: "https://www.centennialco.gov/Online-Services/Apply-or-Renew-a-Contractor-License"
    note: "Under Municipal Code Sec. 6-3-20, the City of Centennial issues annual licenses for General Contractors (Classes A, B and C), HVAC, Roofing/Carpentry and other Trade Contractors, Low Voltage, Asphalt Paving, Concrete & Form, Demolition, Excavating and Utility contractors, accepting ICC exams or reciprocal Denver/Aurora licenses. State-licensed electrical contractors register at no fee, and plumbing contractors must hold a Colorado Master Plumber license."
  - trades: [general, light-commercial, home-improvement, roofing, hvac, landscaping, public-work, construction-trades]
    url: "https://www.littletonco.gov/Government/Departments/Community-Development/Building-Services-Permit-Center/Contractor-Licensing-Renewal"
    note: "Under Littleton City Code Title 3, Chapter 16, contractors working within Littleton city limits must hold an annual city license or registration certificate (Classes A, B, C and D, Class M right-of-way contractors, and arborists), expiring December 31 each year. Electrical and plumbing contractors must match their current Colorado DORA license records."
  - trades: [general, light-commercial, home-improvement, roofing, hvac, construction-trades]
    url: "https://www.englewoodco.gov/government/city_departments/building_codes/contractor_license/index.php"
    note: "The City of Englewood requires a local contractor license or certificate of registration (Classes A, B, C, D specialty trades and HVAC, with ICC examination requirements) to perform construction work inside city limits. Electrical and plumbing contractors register under Class R using their Colorado state master and contractor licenses."
  - trades: [general, light-commercial, home-improvement, roofing, hvac, landscaping, construction-trades]
    url: "https://www.greenwoodvillage.com/2811/Contractor-Licensing"
    note: "The City of Greenwood Village licenses contractors across five tiers: License A (Commercial), Level B (Residential), Level C (Specialized: pools, tennis courts, solar), Level D (Individual Trade: roofing, siding, framing, mechanical, plumbing, demolition, signs, landscaping and repairs) and Level E (Electrical/Plumbing contractors pulling permits independently, no fee)."
offices:
  - name: Arapahoe County
    topic: licenses
    url: "https://www.arapahoeco.gov/Your-County/County-Departments/Public-Works-and-Development/PWD-Divisions/Building/Contractor-Licensing"
  - name: Arapahoe County
    topic: permits
    url: "https://www.arapahoeco.gov/Your-County/County-Departments/Public-Works-and-Development/Licenses-Permits-and-Approvals"
  - name: Aurora
    topic: licenses
    url: "https://www.auroragov.org/business_services/building_division/contractor_licensing_and_lookup"
  - name: Aurora
    topic: permits
    url: "https://www.auroragov.org/business_services/building_division/permits"
  - name: Centennial
    topic: licenses
    url: "https://www.centennialco.gov/Online-Services/Apply-or-Renew-a-Contractor-License"
  - name: Centennial
    topic: permits
    url: "https://www.centennialco.gov/Online-Services/Apply-for-a-Building-Permit"
  - name: Englewood
    topic: licenses
    url: "https://www.englewoodco.gov/government/city_departments/building_codes/contractor_license/index.php"
  - name: Englewood
    topic: permits
    url: "https://www.englewoodco.gov/government/city_departments/building_codes/index.php"
  - name: Littleton
    topic: licenses
    url: "https://www.littletonco.gov/Government/Departments/Community-Development/Building-Services-Permit-Center/Contractor-Licensing-Renewal"
  - name: Littleton
    topic: permits
    url: "https://www.littletonco.gov/Government/Departments/Community-Development/Building-Services-Permit-Center"
  - name: Greenwood Village
    topic: licenses
    url: "https://www.greenwoodvillage.com/2811/Contractor-Licensing"
  - name: Greenwood Village
    topic: permits
    url: "https://www.greenwoodvillage.com/2502/Building-Permits-Inspections"
todo:
  - Review Aurora Data Download Disclaimer and Centennial GIS terms before enabling the ags.auroragov.org and maps.centennialco.gov ArcGIS REST permit scrapers
  - Check whether Arapahoe County Accela Customer Access (aca-prod.accela.com/ARAPAHOE/) allows programmatic lookup with a free account or whether a public records export is needed for unincorporated county permits and licenses
  - Confirm quarterly PDF URL rotation on englewoodco.gov before automating the Englewood Active Licensed Contractors roster
  - Research contractor licensing and permit portals for smaller Arapahoe County municipalities (Cherry Hills Village, Sheridan, Glendale, Columbine Valley, Foxfield, Bennett, Deer Trail)
resources:
  - name: Arapahoe County Property Jurisdiction Lookup
    url: https://www.arapahoeco.gov/Your-County/County-Departments/Assessor/Arapahoe-Maps-GIS/Address-Parcel-Info
    description: Verify whether a property is in unincorporated Arapahoe County or inside an incorporated city before checking licenses or pulling permits.
  - name: Arapahoe County Estimated Building Inspection Times
    url: https://gis.arapahoegov.com/PWD_Insp_Report
    description: Check daily estimated inspection windows for unincorporated Arapahoe County building permits.
  - name: Arapahoe Open Data Hub
    url: https://arapahoe-open-data-arapahoegov.hub.arcgis.com/
    description: County GIS maps, parcels, zoning and municipal boundary datasets.
  - name: Aurora Building Permits Map
    url: https://experience.arcgis.com/experience/25e68ba47119437cb4bf6bdeea6fbea4
    description: Interactive ArcGIS map of City of Aurora building permits.
  - name: Littleton Licensed Contractor Dashboard
    url: https://app.powerbigov.us/view?r=eyJrIjoiY2EzYjhmOWYtODhhZi00MWY5LWE1ZDUtYmNmNDEzNDg2MzQ0IiwidCI6ImMxNTJmOGRmLWNmYzMtNGNlZS04ZTUwLWM3NmM0ZTczODZlZiJ9
    description: Public Power BI dashboard of currently licensed contractors in the City of Littleton.
  - name: Centennial Contractor License Classifications and Fees
    url: https://www.centennialco.gov/files/sharedassets/public/v/9/documents/building/contractor-license-classification-and-fee-schedule-ada.pdf
    description: Official City of Centennial contractor license classes, ICC/reciprocal exam rules and annual fees.
photos:
  - file: ./photo-1.jpg
    alt: "Little Dry Creek in Englewood, Colorado"
    author: "Sesamehoneytart"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Little_Dry_Creek.JPG"
  - file: ./photo-2.jpg
    alt: "Arapahoe County Justice Center"
    author: "Jeffrey Beall"
    license: "CC BY 3.0"
    license_url: "https://creativecommons.org/licenses/by/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Arapahoe_County_Justice_Center.JPG"
---

Colorado licenses electricians, plumbers, fire suppression system contractors and manufactured home installers at the state level, while general contractors, roofers, HVAC/mechanical contractors, remodelers and most specialty trades are licensed locally. In Arapahoe County, licensing and building permitting are split strictly by municipal boundaries: Arapahoe County's Building Division only regulates unincorporated areas, while Aurora, Centennial, Littleton, Englewood, Greenwood Village and smaller municipalities each operate their own contractor licensing and permit programs. Across these jurisdictions, state-licensed electrical and plumbing contractors do not take a second local trade exam, but they still must register their Colorado DORA credentials with the county or city before pulling permits.

Where you look up licenses and permits depends on the property's jurisdiction. Aurora publishes a public Online Contractor Lookup table alongside an ArcGIS REST API covering more than 161,000 building permits (`ags.auroragov.org/aurora/rest/services/OpenData/MapServer/44`), and Centennial exposes both its Tyler EnerGov Self-Service Portal and an ArcGIS REST table with nearly 168,000 building permits (`maps.centennialco.gov/arcgis/rest/services/EPL_Permit/MapServer/0`). Littleton provides public contractor and permit searches through eTRAKiT plus a Power BI contractor dashboard, Englewood offers anonymous guest search in its iMS portal alongside a quarterly PDF roster of active licensed contractors, Greenwood Village hosts a public Power BI contractor search tool, and unincorporated Arapahoe County manages permits and contractor licensing through its Accela Customer Access portal (which requires a free account login to search records).
