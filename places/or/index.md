---
place: Oregon
kind: state
county: null
wikipedia: https://en.wikipedia.org/wiki/Oregon
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Oregon%20landscape
status: confirmed
researched: 2026-12-29
reviewed: false
rules:
  - trades: [contractor, general, home-improvement, roofing, hvac, fire-protection, mold, construction-trades]
    url: "https://www.oregonlegislature.gov/bills_laws/ors/ors701.html"
    note: "ORS chapter 701 requires anyone paid to build, remodel, repair or improve real property to hold a Construction Contractors Board (CCB) license with the appropriate residential or commercial endorsement, surety bond and liability insurance. Oregon does not issue separate state licenses for handymen, mold remediators or water-based fire sprinkler contractors; all require a CCB license."
  - trades: [handyman, contractor]
    url: "https://www.oregon.gov/ccb/Pages/CCB%20License.aspx"
    note: "ORS 701.010(4) and OAR 812-002-0120 allow a narrow small-job exemption only for casual, minor work under $1,000 total (labor and materials) that requires no permit, does not affect health or safety (including pre-1978 lead-based paint work) and involves no advertising of any kind. Owner-builders working on their own property are exempt under ORS 701.010(5)-(6) unless building or remodeling with intent to sell without occupying."
  - trades: [contractor, state-occupations]
    url: "https://www.oregonlegislature.gov/bills_laws/ors/ors701.html"
    note: "ORS 701.325(6) makes state contractor licensing exclusive and bars cities and counties from requiring separate local contractor registrations, trade exams or bonds. Cities and counties may still require general business licenses and verify an active CCB license before issuing one, with a regional Metro business license option under ORS 701.015."
  - trades: [electrical, low-voltage, plumbing, hvac, registered-installer, construction-trades]
    url: "https://www.oregon.gov/bcd/licensing/Pages/contractor-licenses.aspx"
    note: "The Building Codes Division (BCD) licenses electrical contractors (including limited energy, fire alarm wiring, restricted energy HVAC and HVAC/R specialty), plumbing businesses, boiler and pressure vessel businesses, elevator contractors and manufactured dwelling installers, along with individual tradespeople and inspectors. Electrical and plumbing contractors must hold both a CCB license and a BCD license."
  - trades: [landscaping]
    url: "https://www.oregon.gov/lcb/pages/license-requirements.aspx"
    note: "Under ORS 671.510 to 671.760, the Landscape Contractors Board (LCB) licenses landscape contracting businesses and individual landscape construction professionals for planting, grading, drainage, irrigation systems and hardscaping. CCB-licensed contractors may perform hardscaping and tree removal, and residential general contractors may do up to $4,600 in non-irrigation landscaping on a new home."
  - trades: [public-work, contractor]
    url: "https://search.ccb.state.or.us/search/pwbond_search.aspx"
    note: "CCB also licenses lead-based paint renovation contractors for pre-1978 housing and child-occupied facilities, certifies home inspectors and locksmiths, and tracks public works bonds for non-CCB-licensed contractors."
  - trades: [construction-trades]
    url: "https://www.oregon.gov/deq/hazards-and-cleanup/pages/asbestos-abatement-contractors.aspx"
    note: "The Department of Environmental Quality (DEQ) licenses asbestos abatement contractors for friable asbestos removal and repair, in addition to CCB licensing."
todo:
  - Check data.oregon.gov terms and robots.txt before enabling the CCB and BCD bulk CSV exports
  - Verify the direct download URL and robots.txt for the BCD daily tab-delimited license file
  - Check whether the Landscape Contractors Board offers a public records bulk export for landscape contracting businesses and individual landscape construction professionals
  - Research local permit portals for major cities outside Oregon ePermitting, including Portland, Eugene, Salem, Gresham, Hillsboro, Beaverton, Bend and Medford
resources:
  - name: Workers' compensation proof of coverage search
    url: https://www4.cbs.state.or.us/exs/wcd/cov/
    description: Look up whether an Oregon employer carries active workers' compensation insurance through the Workers' Compensation Division.
  - name: CCB consumer tools and complaints
    url: https://www.oregon.gov/ccb/pages/consumer-tools.aspx
    description: Consumer guide for hiring a licensed contractor, checking dispute history and filing a complaint against a CCB-licensed contractor.
  - name: CCB lead-safe contractor search
    url: https://search.ccb.state.or.us/search/lbp_search.aspx
    description: Look up CCB-licensed contractors certified to work on pre-1978 homes and child-occupied facilities containing lead-based paint.
  - name: Local Building Department Directory
    url: https://www.oregon.gov/bcd/lbdd/pages/index.aspx
    description: Find the local city, county or state Building Codes Division office that issues building permits and inspections for any Oregon address.
  - name: Oregon ePermitting participating jurisdictions
    url: https://www.oregon.gov/bcd/epermitting/howto/Pages/participating-jurisdictions.aspx
    description: List of Oregon cities, counties and agencies whose building, trade, planning or septic permits are searchable in the statewide ePermitting portal.
photos:
  - file: ./photo-1.jpg
    alt: "Johnson Hall, University of Oregon (2014)"
    author: "Another Believer"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Johnson_Hall,_University_of_Oregon_(2014).JPG"
  - file: ./photo-2.jpg
    alt: "Lumber Sled Elsie, Oregon"
    author: "Richardmouser"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Lumber_Sled_Elsie,_Oregon.jpg"
  - file: ./photo-3.jpg
    alt: "Crater Lake"
    author: "Art Anderson"
    license: "CC BY-SA 3.0"
    license_url: "https://creativecommons.org/licenses/by-sa/3.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Crater_Lake_-_panoramio.jpg"
---

Oregon licenses construction and trade contractors at the state level across three main boards. The Construction Contractors Board (CCB) licenses anyone paid to build, remodel, repair or improve real property, including general contractors, remodelers, roofers, HVAC installers, handymen, mold remediators and fire sprinkler contractors, with only a narrow under-$1,000 exemption for unadvertised minor work that needs no permit. The Building Codes Division (BCD) issues separate business and individual licenses for electrical, limited energy, plumbing, boiler, elevator and manufactured dwelling work, while the Landscape Contractors Board (LCB) licenses landscape contracting businesses and professionals. Free daily bulk data for active CCB licenses and monthly bulk data for active BCD licenses are published on Oregon's open data portal, and BCD also posts a daily tab-delimited download.

State law preempts cities and counties from requiring separate local contractor trade licenses, exams or bonds, though local governments may still require general business licenses and check for an active CCB license. Building permits are issued locally by city or county building departments, except in a handful of counties without local departments (Curry, Grant, Morrow and Umatilla) and for statewide specialties like boilers, elevators and manufactured dwellings, which BCD administers directly. Roughly 100 participating Oregon cities and counties share the state-hosted Oregon ePermitting portal, while larger cities such as Portland, Eugene, Salem and Bend run their own permit portals. Pick a county or city page to find its local building department and permit search.
