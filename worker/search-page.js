import { esc, fmtDollars, fmtNum, fmtTrade } from './format.js'
import { PROJECT_TYPES, SEGMENTS, SORTS, TRADES, filtersToQuery } from './directory.js'

const VALUE_PRESETS = [
  [null, 10000, 'Under $10k'],
  [10000, 50000, '$10k to $50k'],
  [50000, 250000, '$50k to $250k'],
  [250000, null, '$250k and up'],
]

const FIRST_PROJECTS = 8

const valueLabel = (min, max) => min && max
  ? `${fmtDollars(min)} to ${fmtDollars(max)}`
  : min ? `${fmtDollars(min)} and up` : `Up to ${fmtDollars(max)}`

const tradeLabel = t => TRADES[t] || fmtTrade(t)
const options = (entries, selected) => entries.map(([v, label]) => `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(label)}</option>`).join('')

/**
 * @param filters  filters in effect, with any place or trade we read out of the search words
 * @param typed    exactly what the person typed
 * @param inferred true when we turned some of those words into a place or trade filter
 * @param literal  true when they asked us to search the words as typed
 * @param result   queryDirectory() output, or null when the database is down
 * @param gap      permitCoverage() plus the wider search to offer, when a place's permits rarely name a crew
 */
export function renderSearch({ filters, typed, inferred, literal, result, gap, page, pageSize, maxResults, places, matchedPlaces }) {
  const { q, place, trade, segment, projects, minValue, maxValue, unpriced, licensed, permits, sort } = filters
  const href = (overrides = {}, pageNo = 1) => {
    const qs = filtersToQuery({ ...filters, ...overrides }, { literal: literal ? 1 : '', page: pageNo > 1 ? pageNo : '' })
    return esc(`/search/${qs ? `?${qs}` : ''}`)
  }
  const placeLabel = place ? places.find(p => p.path === place)?.label || place : ''

  const active = [
    place && [placeLabel, { place: '' }],
    trade && [tradeLabel(trade), { trade: '' }],
    ...projects.map(p => [PROJECT_TYPES[p], { projects: projects.filter(x => x !== p) }]),
    (minValue || maxValue) && [`Median permit: ${valueLabel(minValue, maxValue)}${unpriced ? ', or unknown' : ''}`, { minValue: null, maxValue: null }],
    segment && [`Works on ${SEGMENTS[segment].toLowerCase()}`, { segment: '' }],
    licensed && ['Has an active license', { licensed: false }],
    permits && ['Pulled a permit lately', { permits: false }],
  ].filter(Boolean)

  // Place and trade sit in the search bar, so the phone button only counts what's behind it.
  const panelCount = projects.length + [minValue || maxValue, segment, licensed, permits].filter(Boolean).length

  const heading = typed
    ? `Here's what we found for “${typed}”`
    : placeLabel ? `Who works in ${placeLabel}?` : 'Find a crew and check their record'

  const placeOptions = places
    .filter(p => p.businesses > 0)
    .sort((a, b) => a.label.localeCompare(b.label))
    .map(p => [p.path, `${p.label} (${fmtNum(p.businesses)})`])
  if (place && !placeOptions.some(([path]) => path === place)) placeOptions.unshift([place, placeLabel])
  const tradeOptions = Object.entries(TRADES)
  if (trade && !TRADES[trade]) tradeOptions.unshift([trade, tradeLabel(trade)])

  const projectBox = ([slug, label]) => `<label class="check"><input type="checkbox" name="project" value="${slug}"${projects.includes(slug) ? ' checked' : ''}> ${esc(label)}</label>`
  const projectEntries = Object.entries(PROJECT_TYPES)
  const moreProjects = projectEntries.slice(FIRST_PROJECTS)

  const body = `
    <form class="wrap page-wide finder" id="finder" action="/search/" method="get" role="search" autocomplete="off">
      <h1>${esc(heading)}</h1>
      <div class="finder-bar">
        <label class="field finder-q"><span>Who or what are you looking for?</span>
          <input type="search" id="finder-q" name="q" value="${esc(q)}" placeholder="Company name, person or license number"></label>
        <label class="field"><span>Where's the work?</span>
          <select id="finder-place" name="place"><option value="">Anywhere</option>${options(placeOptions, place)}</select></label>
        <label class="field"><span>What do they do?</span>
          <select id="finder-trade" name="trade"><option value="">Any trade</option>${options(tradeOptions, trade)}</select></label>
        <button type="submit" class="button">Search</button>
      </div>
      ${literal ? '<input type="hidden" name="literal" value="1">' : ''}

      <div class="finder-grid">
        <div class="finder-side">
          <button type="button" class="finder-toggle" aria-expanded="false" aria-controls="finder-filters">Narrow it down <span data-filter-count>${panelCount ? `(${panelCount})` : ''}</span></button>
          <div class="finder-filters" id="finder-filters">
            <fieldset>
              <legend>What's the project?</legend>
              ${projectEntries.slice(0, FIRST_PROJECTS).map(projectBox).join('')}
              <details${moreProjects.some(([slug]) => projects.includes(slug)) ? ' open' : ''}><summary>Show more projects</summary>${moreProjects.map(projectBox).join('')}</details>
            </fieldset>
            <fieldset>
              <legend>How big are their jobs?</legend>
              <p class="hint" id="value-hint">We take the median value of the permits they pulled in the past 12 months. Not every city publishes values.</p>
              <div class="range">
                <label><span>From</span><input type="text" inputmode="decimal" id="min-value" name="min_value" value="${minValue ? esc(fmtDollars(minValue)) : ''}" placeholder="$0" aria-describedby="value-hint"></label>
                <label><span>To</span><input type="text" inputmode="decimal" id="max-value" name="max_value" value="${maxValue ? esc(fmtDollars(maxValue)) : ''}" placeholder="No limit" aria-describedby="value-hint"></label>
              </div>
              <div class="presets">${VALUE_PRESETS.map(([min, max, label]) => `<button type="button" class="chip" data-min="${min ?? ''}" data-max="${max ?? ''}">${label}</button>`).join('')}</div>
              <label class="check"><input type="checkbox" name="unpriced" value="1"${unpriced ? ' checked' : ''}> Keep crews when we don't know their permit values</label>
            </fieldset>
            <fieldset>
              <legend>What do they work on?</legend>
              ${[['', 'Anything'], ...Object.entries(SEGMENTS)].map(([v, label]) => `<label class="check"><input type="radio" name="segment" value="${v}"${v === segment ? ' checked' : ''}> ${esc(label)}</label>`).join('')}
            </fieldset>
            <fieldset>
              <legend>What's on their record?</legend>
              <label class="check"><input type="checkbox" name="licensed" value="1"${licensed ? ' checked' : ''}> They have an active license</label>
              <label class="check"><input type="checkbox" name="permits" value="1"${permits ? ' checked' : ''}> They pulled a permit in the past 12 months</label>
            </fieldset>
            <button type="submit" class="button finder-apply">Show crews</button>
          </div>
        </div>

        <div class="finder-results" id="finder-results" data-active="${panelCount}">
          ${renderResults()}
        </div>
      </div>
    </form>
    <script>${CLIENT_JS}</script>`

  return { heading, body }

  function renderResults() {
    const chips = active.length ? `<p class="active-filters">${active.map(([label, off]) => `<a class="chip is-selected" href="${href(off)}" aria-label="Remove ${esc(label)}">${esc(label)} <span aria-hidden="true">×</span></a>`).join('')}<a class="clear" href="${href({ place: '', trade: '', segment: '', projects: [], minValue: null, maxValue: null, licensed: false, permits: false })}">Clear them all</a></p>` : ''
    const notes = [
      inferred ? `We read “${esc(typed)}” as a place or a trade and set the filters for you. <a href="/search/?${esc(filtersToQuery({ q: typed }, { literal: 1 }))}">Search those exact words instead</a>.` : '',
      gap ? `${esc(placeLabel)}'s permits rarely tell us which crew did the work. We found ${fmtNum(gap.total)} that match, but we can only tie ${fmtNum(gap.licensed)} to a crew with an active license. <a href="/search/?${esc(filtersToQuery(gap.wider))}">See all ${fmtNum(gap.crews)} licensed crews there, whatever the project</a>.` : '',
      matchedPlaces.length ? `Want the local rules? See ${matchedPlaces.map(p => `<a href="/${esc(p.path)}/">${esc(p.label)}</a>`).join(', ')}.` : '',
    ].filter(Boolean).map(n => `<p class="hint">${n}</p>`).join('')

    if (!result) {
      return `${chips}<div class="empty" role="alert"><h2>We can't search right now</h2><p>Our records didn't answer. Give it a minute and try again.</p></div>`
    }

    const sorts = Object.entries(SORTS).filter(([v]) => v !== 'match' || q)
    const head = `
      <div class="results-head">
        <h2 role="status">${result.total === 1 ? 'We found 1 crew' : `We found ${fmtNum(result.total)} crews`}</h2>
        <label><span>Sort by</span> <select id="finder-sort" name="sort">${options(sorts, sort)}</select></label>
      </div>`
    if (!result.businesses.length) {
      return `${head}${chips}${notes}<div class="empty"><p>${active.length ? 'Nobody matches all of that. Try taking a filter off.' : 'Nobody matches that. Check the spelling, or search by license number.'}</p></div>`
    }

    // Say "matching" whenever the count covers fewer permits than the crew's whole year.
    const narrowed = place || trade || projects.length
    const totalPages = Math.max(1, Math.ceil(Math.min(result.total, maxResults) / pageSize))
    return `${head}${chips}${notes}
      <ul class="crews">${result.businesses.map(b => crewRow(b, narrowed)).join('')}</ul>
      ${totalPages > 1 ? `<nav class="pager" aria-label="Pages">
        ${page > 1 ? `<a href="${href({}, page - 1)}">← Previous</a>` : ''}
        <span class="date">Page ${fmtNum(page)} of ${fmtNum(totalPages)}</span>
        ${page < totalPages ? `<a href="${href({}, page + 1)}">Next →</a>` : ''}
      </nav>` : ''}
      ${result.total > maxResults && page === totalPages ? `<p class="hint">We stop at the first ${maxResults} crews. Add a trade, place or project to narrow it down.</p>` : ''}`
  }
}

