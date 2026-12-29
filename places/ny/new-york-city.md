---
place: "New York City"
kind: city
state: NY
county: null
status: confirmed
researched: 2026-12-29
reviewed: false
sources:
  - id: ny-new-york-city-consumer-licenses
    name: "Consumer licenses"
    trades: [home-improvement]
    url: "https://data.cityofnewyork.us/api/v3/views/w7w3-xahh/export.csv?accessType=DOWNLOAD"
    format: csv
    schedule: weekly
    access: unchecked
    checked: opened
    enabled: false
    notes: "Updated December 18, 2026. Confirm the license category name, then filter on it"
  - id: ny-new-york-city-construction-trade-licenses
    name: "Construction trade licenses"
    trades: [construction-trades]
    url: "https://data.cityofnewyork.us/api/v3/views/t8hj-ruu2/export.csv?accessType=DOWNLOAD"
    parent_url: "https://data.cityofnewyork.us/d/t8hj-ruu2"
    format: csv
    schedule: weekly
    access: unchecked
    checked: opened
    enabled: false
    notes: "Updated December 22, 2026. Five license types hold historical data only"
rules: []
todo: []
---

# Contractor licenses in New York City

New York City licenses home improvement contractors and construction trades.

## Look up a license

- [Consumer licenses](https://data.cityofnewyork.us/api/v3/views/w7w3-xahh/export.csv?accessType=DOWNLOAD)
- [Construction trade licenses](https://data.cityofnewyork.us/d/t8hj-ruu2)
