// The header and footer for every page. Astro pages and the Worker's pages both use these.
const escapeAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export const siteHeader = (query = '') => `<a class="skip" href="#main">Skip to content</a>
<header class="bar">
<a class="brand" href="/"><img src="/logo.webp?v=9" alt="crewlegit" width="480" height="300"></a>
<form class="global-search" action="/search/" method="get" role="search" data-global-search>
<input type="search" name="q" value="${escapeAttr(query)}" placeholder="Search contractors, trades, licenses, or places…" aria-label="Search contractors, trades, licenses, or places" autocomplete="off">
<button type="submit">Search</button>
<div class="search-suggest" hidden></div>
</form>
<nav class="links" aria-label="Main">
<a href="/search/">Search</a>
<a href="/blog/">Guides</a>
<a href="mailto:hello@crewlegit.com">Contact</a>
</nav>
</header>
<script src="/js/header-search.js" defer></script>`

export const siteFooter = `<footer class="site-foot">
<div class="bar">
<a class="brand" href="/"><img src="/logo.webp?v=9" alt="crewlegit" width="480" height="300"></a>
<nav class="links" aria-label="Footer">
<a href="/search/">Search</a>
<a href="/blog/">Guides</a>
<a href="/terms/">Terms of use</a>
<a href="/privacy/">Privacy</a>
</nav>
</div>
</footer>`
