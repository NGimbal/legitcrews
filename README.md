# LegitCrews website

Plain HTML pages in `public/`, served by Cloudflare Workers static assets. There is no build step and no Worker code.

## Run it

You need Node 22 or later.

```sh
npm install
npm run dev
```

## Add a guide

1. Copy an article in `public/blog/`. The file name becomes the URL.
2. Update the title, description, canonical link, dates and JSON-LD.
3. Link it from `public/blog/index.html` and the homepage.
4. Run `npm run sitemap`, then `npm test`.

## Deploy

```sh
npx wrangler login
npm run deploy
```

The first deploy gives you a `workers.dev` address. Add `legitcrews.com` to Cloudflare, then connect it to the Worker under Settings, Domains & Routes.

## Before launch

- Register legitcrews.com.
- Set up the hello@legitcrews.com mailbox. Every contact link uses it.
- Have a lawyer review `terms.html` and `privacy.html`, and add the legal company name.
- Submit `https://legitcrews.com/sitemap.xml` in Google Search Console.
