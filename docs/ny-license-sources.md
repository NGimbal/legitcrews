# New York contractor license sources

Research date: December 29, 2026. This file covers all 62 counties.

New York has no statewide license for general contractors, electricians or plumbers. Counties, cities, towns and villages set their own rules. This research confirmed trade licensing in 40 counties. The other 22 need another check.

## How to read this file

| Mark | Meaning |
| --- | --- |
| Opened | We opened the page or file and read its contents. |
| Seen | The page came up in a search, or another page links to it. Open it before you build an adapter. |
| Unconfirmed | We found no proof of trade licensing. The locality may still license trades. |

## Build in this order

1. **Load the open data first.** The state registry, New York City and Buffalo all offer direct downloads or an API.
2. **Add the first launch area.** Westchester, Putnam, Rockland, Ulster, Orange, Dutchess, Sullivan and Greene.
3. **Add current city lists as PDFs.** One PDF adapter with per-source column maps should cover most of them.
4. **Request files from offices with no list online.** A short email or public records request may be faster than scraping.

## Open data and APIs

| Source | Trades | Access | Fields and notes | Mark |
| --- | --- | --- | --- | --- |
| New York State public work registry | Contractors and subcontractors on public work | [Dataset i4jv-zkey](https://data.ny.gov/d/i4jv-zkey), CSV or JSON | 15,501 rows in the copy we read. Name, DBA, address, phone, status, expiry, debarment, workers' comp | Opened |
| New York State mold contractors | Mold contractors | [Dataset page](https://catalog.data.gov/dataset/mold-contractor-licenses-four-year-window) | State-issued license | Seen |
| New York State Department of State | State-licensed occupations | [License search](https://appext20.dos.ny.gov/lcns_public/) | Check which construction-related types it covers | Seen |
| New York City consumer licenses | Home improvement contractors, among other businesses | [CSV](https://data.cityofnewyork.us/api/v3/views/w7w3-xahh/export.csv?accessType=DOWNLOAD), dataset w7w3-xahh | Updated December 18, 2026. Confirm the license category name, then filter on it | Opened (catalog page) |
| New York City Department of Buildings | Construction trade licenses and registrations | [CSV](https://data.cityofnewyork.us/api/v3/views/t8hj-ruu2/export.csv?accessType=DOWNLOAD), [dataset t8hj-ruu2](https://data.cityofnewyork.us/d/t8hj-ruu2) | Updated December 22, 2026. Five license types hold historical data only | Opened (catalog page) |
| Buffalo, all contractors | General, home improvement, handyman, light commercial | [API](https://data.buffalony.gov/resource/xu7s-vsr5.json), dataset xu7s-vsr5 | Updated December 29, 2026. Type, status, expiry, business name, applicant, day phone | Opened |
| Buffalo, electricians | Master electricians | [API](https://data.buffalony.gov/resource/h6v3-63kd.json), dataset h6v3-63kd | Updated December 29, 2026 | Seen (catalog) |
| Buffalo, plumbers | Master and journeyman plumbers | [API](https://data.buffalony.gov/resource/avrc-zchj.json), dataset avrc-zchj | Updated December 29, 2026 | Seen (catalog) |

## County portals and lists

These sources cover a whole county.

| County | Trades | Portal or list | Format | Fields and notes | Mark |
| --- | --- | --- | --- | --- | --- |
| Westchester | Electricians, plumbers | [Trade licenses](https://tradelicenses.westchestercountyny.gov/TradeLicenses/) | Search portal | Search by name, company, town, type or number. Shows license and insurance expiry | Opened |
| Westchester | Home improvement, landscapers | [Consumer licenses](https://consumerlicenseweb.westchestercountyny.gov/ConsumerLicenseWeb/) | Search portal | A blank search on "All" lists every record | Opened |
| Putnam | Home improvement, electrical, low voltage, plumbing and mechanical | [Consumer Affairs](https://www.putnamcountyny.gov/consumer-affairs) | PDFs, one per license type | Home improvement list dated December 7, 2026. Electrical lists dated August 11, 2026. Twelve plumbing and mechanical lists dated April 2026 | Opened |
| Rockland | Home improvement, electricians and other licensed businesses | [Licensed businesses](https://www.rocklandcountyny.gov/departments/consumer-protection-weights-measures/licensed-businesses) | Dashboard | Refreshes nightly. Find the dashboard address and trade list in a browser. Phone (845) 364-3901 | Opened |
| Orange | Electricians | [Licensed electricians](https://www.orangecountygov.com/DocumentCenter/View/321/List-of-Licensed-Electricians-as-of-September-15-2025-PDF) | PDF | Search shows a July 24, 2026 edition. **The county site blocks automated access, so ask the board for the file.** | Seen |
| Ulster | Master electricians | [Licensee list](https://www.ulstercountyny.gov/Boards/Electrical-Licensing-Board/Master-Electrician-Licensee-List) | PDF | An older copy has name, business, address, email, phone and license number | Opened |
| Sullivan | Master electricians | [July 2026 list](https://www.sullivanny.gov/sites/default/files/departments/ELB/Master%20Electricians%207%2015%2026.pdf), [board page](https://www.sullivanny.gov/node/170) | PDF | Phone 845-807-0512 | Opened (board page) |
| Greene | Master electricians | [December 2026 list](https://greenecountyny.gov/wp-content/uploads/2026/12/Copy-of-A-CURRENT-ACTIVE-MASTER-ELECTRICIANS-Copy.pdf), [license page](https://greenecountyny.gov/departments/electrical/licenses/) | PDF | An earlier 2026 list had name, address, license number, DBA, phone and date, with roughly 400 rows | Opened (license page) |
| Nassau | Home improvement and other consumer licenses | [License search](https://apex5.nassaucountyny.gov/ords/f?p=288:500:::NO), [licensing page](https://www.nassaucountyny.gov/1563/Licensing) | Search portal | Search address came from a third-party guide, so confirm it. Phone (516) 571-2600. The county leaves plumbers and electricians to local governments | Seen |
| Suffolk | Consumer Affairs licenses, including contractors | [License lookup](https://apps2.suffolkcountyny.gov/ca/dcaportal/) | Search portal | Search by name, business, phone or license number. Returns complaints too. Phone (631) 853-4600 | Opened |
| Onondaga | Master plumbers | [Plumber list](https://onondaga.gov/wep/plumbingcontrol/plumbing-plumberlist/) | Web page | Business name and phone only. Page says it was last updated January 2025 | Opened |
| Broome | "Registered Installers" (type not stated) | [2024 list](https://broomecountyny.gov/sites/default/files/2024-03/Contractors%2C%20Broome%20County%20Registered.pdf) | PDF | 80 rows. Appears to cover septic and excavation, so confirm the program | Opened |

## City, town and village lists

| Locality | County | Trades | List | Format | Date and notes | Mark |
| --- | --- | --- | --- | --- | --- | --- |
| Albany | Albany | Electricians | [Class A electricians](https://albanyny.gov/DocumentCenter/View/2371) | PDF | Check the date | Seen |
| Albany | Albany | Plumbers | [Class A plumbers](https://albanyny.gov/DocumentCenter/View/2375) | PDF | Check the date | Seen |
| Olean | Cattaraugus | Contractors, plumbers | [License portal](https://oleanlicense.portal.iworq.net/portalhome/oleanlicense) | iWorQ portal | Check whether the public can search it. Phone (716) 376-5683 | Seen |
| Jamestown | Chautauqua | Electricians, Class I | [List](https://www.jamestownny.gov/wp-content/uploads/2026/05/Class-I-Electricians-4-17-26.pdf) | PDF | April 17, 2026 | Seen |
| Jamestown | Chautauqua | Electricians, Class II | [List](https://www.jamestownny.gov/wp-content/uploads/2026/05/Class-II-Electricians-4-17-26.pdf) | PDF | April 17, 2026 | Seen |
| Poughkeepsie | Dutchess | Electricians | [2026 list](https://www.cityofpoughkeepsie.gov/DocumentCenter/View/4902/Licensed-Electricians-List) | PDF | July 16, 2026. About 194 rows with address and work phone | Opened |
| Amherst | Erie | Home improvement | [2026 list](https://www.amherst.ny.us/pdf/building/lrc/260821_lrc_homeimprovement.pdf) | PDF | File name suggests August 21, 2026 | Seen |
| Cheektowaga | Erie | Plumbers | [Master plumbers](https://tocny.org/wp-content/uploads/2026/02/26-02-13_2025-Master-Plumber-List.pdf) | PDF | File name suggests February 13, 2026 | Seen |
| Lackawanna | Erie | Electricians | [List](http://lackawannany.gov/wp-content/uploads/2026/05/City-of-Lackawanna-NY-Master-Electrician-Information-2.pdf) | PDF | Uploaded May 2026 | Seen |
| Lackawanna | Erie | Plumbers | [List](http://lackawannany.gov/wp-content/uploads/2026/11/Master-Plumbers-List_-2026-Renewal-Tracking_Customer_102026.pdf) | PDF | Uploaded November 2026 | Seen |
| Orchard Park | Erie | Electricians | [List](https://orchardparkny.gov/wp-content/uploads/2025/03/Electricians-3-12-25.pdf) | PDF | March 12, 2025 | Seen |
| Tonawanda, City | Erie | Plumbers | [List](https://cms4files1.revize.com/tonawandany/building/CITY%20OF%20TONAWANDA%20LICENSED%20PLUMBERS.pdf) | PDF | February 28, 2025 | Seen |
| West Seneca | Erie | Plumbers | [List](https://www.westseneca.gov/DocumentCenter/View/211/Licensed-Plumbers-PDF) | PDF | Check the date | Seen |
| Gloversville | Fulton | Plumbers | [2026 list](https://cityofgloversvilleny.gov/wp-content/uploads/2026/06/2026-Master-Plumbers.pdf) | PDF | Uploaded June 2026 | Seen |
| Batavia | Genesee | Plumbers | [2020 list](https://www.batavianewyork.com/sites/g/files/vyhlif286/f/uploads/2020_list_of_city_plumbers.pdf) | PDF | Old. Ask for a current copy | Seen |
| Watertown | Jefferson | Plumbers | [Master plumbers](https://www.watertown-ny.gov/media/CodeEnforcement/Master%20Plumbers%20List/Master%20Plumbers%20List%20_%20Business%20Info.PDF) | PDF | August 13, 2026. 19 rows with address and phone | Opened |
| Long Beach | Nassau | General, plumbing, electrical, landscaping, home improvement, other | [Contractor lists](https://www.longbeachny.gov/index.asp?SEC=1A40DC3F-AB22-4EF5-8107-35B30A446295&DE=80089B74-4826-4055-A35F-5AE6951E8725) | Six PDFs | 2026 to 2028 editions. Phone (516) 431-1002 | Opened |
| Niagara Falls | Niagara | Electrical, plumbing, mechanical, fire protection | [Building licenses](https://www.niagarafallsny.gov/government/departments/code_enforcement/building_licenses.php) | PDF and DOC | 2026 lists, except plumbers from 2025 | Opened |
| Rome | Oneida | Plumbers | [Code Enforcement](https://romeny.gov/code-enforcement/) | PDFs | 2026 master and limited residential lists | Opened |
| Utica | Oneida | Electricians | [Active electricians](https://www.cityofutica.com/departments/codes/information/active-licensed-electricians/index) | Web table | About 83 rows labeled 2025. The site links a separate plumber page | Opened |
| Syracuse | Onondaga | Electricians | [Electrical contractors](https://www.syr.gov/files/sharedassets/public/v/3/departments/codes/documents/electrical-contractor-list.pdf) | PDF | No date. 176 rows with license number, address and phone | Opened |
| Syracuse | Onondaga | Heating and cooling | [HVAC contractors](https://www.syr.gov/files/sharedassets/public/v/1/departments/codes/documents/2022licensedcontractorshvac.pdf) | PDF | March 28, 2022. Old, so ask for a current copy | Opened |
| Middletown | Orange | Plumbers | [2025 list](https://www.middletownny.gov/DocumentCenter/View/2926/Plumbers-List-2025) | PDF | 2025 | Seen |
| Newburgh | Orange | Plumbers | [List](https://www.cityofnewburgh-ny.gov/DocumentCenter/View/802) | PDF | Check the date | Seen |
| Port Jervis | Orange | Electricians, plumbers | [2018 list](http://www.portjervisny.org/wp-content/uploads/2018/02/2018-City-of-Port-Jervis-licensed-plumbers-electricians.pdf) | PDF | Old. Ask for a current copy | Seen |
| Oswego | Oswego | Electricians | [2016 list](https://www.oswegony.gov/government/electrical-information-2016) | Web page | Old. The city also announced plumbing exams | Seen |
| Troy | Rensselaer | Electricians | [2025 directory](https://troyny.gov/DocumentCenter/View/2350), [page](https://troyny.gov/168/Electrician-Licenses) | PDF | 2025. Phone 518-279-7134 | Opened (page) |
| Troy | Rensselaer | Plumbers | [2025 directory](https://troyny.gov/DocumentCenter/View/1152), [page](https://troyny.gov/173/Plumbers-Licenses) | PDF | 2025. Phone 518-279-7134 | Opened (page) |
| Schenectady | Schenectady | Electricians | [2021 list](https://www.cityofschenectady.gov/DocumentCenter/View/3641/2021-Licensed-Electricians-List) | PDF | Old. Ask for a current copy | Seen |
| Schenectady | Schenectady | Plumbers | [Active master plumbers](https://www.cityofschenectady.gov/DocumentCenter/View/5172/ACTIVE-MASTER-PLUMBERS-LIST-) | PDF | Check the date | Seen |
| Kingston | Ulster | Plumbing, heating, gas | [Licensing page](https://kingston-ny.gov/content/8399/8491/8507/default.aspx) | PDFs | Gas list from 2025. Plumber list from 2020. Phone 845-331-1217 | Opened |

**One list still needs an owner.** A frequently updated [2026 contractor and plumber PDF](https://irp.cdn-website.com/ee6ee291/files/uploaded/Contractors-c9b0f18e.pdf) has 94 rows but names no municipality. Don't load it until we know who issues it.

## Licensing confirmed, no public list found

Contact these offices for a list. The links go to the rule or office page.

| Locality | County | Trades |
| --- | --- | --- |
| [Endicott, Village](https://ecode360.com/7698070) | Broome | Electricians |
| [Binghamton](https://binghamton-ny.gov/government/departments/building-construction-code-enforcement) | Broome | Electricians, plumbers |
| [Auburn](https://www.auburnny.gov/node/12) | Cayuga | Electricians, plumbers |
| [Norwich](https://ecode360.com/13205219) | Chenango | Electricians |
| [Cortland](https://ecode360.com/37585541) | Cortland | Plumbers, HVAC |
| [Beacon](https://beaconny.gov/index.php/departments/building-department/) | Dutchess | Electricians, plumbers |
| [Ilion, Village](https://sites.google.com/site/ilionccc/ilion-codes-laws/chapter-175-plumbers-licensing-of) | Herkimer | Plumbers (seen in search only) |
| [Rochester, plumbers](https://ecode360.com/8674620) and [electricians](https://www.cityofrochester.gov/departments/nbd/electrical-examining-board) | Monroe | Electricians, plumbers |
| [Henrietta](https://ecode360.com/8223901) | Monroe | Electricians, plumbers |
| [Irondequoit](https://ecode360.com/6405836) | Monroe | Plumbers |
| [Amsterdam](https://ecode360.com/8359534) | Montgomery | Electricians |
| [Hempstead, Town](https://ecode360.com/15509840) | Nassau | Electricians (seen in search only) |
| [East Hills, Village](https://ecode360.com/6303287) | Nassau | Plumbers |
| [Glen Cove](https://ecode360.com/11768312) | Nassau | Plumbing chapter found; confirm the license rule |
| [North Tonawanda](https://ecode360.com/12112024) | Niagara | Contractors; separate electrical and plumbing chapters |
| [Lockport](https://lockportny.gov/wp-content/uploads/2026/02/legal-1.pdf) | Niagara | Exam notice found; confirm the trades |
| [Middletown](https://ecode360.com/11066390) | Orange | Electricians |
| [Newburgh](https://ecode360.com/10871565) | Orange | Electricians |
| [Fulton](https://ecode360.com/14872843) | Oswego | Plumbers, HVAC |
| [Oneonta](https://ecode360.com/10661462) | Otsego | Plumbing, HVAC, fire suppression |
| [Saratoga Springs](https://ecode360.com/6520029) | Saratoga | Plumbers |
| [Hornell](https://ecode360.com/8762235) | Steuben | Plumbers |
| [East Hampton, Town](https://ecode360.com/9230390) | Suffolk | Home improvement |
| [Southampton, Town](https://ecode360.com/8695061) | Suffolk | Home improvement |
| [Shelter Island, Town](https://www.shelterislandtown.gov/DocumentCenter/View/600/Home-Improvement-Contractor-License-Application-PDF) | Suffolk | Home improvement (seen in search only) |
| [Ithaca](https://ecode360.com/8387479) | Tompkins | Plumbers; electrical code found too |
| [Glens Falls](https://ecode360.com/14410685) | Warren | Plumbers |
| Yonkers | Westchester | Home improvement, through the city's Consumer Protection Bureau |

### Erie County suburbs

Erie County publishes a [guide to local contractor registration](https://www3.erie.gov/consumerprotection/municipal-registration-contractors). The guide also names these localities:

- **Plumbers:** villages of Akron, Alden, Blasdell, Depew and Williamsville; towns of Clarence and Evans
- **Plumbers and electricians:** Grand Island and the Town of Orchard Park
- **Home improvement contractors:** Elma
- **Contractors, trades not stated:** Village of Kenmore, and the City and Town of Tonawanda
- **Plumbers and HVAC:** Cheektowaga
- **Electricians:** [West Seneca](https://westseneca.net/departments-and-services/town-clerk/electrical-contractor-licensing), phone 716-558-3216

## All 62 counties

| County | Status | Who licenses, and the next step |
| --- | --- | --- |
| Albany | Confirmed | City of Albany. Check Cohoes, Watervliet and Colonie |
| Allegany | Unconfirmed | Check the Village of Wellsville |
| Bronx | Confirmed | New York City |
| Broome | Confirmed | Binghamton and Endicott. Check Johnson City |
| Cattaraugus | Confirmed | Olean. Check Salamanca |
| Cayuga | Confirmed | Auburn |
| Chautauqua | Confirmed | Jamestown. Check Dunkirk |
| Chemung | Unconfirmed | Call Elmira Code Enforcement, 607-737-5654 |
| Chenango | Confirmed | Norwich |
| Clinton | Unconfirmed | Check Plattsburgh |
| Columbia | Unconfirmed | Check Hudson |
| Cortland | Confirmed | City of Cortland |
| Delaware | Unconfirmed | Check the larger villages |
| Dutchess | Confirmed | Poughkeepsie and Beacon. No county license found |
| Erie | Confirmed | Buffalo and many suburbs. No county license found |
| Essex | Unconfirmed | Check Lake Placid |
| Franklin | Unconfirmed | Check Malone and Saranac Lake |
| Fulton | Confirmed | Gloversville. Check Johnstown |
| Genesee | Confirmed | Batavia |
| Greene | Confirmed | County electrical board |
| Hamilton | Unconfirmed | Check the towns by phone |
| Herkimer | Confirmed | Ilion, from a search result. Check Little Falls |
| Jefferson | Confirmed | Watertown |
| Kings | Confirmed | New York City |
| Lewis | Unconfirmed | Check Lowville |
| Livingston | Unconfirmed | Check Geneseo and Dansville |
| Madison | Unconfirmed | Check the City of Oneida |
| Monroe | Confirmed | Rochester, Henrietta and Irondequoit. Check other towns |
| Montgomery | Confirmed | Amsterdam |
| Nassau | Confirmed | County for home improvement. Cities, towns and villages for plumbers and electricians |
| New York | Confirmed | New York City |
| Niagara | Confirmed | Niagara Falls and North Tonawanda. Confirm Lockport |
| Oneida | Confirmed | Utica and Rome. Check Sherrill |
| Onondaga | Confirmed | County for plumbers. Syracuse for electrical and HVAC |
| Ontario | Unconfirmed | Check Geneva and Canandaigua |
| Orange | Confirmed | County for electricians. Middletown, Newburgh and Port Jervis too |
| Orleans | Unconfirmed | Check Medina and Albion |
| Oswego | Confirmed | Oswego and Fulton |
| Otsego | Confirmed | Oneonta |
| Putnam | Confirmed | County boards |
| Queens | Confirmed | New York City |
| Rensselaer | Confirmed | Troy. Check the City of Rensselaer |
| Richmond | Confirmed | New York City |
| Rockland | Confirmed | County |
| St. Lawrence | Unconfirmed | Check Ogdensburg, Massena and Potsdam |
| Saratoga | Confirmed | Saratoga Springs. Check Mechanicville |
| Schenectady | Confirmed | City of Schenectady |
| Schoharie | Unconfirmed | Check Cobleskill |
| Schuyler | Unconfirmed | Check Watkins Glen |
| Seneca | Unconfirmed | Check Seneca Falls and Waterloo |
| Steuben | Confirmed | Hornell. Check Corning |
| Suffolk | Confirmed | County. East Hampton, Southampton and Shelter Island license home improvement too |
| Sullivan | Confirmed | County electrical board |
| Tioga | Unconfirmed | Check Owego and Waverly |
| Tompkins | Confirmed | City of Ithaca |
| Ulster | Confirmed | County for electricians. Kingston for plumbing, heating and gas. Woodstock's own rules still need a check |
| Warren | Confirmed | Glens Falls |
| Washington | Unconfirmed | Check Hudson Falls and Fort Edward |
| Wayne | Unconfirmed | Check Newark |
| Westchester | Confirmed | County. Yonkers runs its own home improvement licensing |
| Wyoming | Unconfirmed | Check Warsaw |
| Yates | Unconfirmed | Check Penn Yan |

## Adapter plan

| Type | Sources | Method |
| --- | --- | --- |
| Open data | State, New York City, Buffalo | Scheduled download or API call |
| Search portal | Westchester, Nassau, Suffolk, Olean | Browser or form requests. Test blank and one-letter searches |
| Dashboard | Rockland | Find the data request behind the page |
| Web table | Utica, Onondaga | Read the HTML |
| PDF list | Most cities, Putnam, Ulster, Sullivan, Greene | Reducto, with a column map per source |
| By request | Orange and offices with no current list | Email the board, then load the file by hand |

Fetch the parent page each time, because many PDF addresses change with every edition.

**Checks before each adapter runs on a schedule:** read the site's terms and robots.txt, compare ten records by hand, and record the list's own date. Publish business contact details only. Several lists may include home addresses or cell numbers.

## Still to do

- Resolve the 22 unconfirmed counties.
- Check Nassau's towns and villages one by one.
- Get current copies of the Batavia, Kingston, Port Jervis, Oswego, Schenectady and Syracuse HVAC lists.
- Open every source marked Seen.

Firecrawl's government search looks useful for the rules. Search for the locality name plus "master electrician license", "examining board of plumbers" or "home improvement contractor license".