function crewRow(b, narrowed) {
  const n = b.recent_permit_count
  const license = b.active_license_count
    ? `<span class="badge badge-ok">${b.active_license_count === 1 ? 'Active license' : `${fmtNum(b.active_license_count)} active licenses`}</span>`
    : b.license_count
      ? '<span class="badge">License not active</span>'
      : '<span class="badge badge-soft">No license found yet</span>'
  const coverage = b.service_basis === 'state_license'
    ? '<span class="badge badge-soft">Statewide license</span>'
    : ''
  const where = [b.city, b.state].filter(Boolean).join(', ')
  return `<li>
    <div class="crew-who">
      <h3><a href="/businesses/${esc(b.id)}/">${esc(b.legal_name)}</a></h3>
      <p class="biz-meta">${license}${coverage}${where ? `<span>${esc(where)}</span>` : ''}</p>
      ${b.trades.length ? `<p class="crew-trades">${esc(b.trades.map(tradeLabel).join(', '))}</p>` : ''}
    </div>
    <dl class="crew-stats">
      <div><dt>${narrowed ? 'matching permits' : n === 1 ? 'permit' : 'permits'}, past 12 months</dt><dd>${fmtNum(n)}</dd></div>
      <div><dt>median permit value</dt><dd>${fmtDollars(b.median_permit_value) || '<span class="none">Not published</span>'}</dd></div>
    </dl>
  </li>`
}

