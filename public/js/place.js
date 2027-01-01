// Place pages: the coverage map, the market charts and the live contractor list.
(() => {
  const svg = document.querySelector('[data-coverage-map]');
  const out = document.querySelector('.map-readout');
  if (!svg || !out) return;
  const reset = () => { out.textContent = out.dataset.default || ''; };
  svg.querySelectorAll('a[data-tip]').forEach(el => {
    const show = () => { out.textContent = el.dataset.tip || ''; };
    el.addEventListener('pointerenter', show);
    el.addEventListener('focus', show);
  });
  svg.addEventListener('pointerleave', reset);
  svg.addEventListener('focusout', e => { if (!svg.contains(e.relatedTarget)) reset(); });
})();

document.querySelectorAll('[data-chart]').forEach(card => {
  const out = card.querySelector('.chart-readout');
  if (!out) return;
  const reset = () => { out.textContent = out.dataset.default || ''; card.querySelectorAll('.is-active').forEach(el => el.classList.remove('is-active')); };
  card.querySelectorAll('.chart-col').forEach(col => {
    const show = () => { card.querySelectorAll('.is-active').forEach(el => el.classList.remove('is-active')); col.classList.add('is-active'); out.textContent = col.dataset.tip || ''; };
    col.addEventListener('pointerenter', show);
    col.addEventListener('focus', show);
  });
  card.addEventListener('pointerleave', reset);
  card.addEventListener('focusout', e => { if (!card.contains(e.relatedTarget)) reset(); });
});

(() => {
  const host = document.querySelector('[data-place-businesses]');
  if (!host) return;
  const place = host.dataset.placeBusinesses;
  const list = host.querySelector('[data-biz-list]');
  fetch('/api/businesses?place=' + encodeURIComponent(place) + '&limit=10')
    .then(r => r.ok ? r.json() : null)
    .then(data => {
      if (!data || !data.businesses || !data.businesses.length) return;
      const intro = host.querySelector('.biz-intro');
      if (intro && data.total > 0) {
        intro.replaceChildren(
          document.createTextNode('Showing ' + data.businesses.length + ' of '),
          Object.assign(document.createElement('strong'), { textContent: Number(data.total).toLocaleString('en-US') }),
          document.createTextNode(' verified businesses in ' + host.dataset.placeName + '. '),
          Object.assign(document.createElement('a'), { href: '/search/?place=' + encodeURIComponent(place), textContent: 'Search all →' }),
        );
      }
      list.replaceChildren(...data.businesses.map(b => {
        const li = document.createElement('li');
        const h3 = document.createElement('h3');
        const a = document.createElement('a');
        a.href = '/businesses/' + b.id + '/';
        a.textContent = b.legal_name;
        h3.append(a);
        const p = document.createElement('p');
        p.className = 'biz-meta';
        if (b.license_count) p.append(Object.assign(document.createElement('span'), { className: 'badge badge-ok', textContent: b.license_count + ' license' + (b.license_count === 1 ? '' : 's') }));
        if (b.recent_permit_count) p.append(Object.assign(document.createElement('span'), { className: 'badge', textContent: Number(b.recent_permit_count).toLocaleString('en-US') + (b.recent_permit_count === 1 ? ' permit' : ' permits') + ', past 12 months' }));
        const trades = (b.trades || []).map(t => t.replace(/-/g, ' ')).join(', ');
        if (trades) p.append(Object.assign(document.createElement('span'), { textContent: trades }));
        const loc = [b.city, b.state].filter(Boolean).join(', ');
        if (loc) p.append(Object.assign(document.createElement('span'), { className: 'date', textContent: loc }));
        li.append(h3, p);
        return li;
      }));
    })
    .catch(() => {});
})();
