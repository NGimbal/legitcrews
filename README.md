# LegitCrews website

Astro builds the place pages. The Cloudflare Worker serves search, contractor profiles and film requests.

**Launching a new locality?** Start with the [locality launch checklist](docs/launches/README.md) and copy the [launch record](docs/launches/template.md) for each place and trade. Directory coverage and the state film can ship independently.

| Folder | Contents |
| --- | --- |
| `places/` | Location pages and license sources. See [places/README.md](places/README.md) |
| `guides/` | Articles, one Markdown file each |
| `src/pages/` | Homepage, terms, privacy and page templates |
| `src/content.config.ts` | The front matter schema. A build fails when a file breaks it |
| `src/styles/global.css` | Colors, type and layout. The brand colors sit at the top |

## Run it

You need Node 22.23.4 or later.

```sh
npm install
npm run dev
```

## Add a guide

Add a Markdown file to `guides/` with a `title`, `description` and `updated` date. The file name becomes the address. The guide list and sitemap update themselves.

## Edit a location page

Edit the folder in `places/`. A page stays out of Google until its `reviewed` field is `true`.

## Check and deploy

```sh
npm run check
npm test
npx wrangler login
npm run deploy
```

`npm run preview` serves the built site through Cloudflare's local server.

The `legitcrews` Worker serves [crewlegit.com](https://crewlegit.com/) and [www.crewlegit.com](https://www.crewlegit.com/). The custom domains are configured in `wrangler.jsonc`. Keep the root domain as the canonical URL for pages and sitemaps.

`package.json` pins `@astrojs/astro2tsx` to 0.1.5 because 0.1.6 breaks `npm run check`. Remove the pin after a fixed release.

## Ops access

`/ops` and `/api/ops/*` stay locked until you set a token. Use a long random value:

```sh
openssl rand -hex 32
npx wrangler secret put OPS_TOKEN
```

In a browser, sign in with any username and the token as the password. To start an import, send `Authorization: Bearer <token>`. For local work, put `OPS_TOKEN` in `.dev.vars`.

## Before launch

- Set up the hello@crewlegit.com mailbox. Every contact link uses it.
- Have a lawyer review `terms.html` and `privacy.html`, and add the legal company name.
- Submit `https://crewlegit.com/sitemap.xml` in Google Search Console.
