# LegitCrews website

An Astro site that builds to static HTML. Cloudflare Workers serves the files. There is no Worker code and no browser JavaScript.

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

The first deploy gives you a `workers.dev` address. Add `legitcrews.com` to Cloudflare, then connect it to the Worker under Settings, Domains & Routes.

`package.json` pins `@astrojs/astro2tsx` to 0.1.5 because 0.1.6 breaks `npm run check`. Remove the pin after a fixed release.

## Before launch

- Register legitcrews.com.
- Set up the hello@legitcrews.com mailbox. Every contact link uses it.
- Have a lawyer review `terms.html` and `privacy.html`, and add the legal company name.
- Submit `https://legitcrews.com/sitemap.xml` in Google Search Console.
