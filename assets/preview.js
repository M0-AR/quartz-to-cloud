// Showcase page: language switch, key numbers from the real data, live demo tabs, feature cards, all-pages list,
// and lazy loading of the 3D hero, the game and the quiz.
(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rtl = () => document.documentElement.dir === 'rtl';
  const TABS = [
    { id: 'gpu', label: 'Inside a GPU', url: 'app.html#gpu/compute', cap: 'Take a GPU module apart: board, substrate, interposer, memory and compute die.' },
    { id: 'zoom', label: 'Zoom to atoms', url: 'app.html#zoom', cap: 'One zoom, nine levels, from the whole module down to silicon atoms.' },
    { id: 'journey', label: 'World journey', url: 'app.html#made/journey/1', cap: 'Follow one GPU from design in California to a server, stop by stop.' },
    { id: 'risk', label: 'What if?', url: 'app.html#made/risk/asml/lasts', cap: 'Pause a company or a country and see which stages stop or slow down.' },
    { id: 'tour', label: 'Factory tour', url: 'app.html#trip/fab/expose', cap: 'Eight illustrated scenes, from the design studio to the data center.' },
    { id: 'library', label: 'Library', url: 'app.html#library', cap: 'Search every company, part, material, machine and term.' },
    { id: 'hbm', label: 'Inside HBM', url: 'app.html#hbm', cap: 'Stack the memory layer by layer and check if a model fits.' }
  ];
  let FEATURES = [];

  document.addEventListener('DOMContentLoaded', () => {
    $('#lang-slot').innerHTML = langSwitch();
    numbers();
    liveTabs();
    fetch('docs/features.json').then(r => r.json()).then(f => { FEATURES = f; $('[data-num=features]').textContent = f.length; featureCards(); pageList(); }).catch(() => {});
    // 3D hero now; game and quiz when they come near the screen
    import('./hero.js').then(m => m.hero($('.hero-3d'))).catch(() => { $('.hero-3d canvas').hidden = true; $('.hero-still').hidden = false; });
    near($('#game-root'), () => import('./game.js').then(m => m.game($('#game-root'))));
    near($('#quiz-root'), () => Quiz2.mount($('#quiz-root')));
    $('#game-root').addEventListener('click', e => { if (e.target.closest('[data-gstart]')) import('./game.js').then(m => m.game($('#game-root'))); }, { once: true });
    $('#quiz-root').addEventListener('click', e => { if (e.target.closest('[data-qload]')) Quiz2.mount($('#quiz-root')); }, { once: true });
  });
  function near(el, fn) {
    let done = false;
    const go = () => { if (!done) { done = true; fn(); } };
    if (!('IntersectionObserver' in window)) return go();
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '400px 0px' });
    io.observe(el);
  }

  // ---------- key numbers, counted from js/data.js ----------
  function numbers() {
    const producers = new Set(MATERIALS.flatMap(m => m.producers.map(p => p[0])));
    const n = { companies: Object.keys(COMPANIES).length, countries: Object.keys(REGIONS).length, materials: MATERIALS.length, machines: EQUIPMENT.length, sources: Object.keys(SOURCES).length, producers: producers.size };
    $$('[data-num]').forEach(el => { if (n[el.dataset.num] !== undefined) el.textContent = n[el.dataset.num]; });
  }

  // ---------- live demo: WAI-ARIA tabs, manual activation, one iframe at a time ----------
  function liveTabs() {
    const list = $('#live .tabs'), panels = $('#live .panels');
    list.innerHTML = TABS.map((t, i) => `<button role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${t.label}</button>`).join('');
    panels.innerHTML = TABS.map((t, i) => `<div role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}" tabindex="0" ${i ? 'hidden' : ''}>${poster(t)}</div>`).join('');
    const tabs = $$('[role=tab]', list);
    const select = (i, focus) => {
      tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      $$('[role=tabpanel]', panels).forEach((p, k) => {
        p.hidden = k !== i;
        if (k !== i && p.querySelector('iframe')) p.innerHTML = poster(TABS[k]); // only the active tab may hold an iframe
      });
      const t = TABS[i];
      $('#live-url').textContent = new URL(t.url, location.href).href.replace(/^https?:\/\//, '');
      $('#live-full').href = t.url;
      $('#live-cap').textContent = t.cap;
      if (focus) tabs[i].focus();
    };
    list.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) select(tabs.indexOf(b), true); });
    list.addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const fwd = rtl() ? 'ArrowLeft' : 'ArrowRight', back = rtl() ? 'ArrowRight' : 'ArrowLeft';
      let j = null;
      if (e.key === fwd) j = (i + 1) % tabs.length; else if (e.key === back) j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = tabs.length - 1;
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return select(i, true); }
      if (j !== null) { e.preventDefault(); tabs[j].focus(); }
    });
    panels.addEventListener('click', e => {
      const b = e.target.closest('.launch'); if (!b) return;
      const p = b.closest('[role=tabpanel]'), t = TABS.find(x => 'panel-' + x.id === p.id);
      p.innerHTML = `<iframe src="${t.url}" title="Live demo: ${t.label}" loading="lazy" allow="fullscreen"></iframe>`;
      p.querySelector('iframe').focus(); // the button is gone; keep keyboard focus in the demo, not on <body>
    });
    select(0, false);
  }
  const poster = t => `<div class="poster"><img src="assets/posters/${t.id}.jpg" alt="Screenshot: ${t.label}" loading="lazy" width="1280" height="800"><button class="btn launch" type="button">${icon('play', 18)} Launch interactive demo</button></div>`;

  // ---------- features and all pages, from docs/features.json ----------
  const AREA_ICON = { Showcase: 'presentation', Everywhere: 'layout-grid', 'Inside a GPU': 'cpu', Zoom: 'zoom-in', 'How it’s made': 'globe', 'Factory tour': 'factory', 'Who makes a GPU?': 'users', Library: 'library', Details: 'book-open', 'Reading pages': 'book-marked' };
  const groups = () => FEATURES.reduce((g, f) => ((g[f.area] = g[f.area] || []).push(f), g), {});
  function featureCards() {
    $('#fgrid').innerHTML = Object.entries(groups()).filter(([a]) => a !== 'Showcase').map(([area, fs]) => `<a class="fcard" href="${fs[0].url}">${icon(AREA_ICON[area] || 'box', 22)}<h3>${area}</h3><b class="fn">${fs.length}</b><ul>${fs.slice(0, 3).map(f => `<li>${f.feature}</li>`).join('')}</ul></a>`).join('');
  }
  function pageList() {
    $('#plist').innerHTML = Object.entries(groups()).map(([area, fs]) => `<details><summary>${icon(AREA_ICON[area] || 'box', 18)} ${area} <span class="n">${fs.length}</span></summary><ul>${fs.map(f => `<li><a href="${f.url}">${f.feature}</a></li>`).join('')}</ul></details>`).join('');
  }
})();
