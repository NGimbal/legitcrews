---
place: King County
kind: county
county: King
wikipedia: https://en.wikipedia.org/wiki/King_County,_Washington
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=King%20County%2C%20Washington
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: wa
rules:
  - trades: [gas]
    url: "https://www.seattle.gov/construction-and-inspections/codes/licensing-and-registration/gas-pipe-licensing"
    note: "Within the City of Seattle, anyone installing gas piping on property they do not own must hold a Seattle Gas Piping Mechanic License from SDCI (renewed annually) in addition to state contractor registration."
  - trades: [hvac]
    url: "https://www.seattle.gov/construction-and-inspections/codes/licensing-and-registration/refrigeration-licensing"
    note: "Seattle SDCI requires a local Refrigeration Contractor license to obtain refrigeration permits and issues journey refrigeration mechanic (Class A, B, or C) and refrigeration operating engineer licenses."
  - trades: [hvac]
    url: "https://www.seattle.gov/construction-and-inspections/codes/licensing-and-registration/steam-engineer-and-boiler-operator-licensing"
    note: "Seattle SDCI licenses steam engineers and boiler operators, with annual renewal and a five-year refresher course requirement."
  - trades: [registered-installer, plumbing]
    url: "https://kingcounty.gov/en/dept/dph/health-safety/environmental-health/on-site-sewage-systems/maintaining-your-system/professionals-who-can-help"
    note: "Public Health - Seattle & King County requires county Certificates of Competency or licenses for On-Site Sewage System (OSS) Master Installers, On-Site System Maintainers (OSM), and liquid waste pumpers/haulers."
  - trades: [plumbing, gas]
    url: "https://kingcounty.gov/en/dept/dph/health-safety/environmental-health/plumbing-gas-piping/applications-and-permits"
    note: "Public Health - Seattle & King County issues plumbing and gas piping permits and inspections for Seattle, Clyde Hill, and unincorporated King County; other King County cities issue their own plumbing and gas piping permits."
offices:
  - name: King County (Plumbing & Gas Contractor Guidance)
    topic: licenses
    url: "https://kingcounty.gov/en/dept/dph/health-safety/environmental-health/plumbing-gas-piping/hire-registered-contractor"
  - name: King County (OSS Septic Professionals)
    topic: licenses
    url: "https://kingcounty.gov/en/dept/dph/health-safety/environmental-health/on-site-sewage-systems/maintaining-your-system/professionals-who-can-help"
  - name: Seattle (SDCI Trade Licensing)
    topic: licenses
    url: "https://seattle.gov/construction-and-inspections/about-us/who-we-are/trade-licensing"
  - name: King County (Unincorporated Permitting)
    topic: permits
    url: "https://kingcounty.gov/en/dept/local-services/certificates-permits-licenses/permits/permits-inspections-codes-buildings-land-use"
  - name: King County (Plumbing & Gas Permits)
    topic: permits
    url: "https://kingcounty.gov/en/dept/dph/health-safety/environmental-health/plumbing-gas-piping/applications-and-permits"
  - name: Auburn
    topic: permits
    url: "https://www.auburnwa.gov/city_hall/community_development/building_services___permitting"
  - name: Bellevue
    topic: permits
    url: "https://bellevuewa.gov/city-government/departments/development/permits/commercial-building-permits"
  - name: Duvall
    topic: permits
    url: "https://duvallwa.gov/156/building-division"
  - name: Federal Way
    topic: permits
    url: "https://www.federalwaywa.gov/page/building-division"
  - name: Issaquah
    topic: permits
    url: "https://www.issaquahwa.gov/146"
  - name: Kent
    topic: permits
    url: "https://www.kentwa.gov/pay-and-apply/apply-for-a-permit/commercial-building-permits"
  - name: Kirkland
    topic: permits
    url: "https://www.kirklandwa.gov/Government/Departments/Planning-and-Building"
  - name: Medina
    topic: permits
    url: "https://www.medina-wa.gov/developmentservices/page/apply-permit"
  - name: Mercer Island
    topic: permits
    url: "https://www.mercerisland.gov/cpd/page/building-permits-commercial"
  - name: Normandy Park
    topic: permits
    url: "https://normandyparkwa.gov/community-development/permits/"
  - name: Pacific
    topic: permits
    url: "https://www.pacificwa.gov/services/community_development/building_and_permits.php"
  - name: Redmond
    topic: permits
    url: "https://www.redmond.gov/898/Development-Services"
  - name: Renton
    topic: permits
    url: "https://permitting.rentonwa.gov/#/home"
  - name: SeaTac
    topic: permits
    url: "https://www.seatacwa.gov/government/city-departments/community-and-economic-development/building-services-division"
  - name: Seattle
    topic: permits
    url: "https://seattle.gov/construction-and-inspections/resources/research-a-project"
  - name: Snoqualmie
    topic: permits
    url: "https://www.snoqualmiewa.gov/1106/Building-Permits"
  - name: Yarrow Point
    topic: permits
    url: "https://yarrowpointwa.gov/building-dept/"
