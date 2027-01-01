---
place: Washington, D.C.
kind: state
county: null
wikipedia: https://en.wikipedia.org/wiki/Washington,_D.C.
wikimedia_search: https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Washington%20DC%20architecture
status: confirmed
researched: 2026-12-31
reviewed: false
rules:
  - trades: [general, home-improvement]
    url: "https://dlcp.dc.gov/service/get-general-contractorconstruction-manager-license"
    note: "The DC Department of Licensing and Consumer Protection (DLCP) licenses General Contractors / Construction Managers (Classes A–E by contract value) and Home Improvement Contractors (required for residential remodeling over $300, with bonding and insurance)."
  - trades: [electrical, plumbing, hvac]
    url: "https://dlcp.dc.gov/node/1618021"
    note: "The Board of Industrial Trades (DLCP) licenses master and journeyman electricians, plumbers/gasfitters, and refrigeration/air conditioning mechanics working in the District."
todo:
  - Ingest DC Basic Business Licenses and 2026 Building Permits via scripts/ingest/adapters/arcgis.mjs
  - Add Wikimedia Commons bento photos for Washington, D.C.
resources:
  - name: DC Department of Licensing and Consumer Protection (DLCP)
    url: https://dlcp.dc.gov/
    description: Business and occupational contractor licensing, verification, and consumer protection for Washington, D.C.
  - name: DC Department of Buildings (DOB)
    url: https://dob.dc.gov/
    description: Building permits, trade permits, inspections, and property construction history in Washington, D.C.
---

Washington, D.C. licenses general contractors, construction managers, home improvement contractors, electricians, plumbers, gasfitters, and HVAC/refrigeration mechanics at the District level through the Department of Licensing and Consumer Protection (DLCP) and the Board of Industrial Trades. Building and trade permits are issued and tracked by the Department of Buildings (DOB). Both Basic Business Licenses and annual Building Permits are published as open ArcGIS Feature Services on Open Data DC.
