---
place: "New York State"
kind: state
state: NY
county: null
status: confirmed
researched: 2026-12-29
reviewed: false
sources:
  - id: ny-statewide-public-work-registry
    name: "Public work registry"
    trades: [public-work]
    url: "https://data.ny.gov/api/v3/views/i4jv-zkey/export.csv?accessType=DOWNLOAD"
    parent_url: "https://data.ny.gov/d/i4jv-zkey"
    format: csv
    schedule: weekly
    access: unchecked
    checked: opened
    enabled: false
    notes: "15,501 rows in the copy we read. Name, DBA, address, phone, status, expiry, debarment, workers' comp"
  - id: ny-statewide-mold-contractors
    name: "Mold contractors"
    trades: [mold]
    url: "https://catalog.data.gov/dataset/mold-contractor-licenses-four-year-window"
    format: csv
    schedule: weekly
    access: unchecked
    checked: seen
    enabled: false
    notes: "State-issued license"
  - id: ny-statewide-department-of-state-licenses
    name: "Department of State licenses"
    trades: [state-occupations]
    url: "https://appext20.dos.ny.gov/lcns_public/"
    format: portal
    schedule: weekly
    access: unchecked
    checked: seen
    enabled: false
    notes: "Check which construction-related types it covers"
rules: []
todo: []
---

# Contractor licenses in New York State

New York has no statewide license for general contractors, electricians or plumbers. Counties, cities, towns and villages set their own rules. The state keeps the records below.

## Look up a license

- [Public work registry](https://data.ny.gov/d/i4jv-zkey)
- [Mold contractors](https://catalog.data.gov/dataset/mold-contractor-licenses-four-year-window)
- [Department of State licenses](https://appext20.dos.ny.gov/lcns_public/)