// Changing a filter swaps the results in place. Without JavaScript the form still submits as usual.
const CLIENT_JS = `
(() => {
  const form = document.getElementById('finder');
  const results = document.getElementById('finder-results');
  const toggle = form.querySelector('.finder-toggle');
  form.classList.add('is-live');
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(form.classList.toggle('is-open')));
  });

  const currentUrl = () => {
    const sp = new URLSearchParams();
    for (let [k, v] of new FormData(form)) {
      if (k.endsWith('_value')) v = v.replace(/[$,\\s]/g, '');
      if (v && !(k === 'sort' && v === 'permits')) sp.append(k, v);
    }
    if (!sp.has('min_value') && !sp.has('max_value')) sp.delete('unpriced');
    const qs = sp.toString();
    return '/search/' + (qs ? '?' + qs : '');
  };

  let ctrl = null;
  const refresh = async () => {
    if (ctrl) ctrl.abort();
    const mine = ctrl = new AbortController();
    const url = currentUrl();
    results.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(url, { signal: mine.signal });
      const next = new DOMParser().parseFromString(await res.text(), 'text/html').getElementById('finder-results');
      if (!next) throw new Error('no results in response');
      const focused = results.contains(document.activeElement) ? document.activeElement.id : '';
      results.replaceChildren(...next.childNodes);
      if (focused) document.getElementById(focused)?.focus();
      const n = Number(next.dataset.active);
      form.querySelector('[data-filter-count]').textContent = n ? '(' + n + ')' : '';
      history.pushState(null, '', url);
      results.removeAttribute('aria-busy');
    } catch (err) {
      if (err.name !== 'AbortError') location.href = url;
    }
  };

  form.addEventListener('change', e => { if (e.target.name !== 'q') refresh(); });
  form.addEventListener('submit', e => {
    if (e.submitter && e.submitter.classList.contains('finder-apply')) return;
    e.preventDefault();
    location.href = currentUrl();
  });
  form.addEventListener('click', e => {
    const preset = e.target.closest('[data-min]');
    if (!preset) return;
    const money = v => v ? '$' + Number(v).toLocaleString('en-US') : '';
    form.elements.min_value.value = money(preset.dataset.min);
    form.elements.max_value.value = money(preset.dataset.max);
    refresh();
  });
  addEventListener('popstate', () => location.reload());
})();`
