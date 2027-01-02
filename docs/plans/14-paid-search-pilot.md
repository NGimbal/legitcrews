# Plan 14 — Paid search pilot: NYC plumbing

**Status — proposed January 2, 2027.** The free-use limits, masked contact details and ops lock are live. Matching, accounts and credits aren't built. Looking up a company stays free. Finding the right company costs credits. We start with one private search, "Find subs like this one", for plumbing in New York City.

This pulls a narrow version of [Project Match](11-project-match.md) ahead of the order in [Plan 13](13-directory-to-recommendations.md), which defers matching. The evidence rules in both plans still apply. Publishing results, or charging for them, stays a separate decision.

## What we're testing

1. Can we suggest plumbers that a general contractor (GC) would really invite to bid?
2. Will that GC pay for the next search?

Contractors claiming free profiles shows interest in supplying data. It doesn't show that anyone will pay.

## Why NYC

Permits issued January 2, 2026 through January 2, 2027, from the live database:

| Market | Permits | Linked to a business record | Decision |
| --- | ---: | ---: | --- |
| New York City | 186,294 | 99.7% | Start here |
| Washington, DC | 47,852 | 47% | Wait. Most active plumbers and electricians are recorded as individuals, and none have a phone number |
| Buffalo | 11,023 | 99% | Good second market |
| Syracuse | 0 | n/a | The feed ends February 27, 2025 |

"Linked" doesn't mean confirmed. The next table shows why that matters.

## Why plumbing, and what has to be fixed

These rows cover businesses with five or more distinct jobs in the same period. A job is a parent job number, or a site address when there's no number.

| NYC trade | Businesses | Permits with a value of $500+ | Permits linked by license number | Active license in that trade | Have a phone |
| --- | ---: | ---: | ---: | ---: | ---: |
| Plumbing | 592 | 88% | 0.4% | 129 (22%) | 365 (62%) |
| Electrical | 1,087 | None | 99.9% | 923 (85%) | 348 (32%) |
| Sprinklers and standpipes | 246 | 82% | 0.1% | 58 (24%) | 149 (61%) |

**Plumbing has the job values we need to compare work. Electrical has much better identity matching.** About 95% of plumbing permits were linked by company name alone, and some names are cut off at 25 characters. Don't sell those matches yet.