todo:
  - Review terms of use and robots.txt for data.seattle.gov, Bellevue ArcGIS Open Data, MyBuildingPermit, and Accela portals before enabling scrapers
  - Verify whether City of Kent offers a public permit lookup without SSO login (permitportal.kentwa.gov redirects to sso.kentwa.gov)
  - Confirm Auburn's active public permit lookup URL (legacy permitcenter.auburnwa.gov/etrakit returned HTTP 503 on December 30, 2026) and Shoreline's January 2027 onboarding to MyBuildingPermit
resources:
  - name: King County Assessor property lookup
    url: https://kingcounty.gov/en/dept/assessor/buildings-and-property/property-value-and-information/look-up-property-information
    description: Look up King County parcel numbers, ownership, property characteristics, and tax records.
  - name: MyBuildingPermit inspection scheduling
    url: https://inspection.mybuildingpermit.com/
    description: Schedule and check building inspections across unincorporated King County and participating Eastside and South King County cities.
  - name: King County Permit Decision Dashboard
    url: https://kingcounty.gov/en/dept/local-services/certificates-permits-licenses/permits/permits-inspections-codes-buildings-land-use/permit-forms-application-materials/reports/permit-times-dashboard
    description: Tracks current review and issuance timelines for unincorporated King County building and land use permits.
  - name: Seattle SDCI Permit and Property Records (EDMS)
    url: https://web6.seattle.gov/dpd/edms/
    description: Archive of historical Seattle building permits and property documents older than 2005.
photos:
  - file: ./photo-1.jpg
    alt: "City Hall Park, King County Courthouse, and King County Administration Building, Seattle, Washington, U.S."
    author: "Joe Mabel"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Seattle_-_King_County_Courthouse_and_King_County_Administration_Building_01.jpg"
  - file: ./photo-2.jpg
    alt: "Near the summit of Granite Mountain, King County, Washington. The fire lookout at the summit is visible."
    author: "laffertyryan"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Granite_Mountain_King_County_Washington_2.jpg"
  - file: ./photo-3.jpg
    alt: "Subalpine Fir forest; McClure Rock (left center, just above forested slopes; 7385 feet)"
    author: "Walter Siegmund"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Abies_lasiocarpa_0775.JPG"
---

Washington handles general and specialty contractor registration, electrical licensing, and plumbing licensing at the state level through the Department of Labor and Industries (L&I), and cities and counties in King County do not duplicate those state trade licenses. Two important local exceptions apply: Seattle's Department of Construction and Inspections (SDCI) issues local trade licenses for gas piping mechanics, refrigeration contractors and mechanics, steam engineers and boiler operators, and registered side sewer contractors, while Public Health - Seattle & King County certifies On-Site Sewage System (OSS) master installers and maintainers countywide. Several cities, including Redmond, also maintain local side sewer contractor rosters for work in the public right-of-way.

You can verify Seattle trade and equipment licenses back to 1980 on the Seattle Services Portal without an account, and download current PDF rosters for King County OSS master installers and maintainers and Redmond side sewer contractors. For building and trade permits, Seattle publishes daily-updated public-domain datasets on data.seattle.gov for building, trade, and electrical permits alongside its Accela portal, Bellevue publishes a daily ArcGIS open-data dataset of nearly 450,000 permits, and unincorporated King County uses Accela Citizen Access. A dozen King County cities—including Bellevue, Bothell, Burien, Federal Way, Issaquah, Kenmore, Kirkland, Mercer Island, Newcastle, Sammamish, and Snoqualmie—also share the MyBuildingPermit regional search tool, which lets you look up permits by contractor name or license number and export results to Excel, while Renton provides a separate EnerGov public search portal.
