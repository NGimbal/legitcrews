---
place: Montgomery County
kind: county
county: Montgomery
wikipedia: https://en.wikipedia.org/wiki/Montgomery_County,_Maryland
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Montgomery%20County%2C%20Maryland
status: confirmed
researched: 2026-12-30
reviewed: false
licensed_by: md
rules:
  - trades: [general, contractor]
    url: "https://www.montgomerycountymd.gov/office-consumer-protection/business-education-registration-unit-bear/new-home-builders-new-home-sellers"
    note: "Under Montgomery County Code Chapter 31C and Maryland Business Regulation section 4.5-304, any business that constructs or sells new residential homes in Montgomery County must register with the Montgomery County Office of Consumer Protection (OCP) as a New Home Builder (valid two years) rather than only with the Maryland Attorney General. Residential remodeling and repair contractors are licensed at the state level by MHIC."
  - trades: [plumbing, gas]
    url: "https://www.wsscwater.com/work-with-us/plumbing-and-inspections/plumber-information-and-licenses"
    note: "Montgomery County is served by the Washington Suburban Sanitary Commission (WSSC Water), which is exempt from the Maryland State Board of Plumbing and operates its own plumbing and fuel gas licensing, permitting, and inspection program. Plumbing and gasfitting work must be performed by a WSSC Water-licensed master or journeyman plumber or gasfitter registered with WSSC."
  - trades: [fire-protection]
    url: "https://www.montgomerycountymd.gov/department-permitting-services/dps-licenses-certificates"
    note: "Montgomery County DPS Division of Fire Prevention and Code Compliance issues county licenses for fire alarm businesses and individuals, fire extinguisher technicians, and corporate fire sprinkler contractors performing installation, modification, inspection, maintenance, or testing in the county (in addition to Office of the State Fire Marshal sprinkler licensing)."
  - trades: [electrical, low-voltage]
    url: "https://assets.montgomerycountymd.gov/files/2026-04/electricalicensefactsheet2023.pdf"
    note: "All electrician licenses are issued at the state level by the Maryland State Board of Electricians; Montgomery County DPS no longer issues local electrician licenses. A valid state master electrician license is required to pull county electrical permits above 50 volts, while low-voltage permits (50 volts or less) do not require an electrical license. The City of Gaithersburg still requires a local Electrician's Registration for electrical work within city limits."
  - trades: [general, contractor, construction-trades]
    url: "https://www.montgomerycountymd.gov/circuit-court/how-do-i/how-do-i-get-business-license"
    note: "Commercial and new-building contractors operating in Montgomery County must hold a state construction business license issued through the Clerk of the Circuit Court for Montgomery County under Maryland Business Regulation sections 17-601 through 17-603 (home improvement work covered by an MHIC license is exempt)."
offices:
  - name: Montgomery County Office of Consumer Protection (New Home Builders)
    topic: licenses
    url: "https://www.montgomerycountymd.gov/office-consumer-protection/business-education-registration-unit-bear/new-home-builders-new-home-sellers"
  - name: Montgomery County Department of Permitting Services (Licenses & Certificates)
    topic: licenses
    url: "https://www.montgomerycountymd.gov/department-permitting-services/dps-licenses-certificates"
  - name: Montgomery County Circuit Court (Business & Construction Licenses)
    topic: licenses
    url: "https://www.montgomerycountymd.gov/circuit-court/how-do-i/how-do-i-get-business-license"
  - name: WSSC Water (Plumber & Gasfitter Licensing)
    topic: licenses
    url: "https://www.wsscwater.com/work-with-us/plumbing-and-inspections/plumber-information-and-licenses"
  - name: Montgomery County Department of Permitting Services
    topic: permits
    url: "https://www.montgomerycountymd.gov/department-permitting-services"
  - name: WSSC Water Permit Services
    topic: permits
    url: "https://www.wsscwater.com/work-with-us/permit-services"
  - name: City of Gaithersburg (Licensing)
    topic: licenses
    url: "https://www.gaithersburgmd.gov/services/licensing"
  - name: City of Gaithersburg (Permitting & Inspections)
    topic: permits
    url: "https://www.gaithersburgmd.gov/services/permitting-inspections"
  - name: City of Rockville (Building & Trade Permits)
    topic: permits
    url: "https://www.rockvillemd.gov/services/apply-for-a-building-or-trade-permit/"