The gap looks fixable. All 160,802 plumbing rows in the [city's permit feed](https://data.cityofnewyork.us/d/rbx6-tga4) carry an applicant license number. Relink on license type and number together, as we did for electrical in `scripts/ingest/relink-nyc-electrical-elevator.mjs`. A plumbing license can belong to a person, so confirm which company that person qualifies.

**If relinking fails the gate below, switch to electrical** and match on scope, borough and recency, without job size.

## Work in order

| Step | What to do | Done when |
| --- | --- | --- |
| 0. Close the gaps | Done January 2, 2027: crewlegit.com is live, the ops endpoints are locked and rate limits are on. | An unsigned request is refused, even when the secret is missing. |
| 1. Fix identity | Relink NYC plumbing by license. Merge duplicate company names. Fill in phone numbers. | At least 90% of plumbing permits link by license. A hand check of 50 links finds no more than one wrong company. |
| 2. Load history | Import NYC plumbing permits back to 2022. | Each year's count agrees with the city feed, or we explain the difference. |
| 3. Sort the work | Label scopes such as gas, boilers, fixtures, new buildings and drainage. Move AC work out of plumbing. | A hand check of 100 permits is at least 90% right. |
| 4. Build the search | Private command or page: one plumber in, five similar plumbers out. | Five real companies return explained results. |
| 5. Test with GCs | Ask five GCs to name a plumber they trust, then review our matches. | On average, they'd invite at least three of five to bid. |
| 6. Charge | Add accounts, credits and checkout. Open the same search through MCP. | Three GCs buy a second pack, or return to use paid credits. |

Stop after step 5 if GCs wouldn't call the matches. Payments won't fix weak results.

## How matching works

Compare confirmed jobs on **type of work, job size, borough and how recent they are**. Use permit value only as a rough size band. It isn't the plumber's fee. Filter out the original company, its known affiliates and duplicates.

Every result shows:

- three comparable jobs, with dates and source links
- the license status we found and when we checked it
- what's missing or uncertain
- a business phone, when we have one

A missing record never means "unlicensed". A permit history doesn't show price, quality, insurance or availability. **Nobody can pay to rank higher.**

## Free and paid

| Search | Price to test |
| --- | --- |
| Look up one company, its licenses and permits | Free |
| Search by trade and place | Free, with limits |
| Find subs like this one | 1 credit |
| Find subs for this job (after the first search works) | 5 credits |

Start at $1 a credit in $20 packs, with no monthly plan. These prices are guesses. Charge only when we return at least three solid matches. Show the price before the search and the remaining balance after it.

## What each person can see

Mask fields on the server. Hiding them with CSS still hands them to a scraper. Masking applies to lists and bulk access, so a contractor's own page stays useful to customers and AI assistants.

| Information | Free list or API | Free company page | Paid result |
| --- | --- | --- | --- |
| Name, trade, city | Yes | Yes | Yes |
| License status and source | Summary | Full | Full |
| Permit history | Counts | Recent records | Comparable jobs |
| Business phone | No | Yes | Yes |
| Business email | No | No, use a contact form later | No |
| Personal phone or home address | No | No | No |
| Why this company matched | No | No | Yes |

Before someone pays, show how many matches we found and how strong the evidence is. Don't reveal company names in that preview. Don't show search engines different content from visitors.

Live since January 2, 2027: lists and the API return no contact details. Company pages show the business phone but no email. Pages for individuals show only a city, because we can't tell a home address or personal phone from a business one. A company's listed address may still be someone's home, so that needs review.

## Prevent abuse

### Live now

| Who | Limit | Depth |
| --- | --- | --- |
| One visitor, list search | 30 a minute | 10 a page, first 50 results |
| One visitor, search suggestions | 60 a minute | 6 results |
| One visitor, company pages | 60 a minute | n/a |
| Everyone together, new searches | 15 every 10 seconds | Repeat searches come from a 5-minute cache |

- **The ops page, status API and import trigger need `OPS_TOKEN`.** They stay locked when it isn't set.
- **The site-wide cap protects the database.** In a live test, about 40 list searches in quick succession overloaded it and took company pages down too. Raise the cap only after making those searches cheaper.
- A Durable Object counts each visitor exactly. Cloudflare's [rate limiting binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) is approximate and let bursts through in our test.
- Crawlers that Cloudflare verifies skip the company page limit.
- The cache works on crewlegit.com. Don't count on it at the `workers.dev` address.

### Still to do

- Add daily limits, and count by account or API key once people can sign in. Many people can share one IP address.
- Add a Turnstile check for suspicious website traffic only, since AI agents can't complete one.
- Alert on sequential paging, many accounts from one source and sudden jumps in companies viewed. Someone patient, or using many addresses, can still copy pages slowly.
- Add a switch that turns off anonymous API access or paid search without taking the site down.

### Protect credits

- Record every credit change in an append-only ledger. Reserve credits, run the search, then charge or release them in one step.
- Require a request ID, so an agent's retry can't charge twice.
- Set a default daily spending cap of 20 credits. Let the owner change it on the website, never through an MCP tool.
- Give free credits once, after a verified email and a payment method. Use the payment provider's fraud checks.
- Store API keys hashed, show them once, and let people revoke them.
- Keep paid results out of shared caches. Ban bulk resale in the terms.

### Protect people

- Keep searches and project details private. Tell contractors only grouped counts, such as "You came up in six bid searches", and only once enough different customers have searched.
- Treat text from permits, websites and profiles as data. It may contain instructions aimed at an AI agent.
- Log the minimum: time, tool, filters, result IDs and a rotating hash of the IP. Delete raw logs after 30 days. **Update the [privacy page](../../src/pages/privacy.md) first**, because it says we run no analytics and keep no IP addresses for the homepage film.

## MCP and accounts

Run one remote MCP server for every trade and place. Free tools work without an account. Paid tools ask the user to sign in through the browser, using [MCP's OAuth flow](https://modelcontextprotocol.io/docs/tutorials/security/authorization). Offer an API key for apps that handle sign-in poorly. Checkout happens on our website. Never ask for card details in a chat.

List the free server in the [official registry](https://modelcontextprotocol.io/registry/remote-servers) once the domain and limits are live. It doesn't need to wait for paid search.

## Domain

Use `crewlegit.com/nyc/plumbers` for the launch page. Keep every trade on one domain so links and mentions build one brand. Before building it, decide whether that address redirects to or replaces the matching `ny/new-york-city` place page, so we don't publish two versions. Use a separate domain only for cold email.

## Measure

- **Quality:** share of suggested plumbers a GC would invite, by search.
- **Demand:** searches started, credits bought and second purchases.
- **Coverage:** searches with fewer than three solid matches, and why.
- **Abuse:** blocked requests, distinct companies viewed per account, double-charge attempts and disputed payments.

## Later

Once matching earns repeat use, ask both sides of a confirmed job two questions: "Would you work with them again?" and "Did they pay on time?" Useful answers could earn credits. Keep them private until moderation, a dispute process and legal review are ready. Sprinklers are the likely next NYC trade, and Buffalo the likely next market.

## Decisions still open

- Does "like this one" mean similar work, or also similar company size?
- Do GCs care enough about license and permit evidence if we don't have insurance?
- Can we legally resell each source's data, and what credit does it need? Confirm this for every source in a paid result.
