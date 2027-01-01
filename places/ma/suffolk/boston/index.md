---
place: Boston
kind: city
county: Suffolk
wikipedia: https://en.wikipedia.org/wiki/Boston
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Boston%2C%20Massachusetts
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: ma
rules:
  - trades: [general, contractor, construction-trades, roofing, hvac, low-voltage]
    url: "https://www.boston.gov/departments/inspectional-services/board-examiners"
    note: "The Inspectional Services Department (ISD) Board of Examiners issues the City of Boston Builder's License (commonly called the ABC License) under City of Boston Code Title 9, Section 351 (St. 1938, c. 479, s. 120). A locally licensed builder must personally supervise erection, alteration, removal, or demolition of buildings in Boston, alongside Massachusetts CSL (for buildings under 35,000 cubic feet and 1- to 2-family dwellings) and HIC registration (for existing owner-occupied 1- to 4-family homes). Classes cover Class A (Type 1 high-rise and low-rise concrete/fireproof), Class B (Type 3 masonry), Class C (Type 4 wood/frame), Class D (steel/metal buildings up to 2 stories), Class E (demolition), and Class G specialty categories (G-1 through G-28, including roofing, siding, sheet metal/ductwork, masonry restoration, signs, pools, fences, insulation, and communications wiring). Applicants need 3 years of superintendent experience, three references, and an oral exam; licenses renew annually. Homeowners living in dwellings of 3 or fewer units are exempt if they act as supervisor."
  - trades: [fire-protection, gas]
    url: "https://www.boston.gov/sites/default/files/file/2023/01/Board%20of%20Examiners%20Brochure%20%281%29_0.pdf"
    note: "The Board of Examiners also licenses supervisors and registers installers for Fire Prevention and Fire Protection Systems and Devices (Classes F-1 through F-13), covering fire alarms, detection devices, water sprinklers, standpipes, suppression systems, and combustible/noncombustible gas piping and storage. A licensed supervisor must be present on site during installation."
offices:
  - name: Boston Inspectional Services Department (Board of Examiners)
    topic: licenses
    url: "https://www.boston.gov/departments/inspectional-services/board-examiners"
  - name: Boston Inspectional Services Department (Permitting)
    topic: permits
    url: "https://www.boston.gov/boston-permitting"
todo:
  - Confirm terms of use for Analyze Boston open data (PDDL) and ISD ScerIS public document search
  - Check whether the Board of Examiners provides the active Boston Builder's License (ABC License) register in electronic format via a public records request
resources:
  - name: Boston Online Permits and Licenses Portal
    url: https://onlinepermitsandlicenses.boston.gov/isdpermits/
    description: Apply for, pay for, and manage ISD building, electrical, plumbing, and gas permits online (account required).
  - name: Boston Permit Finder
    url: https://permitfinder.boston.gov/
    description: Check the live review and inspection status of an active ISD or Boston Fire Department permit by permit number.
  - name: Historical permit records
    url: https://www.boston.gov/departments/inspectional-services/how-find-historical-permit-records
    description: Search scanned historical permit documents in ScerIS or access structured data for permits issued since December 15, 2009.
  - name: Board of Examiners rules and license categories (PDF)
    url: https://www.boston.gov/sites/default/files/file/2023/01/Board%20of%20Examiners%20Brochure%20%281%29_0.pdf
    description: Official ISD brochure detailing Class A through E builder's licenses, Class G specialty licenses, and Class F fire protection licenses.
  - name: Building and Property Violations
    url: https://data.boston.gov/dataset/building-and-property-violations1
    description: Analyze Boston open dataset of ISD building and property code enforcement violations.
photos:
  - file: ./photo-1.jpg
    alt: "Massachusetts State House"
    author: "Ajay Suresh from New York, NY, USA"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Boston_-Massachusetts_State_House_(48718911666).jpg"
  - file: ./photo-2.jpg
    alt: "Boston, MA"
    author: "ajay_suresh"
    license: "CC BY 4.0"
    license_url: "https://creativecommons.org/licenses/by/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Boston_City_Hall_(54958978424).jpg"
  - file: ./photo-3.jpg
    alt: "الأبنية المشيدة بالحجر البني في حي باك باي بمدينة بوسطن على نهر تشارلز."
    author: "Robbie Shade"
    license: "CC BY 2.0"
    license_url: "https://creativecommons.org/licenses/by/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Boston_Back_Bay_reflection.jpg"
---

In addition to Massachusetts state licensing (including the Construction Supervisor License, Home Improvement Contractor registration, and state electrical, plumbing, gas, sheet metal, pipefitter, and sprinkler fitter licenses), the City of Boston Inspectional Services Department (ISD) Board of Examiners issues its own local Boston Builder's License—commonly called the ABC License—for supervising construction, alteration, and demolition work in the city. Local classes cover Type 1 concrete and high-rise structures (Class A), masonry (Class B), wood-frame construction (Class C), steel/metal buildings (Class D), demolition (Class E), specialty trades such as roofing, sheet metal ductwork, and masonry restoration (Class G), and fire prevention and fire protection systems (Class F). All building, electrical, plumbing, and gas permits in Boston are issued locally by ISD.

Boston does not publish an online lookup portal or open data download for active Boston Builder's Licenses; the Board of Examiners maintains its public register at its 1010 Massachusetts Avenue office (617-961-3225), while state contractor credentials can be verified through the Massachusetts portals. For building permits, ISD publishes all approved building, electrical, plumbing, and gas permits issued since 2009 as a daily-updated CSV and CKAN API dataset on Analyze Boston, alongside the Boston Permit Finder for live permit status checks by permit number and the ScerIS repository for scanned historical permit documents.
