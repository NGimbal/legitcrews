---
place: Park County
kind: county
county: Park
wikipedia: https://en.wikipedia.org/wiki/Park_County,_Wyoming
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Park%20County%2C%20Wyoming
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: wy
rules:
  - trades: [general, light-commercial, hvac, plumbing, gas, electrical, low-voltage, construction-trades]
    url: "https://codelibrary.amlegal.com/codes/codywy/latest/cody_wy/0-0-0-7478"
    note: "Cody Municipal Code Title 9, Chapter 3 requires a City of Cody contractor license (approved through the Contractors Board with a Certificate of Insurance naming the city as certificate holder) for commercial and residential construction contracting within city limits, except homeowners working on their own residence or permit-exempt work. Categories include General Contractor (commercial/residential or IRC residential), Master Mechanical/HVAC (or IRC), Master Plumber including fuel gas (or IRC), Specialty Contractor (or IRC), Master Electrical (requiring Wyoming state master and electrical contractor licenses), and Low Voltage Electrical (requiring a Wyoming state low-voltage license). Reciprocity is granted under W.S. 16-6-1101."
  - trades: [general, contractor, plumbing, hvac, electrical, handyman, roofing, landscaping, construction-trades]
    url: "https://library.municode.com/wy/powell/codes/code_of_ordinances?nodeId=COOR_TIT15BUCO_CH15.28CORE"
    note: "Powell Municipal Code Chapter 15.28 requires registration with the City of Powell for general contractors, limited contractors (subcontractors, finish contractors, handymen, roofers, siding, concrete/masonry, painters, flooring, sign, fencing, and lawn sprinkler/landscaping contractors), plumbing/HVAC contractors, and electrical contractors. Property owners working on their own single- or multifamily dwelling (limited to one single-family dwelling permit per two years) and odd jobs under $500 in labor are exempt, but any hired subcontractor must be registered."
  - trades: [general, construction-trades]
    url: "https://parkcounty-wy.gov/planning-and-zoning/"
    note: "Unincorporated Park County has not adopted county building codes and does not issue local contractor licenses, Certificates of Occupancy, or Certificates of Completion. The Planning and Zoning Department requires Building/Zoning Permits, Small Wastewater System Permits, and Floodplain Development Permits under the county Development Standards and Regulations, while the Wyoming State Fire Marshal handles electrical licensing, wiring permits, and commercial or public building plan review under W.S. 35-9-108."
offices:
  - name: Park County
    topic: permits
    url: "https://parkcounty-wy.gov/planning-and-zoning/"
  - name: Cody
    topic: licenses
    url: "https://www.codywy.gov/131/Obtaining-a-Contractors-License"
  - name: Cody
    topic: permits
    url: "https://www.codywy.gov/130/Obtaining-a-Building-Permit"
  - name: Powell
    topic: licenses
    url: "https://cityofpowell.com/download/contractor-registration-form/"
  - name: Powell
    topic: permits
    url: "https://cityofpowell.com/permits-applications/"
  - name: Meeteetse
    topic: permits
    url: "https://www.townofmeeteetse.org/documents"
todo:
  - Review terms of use for Cody ArcGIS REST services and Powell WordPress Download Manager PDF before enabling automated scrapers
  - Check in early 2027 whether Cody renames or rolls over Annual_Building_Permit_Report_2026 and List_of_Licensed_Contractors_2025_master on its ArcGIS server
  - Recheck whether Cody Cityworks Public Portal adds anonymous public building permit search (currently login-gated)
  - Check whether Park County Planning and Zoning or the City of Powell launch online permit search portals or publish open-data permit datasets
resources:
  - name: City of Cody List of Licensed Contractors
    url: https://experience.arcgis.com/experience/9b0013b4cacb4573a32057360125113d
    description: Interactive ArcGIS directory of active Cody-licensed contractors with trade filters and CSV export.
  - name: City of Cody Community Development Open Data
    url: https://www.codywy.gov/480/Community-Development-Open-Data
    description: Public dashboard of Cody building permits, active contractors, planning applications, and short-term rentals.
  - name: City of Cody Cityworks Public Portal
    url: https://app06.cityworksonline.com/CLIENT_CodyWY-public/login
    description: Online portal for submitting and managing Cody building permits and contractor license applications (account required).
  - name: Park County Map Server and Property Search
    url: https://maps.terragis.net/park/map
    description: Park County GIS map server for parcel boundaries, zoning overlays, flood hazard areas, and property lookups.
  - name: Park County Planning and Zoning Applications and Fees
    url: https://parkcounty-wy.gov/planning-and-zoning/apps-fees/
    description: Fillable Building/Zoning, Floodplain, and Small Wastewater System permit applications and fee schedules for unincorporated Park County.
photos:
  - file: ./photo-1.jpg
    alt: "Park County Courthouse in Cody, Wyoming"
    author: "Richie Diesterheft from Chicago, IL, USA"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Park_county_wyoming_courthouse.jpg"
---

In Park County, Wyoming licenses electrical contractors, electricians, low-voltage installers, and water well contractors statewide, while local licensing depends on whether the job is inside a municipality or in unincorporated county areas. Unincorporated Park County has not adopted building codes and does not license contractors; instead, the Park County Planning and Zoning Department issues Building/Zoning, Floodplain, and Small Wastewater System permits, and the Wyoming State Fire Marshal handles electrical wiring permits and commercial or public plan review. Inside city limits, the City of Cody requires exam- and insurance-backed contractor licenses through its Contractors Board for general, residential (IRC), mechanical/HVAC, plumbing/gas, specialty, and electrical trades, while the City of Powell requires local contractor registration for general, limited/specialty, plumbing/HVAC, and electrical contractors (exempting odd jobs under $500 in labor). The Town of Meeteetse requires town building permits and a general town business license rather than a separate local trade-licensing board.

You can verify City of Cody licensed contractors directly through the city's public ArcGIS directory and underlying ArcGIS FeatureServer API (400 active licensees as of late 2026), and check Cody building permits from 2021 through 2026 via Cody's Community Development Open Data dashboard and public ArcGIS building permit FeatureServer (Cody's Cityworks portal is login-gated for applications). For the City of Powell, active contractor registrations are published as an updated downloadable PDF roster on the city's Permits and Applications page; Powell, Meeteetse, and unincorporated Park County do not offer public online building permit lookup portals, so permit verification goes through City Hall, Town Hall, or a Park County public records request.