todo:
  - Review DataMontgomery (Socrata) terms of use before enabling automated scrapers for New Home Builders, DPS Fire System License, Master Electrician License, and DPS building/trade permit datasets
  - Verify whether WSSC Water PermitsOnWeb "Download All Registered Firms to Find a Plumber" provides a stable direct CSV/Excel export endpoint or requires JSF session state
  - Confirm whether City of Rockville MGO Connect public API or nightly Permit Map ArcGIS FeatureServer exposes contractor names and license numbers without an account
resources:
  - name: WSSC Water Find and Verify a Plumber/Gasfitter
    url: https://www.wsscwater.com/findplumber
    description: Step-by-step consumer guide to verifying WSSC Water plumber and gasfitter license numbers before hiring.
  - name: Montgomery County DPS Online Services & Inspector Lookup
    url: https://permittingservices.montgomerycountymd.gov/dps/online/eSearch2.aspx
    description: Check permit status, search permit records by address, schedule inspections, and look up assigned county inspectors.
  - name: Maryland Business Licenses Online (Circuit Court)
    url: https://jportal.mdcourts.gov/license/index_disclaimer.jsp
    description: Maryland Judiciary portal for checking Circuit Court business and construction license status and renewals.
  - name: City of Rockville Permit Search & Map
    url: https://www.rockvillemd.gov/services/search-permits-and-property-history/
    description: Public permit map (updated nightly on weekdays) and MGO Connect instructions for incorporated City of Rockville properties.
  - name: City of Gaithersburg Permit Fee Calculator
    url: https://apps.gaithersburgmd.gov/fee_calculator/default.html
    description: Estimate municipal building and trade permit fees for properties inside City of Gaithersburg limits.
photos:
  - file: ./photo-1.jpg
    alt: "Great Falls of the Potomac River, Montgomery County, Maryland."
    author: "Bohemian Baltimore"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Potomac_River_-_Great_Falls_25.jpg"
  - file: ./photo-2.jpg
    alt: "Downtown Silver Spring, Maryland"
    author: "Crzytwnman at English Wikipedia"
    license: "Public domain"
    license_url: "https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain"
    source_url: "https://commons.wikimedia.org/wiki/File:Downtown_silver_spring_wayne.jpg"
  - file: ./photo-3.jpg
    alt: "1101 Spring Street in Silver Spring, Maryland."
    author: "Farragutful"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:1101_Spring_Street_-_Silver_Spring,_Maryland.jpg"
---

Contractor licensing in Montgomery County splits between the State of Maryland, WSSC Water, and county agencies. The Maryland Department of Labor licenses home improvement contractors (MHIC), electricians, and HVACR contractors statewide, while Montgomery County handles two major local carve-outs: the Office of Consumer Protection registers all new home builders and new home sellers under County Code Chapter 31C, and the Washington Suburban Sanitary Commission (WSSC Water) licenses and inspects all plumbers and fuel gasfitters in the county instead of the State Board of Plumbing. Montgomery County's Department of Permitting Services (DPS) also licenses fire alarm, fire extinguisher, and corporate fire sprinkler contractors, and commercial or new-building contractors must hold a construction license from the Clerk of the Circuit Court.

Montgomery County publishes daily-updated open data tables on DataMontgomery for active New Home Builders, DPS Fire System Licenses, and historical county Master Electrician records, alongside residential, commercial, electrical, mechanical, fire alarm, and demolition building permits (though the open-data permit tables omit contractor names and license numbers). For plumbing and gasfitting, WSSC Water provides public licensee verification and permit lookup through its PermitsOnWeb and EnerGov Civic Access portals.

Building permits for unincorporated Montgomery County and most municipalities—including Takoma Park (which requires a local Municipality Letter first)—are issued and searchable through Montgomery County DPS. Incorporated properties inside the City of Rockville and the City of Gaithersburg are separate permitting jurisdictions: Gaithersburg provides public permit lookup without login through its EnerGov Civic Access portal (and requires a local Electrician's Registration), while Rockville uses MGO Connect (account required for advanced search) alongside a public nightly permit map.
