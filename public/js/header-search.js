// Suggestions under the search bar in the header.
(() => {
  const form = document.querySelector('[data-global-search]');
  if (!form) return;
  const input = form.querySelector('input[name="q"]');
  const box = form.querySelector('.search-suggest');
  let timer = 0, ctrl = null, activeIdx = -1;
  const hide = () => { box.hidden = true; box.replaceChildren(); activeIdx = -1; };
  const addGroup = label => {
    const d = document.createElement('div');
    d.className = 'suggest-group';
    d.textContent = label;
    box.append(d);
  };
  const addRow = (cls, url, title, sub) => {
    const a = document.createElement('a');
    a.className = cls;
    a.setAttribute('href', url);
    if (sub !== undefined) {
      const s = document.createElement('strong');
      s.textContent = title;
      const m = document.createElement('span');
      m.textContent = sub;
      a.append(s, m);
    } else {
      a.textContent = title;
    }
    box.append(a);
  };
  const setActive = idx => {
    const links = [...box.querySelectorAll('a')];
    if (!links.length) return;
    activeIdx = ((idx % links.length) + links.length) % links.length;
    links.forEach((a, i) => a.classList.toggle('is-active', i === activeIdx));
  };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { hide(); return; }
    timer = setTimeout(async () => {
      if (ctrl) ctrl.abort();
      ctrl = new AbortController();
      try {
        const res = await fetch('/api/search?q=' + encodeURIComponent(q), { signal: ctrl.signal });
        if (!res.ok) return;
        const data = await res.json();
        box.replaceChildren();
        activeIdx = -1;
        if ((data.places || []).length) {
          addGroup('Places');
          for (const p of data.places.slice(0, 3)) {
            addRow('suggest-item', '/' + p.path + '/', p.label, p.businesses ? Number(p.businesses).toLocaleString('en-US') + ' pros' : p.kind);
          }
        }
        if ((data.businesses || []).length) {
          addGroup('Contractors (' + Number(data.total || 0).toLocaleString('en-US') + ')');
          for (const b of data.businesses.slice(0, 5)) {
            const meta = [b.city, b.state, b.active_license_count ? 'active license' : '', b.recent_permit_count ? Number(b.recent_permit_count).toLocaleString('en-US') + (b.recent_permit_count === 1 ? ' recent permit' : ' recent permits') : ''].filter(Boolean).join(' · ');
            addRow('suggest-item', '/businesses/' + b.id + '/', b.legal_name, meta);
          }
        }
        if (!box.querySelector('a')) { hide(); return; }
        addRow('suggest-all', '/search/?q=' + encodeURIComponent(q), 'See all results for “' + q + '” →');
        box.hidden = false;
      } catch {}
    }, 140);
  });
  input.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') { hide(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIdx + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIdx - 1); }
    else if (e.key === 'Enter' && activeIdx >= 0) {
      const a = box.querySelectorAll('a')[activeIdx];
      if (a) { e.preventDefault(); location.href = a.getAttribute('href'); }
    }
  });
  document.addEventListener('click', e => { if (!form.contains(e.target)) hide(); });
})();
