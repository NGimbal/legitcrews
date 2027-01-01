---
place: Bonneville County
kind: county
county: Bonneville
wikipedia: https://en.wikipedia.org/wiki/Bonneville_County,_Idaho
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Bonneville%20County%2C%20Idaho
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: id
rules:
  - trades: [contractor, general, light-commercial, roofing]
    url: "https://www.idahofallsidaho.gov/DocumentCenter/View/179/Chapter-7---Building-Contractors-PDF"
    note: "Idaho Falls City Code Title 4, Chapter 7 requires a City of Idaho Falls Building Contractor License (in addition to Idaho DOPL registration) for work requiring a building permit inside city limits: Class A (all buildings), Class B (buildings up to 3 stories), Class C (1- and 2-family residential), and Class D (subcontractors including roofing, concrete, drywall, framing, masonry, and telecommunications). Qualification requires an ICC exam, qualifying bachelor's degree, or reciprocity (UT, AZ, OR, CA, FL), with annual renewal and continuing education; homeowners working on their own single-family residence and state-licensed electricians, plumbers, and HVAC contractors are exempt from the city building contractor license."
  - trades: [public-work, contractor]
    url: "https://www.idahofallsidaho.gov/363/Right-Of-Way-Licenses-Permits"
    note: "Idaho Falls City Code Title 4, Chapter 5 requires a Public Works Right-of-Way License and permit before excavating or placing concrete, asphalt, curbs, gutters, sidewalks, driveways, or utility lines in city public rights-of-way."
  - trades: [fire-protection]
    url: "https://www.idahofallsidaho.gov/DocumentCenter/View/149/Chapter-10---International-Fire-Code-PDF"
    note: "Idaho Falls City Code Title 7, Chapter 10 requires contractors installing, modifying, or servicing fire sprinklers, fire alarms, commercial hood suppression systems, or fire pumps in Idaho Falls to hold an annual City of Idaho Falls Fire Department Life Safety License."
  - trades: [fire-protection]
    url: "https://cityofammon.us/departments/fire"
    note: "The City of Ammon and Bonneville County Fire District 1 require contractors and vendors designing, installing, or servicing fire extinguishers, fire alarm systems, fire sprinkler systems, hood fire suppression systems, and fire pumps in Ammon to hold an annual Ammon Life Safety License (applied for online via Civic Review)."
offices:
  - name: Bonneville County
    topic: permits
    url: "https://bonneville-county-planning-and-zoning-bonneville.hub.arcgis.com/"
  - name: Idaho Falls
    topic: licenses
    url: "https://www.idahofallsidaho.gov/1366/Contractor-Licensing"
  - name: Idaho Falls
    topic: permits
    url: "https://www.idahofallsidaho.gov/269/Building"
  - name: Ammon
    topic: permits
    url: "https://cityofammon.us/services/building-permits/"
  - name: Ammon
    topic: licenses
    url: "https://cityofammon.us/services/business-license/"
todo:
  - Review terms of use for Idaho Falls GIS REST services (cifgis.idahofalls.gov) and PDF rosters before enabling automated scraping
  - Submit a JustFOIA public records request to the City of Idaho Falls to determine whether an active Class A–D licensed building contractor roster and full Cityworks building permit export are available in bulk
  - Verify whether Bonneville County's ArcGIS Online Permits MapServer (gis.bonnevillecountyidaho.gov) becomes publicly resolvable or whether permit logs require a county public records request
resources:
  - name: Bonneville County Parcel & Zoning Maps
    url: https://bonneville-county-maps-bonneville.hub.arcgis.com/
    description: Interactive ArcGIS Hub with Bonneville County's Parcel Viewer, Public Zoning Viewer, Flood Zone Map, and Road Construction map.
  - name: Idaho Falls Interactive GIS Maps
    url: https://www.idahofallsidaho.gov/332/Maps
    description: City of Idaho Falls interactive zoning, utility, development, impact fee, and construction project maps.
  - name: Idaho Falls Public Records Portal (JustFOIA)
    url: https://idahofallsid.justfoia.com/publicportal/home/newrequest
    description: Online portal for requesting City of Idaho Falls public records, including active contractor license lists or building permit records not published on the open GIS server.
  - name: Bonneville County Electrical & Plumbing Permits Notice
    url: https://www.bonnevillecountyidaho.gov/county-news/electrical-and-plumbing-permits
    description: Official announcement confirming that Bonneville County assumed electrical and plumbing permitting and inspections from Idaho DOPL on January 20, 2026.
photos:
  - file: ./photo-1.jpg
    alt: "Bonneville County, Idaho, Elections Office on North Capitol Avenue in Idaho Falls"
    author: "PA Uploader"
    license: "CC0"
    license_url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
    source_url: "https://commons.wikimedia.org/wiki/File:Bonneville_County_Elections_office.jpg"
---

Across unincorporated Bonneville County and smaller municipalities such as Ammon, Iona, Ucon, and Swan Valley, general and remodeling contractors register with the Idaho Contractors Board (DOPL) for jobs of $2,000 or more, and electrical, plumbing, HVAC, and public works trades hold state DOPL licenses. The City of Idaho Falls is a major exception: under City Code Title 4, Chapter 7, contractors performing work that requires a building permit inside Idaho Falls city limits must also hold a local City of Idaho Falls Building Contractor License (Class A, B, C, or D for trades such as roofing, concrete, framing, drywall, and masonry), plus a Public Works Right-of-Way License for street, sidewalk, curb, or utility work in city rights-of-way. Both Idaho Falls and Ammon also require a local annual Life Safety License for fire protection contractors servicing fire sprinklers, alarms, hood suppression systems, and fire pumps.

Building and trade permits are issued locally by each jurisdiction rather than by the state: unincorporated Bonneville County processes building, HVAC, and—as of January 20, 2026—electrical and plumbing permits through Cityworks Online, Idaho Falls handles building, trade, and contractor license applications through its own Cityworks Online portal, and Ammon issues building and trade permits through BluePrince. All three permitting portals require user accounts and do not provide anonymous public permit or license lookups on their login pages. However, Idaho Falls publishes a public PDF roster of Right-of-Way concrete and excavation contractors, an open ArcGIS REST API of impact-fee new-construction building permits updated quarterly, and an open ArcGIS REST API of active, scheduled, and completed municipal construction projects that includes contractor contact details.
