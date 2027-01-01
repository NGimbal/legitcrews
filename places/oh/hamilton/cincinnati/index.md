---
place: Cincinnati
kind: city
county: Hamilton
wikipedia: https://en.wikipedia.org/wiki/Cincinnati
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Cincinnati%2C%20Ohio
status: confirmed
researched: 2026-12-29
reviewed: false
licensed_by: oh
rules:
  - trades: [contractor, general, home-improvement, construction-trades, electrical, plumbing, hvac, fire-protection]
    url: "https://www.cincinnati-oh.gov/buildings/building-permit-forms-applications/contractor-registration/"
    note: "Under Cincinnati Municipal Code Chapter 1106, all contractors performing work within city limits — including general, home improvement, demolition, excavation, crane, elevator, and specialty trade contractors — must maintain an active City Contractor Registration with the Department of Buildings and Inspections before permits can be issued. Registration requires liability insurance and Ohio workers' compensation coverage where applicable, and renews annually (or matches the state OCILB expiration date for state-licensed trades)."
  - trades: [plumbing, electrical, hvac, fire-protection]
    url: "https://www.cincinnati-oh.gov/buildings/building-permit-forms-applications/permit-guide/do-i-need-a-registered-contractor/"
    note: "Commercial electrical, plumbing, HVAC, hydronics and refrigeration contractors must hold an Ohio OCILB license in addition to registering with the city; plumbing contractors and journeymen may also qualify through the city Board of Examiners of Plumbers. Fire protection equipment installers must be certified by the Ohio State Fire Marshal. Owner-occupants of 1-, 2- or 3-family dwellings who personally perform the work and live in the home for at least one year are exempt from contractor registration."
  - trades: [public-work, construction-trades]
    url: "https://www.cincinnati-oh.gov/dote/permits-licenses/"
    note: "Contractors performing sidewalk, driveway, curb cut, concrete, or other construction work in the city right-of-way must hold an annual Street Contractor License and $10,000 surety bond through the Department of Transportation and Engineering (DOTE)."
todo:
  - "Check whether the City of Cincinnati publishes a bulk export of active registered contractors or if CAGIS OPAL is the only public directory"
  - "Review Open Data Cincinnati terms of use and verify pagination on the uhjb-xac9 and vmk6-gy84 Socrata APIs"
offices:
  - name: Cincinnati
    topic: licenses
    url: "https://www.cincinnati-oh.gov/buildings/building-permit-forms-applications/contractor-registration/"
  - name: Cincinnati
    topic: permits
    url: "https://www.cincinnati-oh.gov/buildings/building-permit-forms-applications/"
  - name: Cincinnati Department of Transportation and Engineering
    topic: licenses
    url: "https://www.cincinnati-oh.gov/dote/permits-licenses/"
resources:
  - name: CAGIS ezTrak
    url: https://eztrak.cagis.org/
    description: Apply for permits, track plan reviews and inspections, and manage contractor accounts for Cincinnati and Hamilton County.
  - name: CAGIS OPAL record search
    url: https://cagis.hamilton-co.org/opal/ezTrakSearch.aspx
    description: Look up Cincinnati building permits, inspection results, and property history by address or permit number without signing in.
  - name: CincyInsights Building Project Permits
    url: https://insights.cincinnati-oh.gov/stories/s/vi3f-a2sx
    description: Interactive city dashboard visualizing Cincinnati building permit activity.
  - name: Building permit costs
    url: https://www.cincinnati-oh.gov/buildings/building-permit-forms-applications/permit-costs/
    description: Fee schedules for Cincinnati building, mechanical, plumbing, and related permits.
photos:
  - file: ./photo-1.jpg
    alt: "Cincinnati City Hall, Cincinnati, OH"
    author: "w_lemay"
    license: "CC BY-SA 2.0"
    license_url: "https://creativecommons.org/licenses/by-sa/2.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Cincinnati_City_Hall,_Cincinnati,_OH.jpg"
  - file: ./photo-2.jpg
    alt: "Downtown Cincinnati viewed from Devou Park"
    author: "EEJCC"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:Downtown_Cincinnati_viewed_from_Devou_Park_(cropped).jpg"
  - file: ./photo-3.jpg
    alt: "2015 Major League Baseball All-Star Game, Cincinnati, Ohio, USA"
    author: "Laslovarga"
    license: "CC BY-SA 4.0"
    license_url: "https://creativecommons.org/licenses/by-sa/4.0"
    source_url: "https://commons.wikimedia.org/wiki/File:10Cincinnati_2015_(2).jpg"
---

Cincinnati requires contractors working within city limits to hold an active Contractor Registration from the Department of Buildings and Inspections under Cincinnati Municipal Code Chapter 1106 before permits are issued. That local registration covers general building contractors, home improvement contractors, demolition, excavation, crane, elevator, and specialty trade contractors, while commercial electrical, plumbing, HVAC, hydronics and refrigeration contractors must also hold their Ohio Construction Industry Licensing Board (OCILB) license and fire protection contractors must be certified by the Ohio State Fire Marshal. Contractors working in the public right-of-way (such as sidewalks, driveways and curb cuts) need a separate bonded Street Contractor License from the Department of Transportation and Engineering (DOTE), and electrical permits and inspections are administered through the Inspection Bureau, Inc. (IBI).

You can verify registered building and trade contractors through the city's CAGIS OPAL contractor lookup and check bonded right-of-way contractors through the DOTE contractor directory. Public permit and inspection records are searchable by address or permit number in CAGIS OPAL and ezTrak, and Open Data Cincinnati publishes daily-updated Socrata datasets for building permits since 2010 and permit contractor contacts since 2012 with direct JSON API and CSV downloads.
