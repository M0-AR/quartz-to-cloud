// Room 3 · Library: search and browse everything, plus activities.
const Library = (() => {
  // the four companies shown first: one each for design, fabrication, scanners and memory
  const FEATURED = ['nvidia', 'tsmc', 'asml', 'hynix'];
  const featured = id => FEATURED.includes(id) ? FEATURED.indexOf(id) : FEATURED.length;
  const CATS = [
    { id: 'companies', label: 'Companies', icon: 'building-2', items: () => Object.values(COMPANIES).sort((a, b) => featured(a.id) - featured(b.id)).map(c => ({ key: 'co:' + c.id, title: c.name, sub: `${c.role} · ${REGIONS[c.cc].name}`, lead: mark(c.id), text: c.desc })) },
    { id: 'components', label: 'Components', icon: 'cpu', items: () => COMPONENTS.map(c => ({ key: 'comp:' + c.id, title: c.name, sub: c.sub, lead: Art.thumb(c.art, 48), text: c.text })) },
    { id: 'materials', label: 'Materials', icon: 'gem', items: () => MATERIALS.map(m => ({ key: 'mat:' + m.key, title: m.name, sub: `${m.sym} · ${m.form}`, lead: Art.thumb(m.art, 48), text: m.text + ' ' + m.use })) },
    { id: 'equipment', label: 'Equipment', icon: 'wrench', items: () => EQUIPMENT.map(e => ({ key: 'eq:' + e.id, title: e.name, sub: `${COMPANIES[e.company].name} · ${REGIONS[COMPANIES[e.company].cc].name}`, lead: Art.thumb(e.art, 48), text: e.text })) },
    { id: 'glossary', label: 'Glossary', icon: 'book-open', items: () => GLOSSARY.map(([t, d]) => ({ key: 'term:' + encodeURIComponent(t), title: t, sub: d, lead: `<span class="gl-ic">${icon('book-open', 20)}</span>`, text: d })) },
    { id: 'history', label: 'History', icon: 'history', items: () => HISTORY.map(h => ({ key: 'hist:' + h.year, title: h.title, sub: String(h.year), lead: `<span class="yr">${h.year}</span>`, text: h.text })), hidden: true }
  ];
  const ACTS = [['prompt', 'Run a prompt', 'zap'], ['token', 'Pick the next token', 'sparkles'], ['life', 'Chip lifecycle', 'clock'], ['history', 'Industry history', 'history'], ['nvsup', 'NVIDIA’s suppliers', 'workflow'], ['tsmc', 'Why is TSMC so hard to replace?', 'building-2'], ['quiz', 'Quiz yourself', 'graduation-cap'], ['about', 'Sources & notes', 'book-marked']];
  const PAGES = [['overview', 'Who makes a GPU?', 'users'], ['stage/raw', 'Six stages, step by step', 'workflow'], ['hbm', 'Inside HBM', 'memory-stick'], ['layers', 'Module and cooling', 'thermometer'], ['fab', 'Explore the fab', 'wrench'], ['uses', 'Materials and their uses', 'gem'], ['tpu', 'GPU vs. TPU', 'arrow-left-right'], ['overview/timeline/life/1', 'Timeline', 'clock'], ['trip/design', 'Factory tour', 'factory'], ['made/risk/asml/lasts', 'What if a supplier stopped?', 'triangle-alert']];
  // shortcuts shown above a filtered shelf
  const SHORTCUTS = { companies: [['library/act/nvsup', 'NVIDIA’s suppliers', 'workflow'], ['overview', 'Who makes a GPU?', 'users']], components: [['hbm', 'Inside HBM', 'memory-stick'], ['tpu', 'GPU vs. TPU', 'arrow-left-right']], materials: [['uses', 'Material uses', 'gem'], ['made/minerals', 'Minerals map', 'globe']], equipment: [['fab', 'Explore the fab', 'wrench'], ['stage/tools', 'How a scanner prints', 'factory']], glossary: [['overview/timeline/history/1', 'Industry timeline', 'history']] };
  let q = '';
  const total = () => CATS.reduce((a, c) => a + c.items().length, 0);
  const itemHtml = it => `<button class="item" data-open="${it.key}" aria-label="Explore ${it.title.replace(/"/g, '')}">${it.lead}<span><b>${it.title}</b><small>${it.sub}</small></span></button>`;

  function results(cat) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const match = it => terms.every(t => (it.title + ' ' + it.sub + ' ' + it.text + ' ' + tr(it.title) + ' ' + tr(it.sub) + ' ' + tr(it.text)).toLowerCase().includes(t));
    const cats = cat === 'all' ? CATS : CATS.filter(c => c.id === cat);
    let html = '';
    if (cat === 'all' && !terms.length) html += `<div class="features"><button class="feature" data-go="hbm">${Art.thumb('hbm', 92)}<span><b>Inside HBM</b><small>Layers, makers and model sizes</small></span></button><button class="feature" data-go="made/minerals/trace/1">${Art.thumb('wafer', 92)}<span><b>Quartz to wafer</b><small>Follow the silicon</small></span></button><button class="feature" data-go="overview">${Art.thumb('fab', 92)}<span><b>Who makes a GPU?</b><small>Six stages, one chip</small></span></button></div>`;
    let any = false;
    for (const c of cats) {
      let list = c.items().filter(match);
      if (!list.length) continue;
      any = true;
      const n = list.length, cut = cat === 'all' && !terms.length ? 4 : n;
      html += `<section class="lsec"><div class="lsec-h"><h2>${c.label}${terms.length ? ` <small style="color:var(--muted);font-weight:500">${n}</small>` : ''}</h2>${cut < n ? `<button class="link" data-go="library/${c.id}">View all ${n}</button>` : ''}</div><div class="items">${list.slice(0, cut).map(itemHtml).join('')}</div></section>`;
    }
    return any ? html : `<p class="empty">Nothing matches “${q.replace(/</g, '&lt;')}”. Try a company, a part or a term like “HBM”.</p>`;
  }

  function render(main, args) {
    const act = args[0] === 'act' && ACTS.some(a => a[0] === args[1]) ? args[1] : null;
    const cat = CATS.some(c => c.id === args[0]) ? args[0] : 'all';
    main.innerHTML = `<div class="lib"><aside class="side"><h1>Library</h1>
      <div role="group" aria-label="Browse by category"><button data-go="library" aria-pressed="${cat === 'all' && !act}">${icon('library', 17)} All <span class="n">${total()}</span></button>
      ${CATS.filter(c => !c.hidden).map(c => `<button data-go="library/${c.id}" aria-pressed="${cat === c.id}">${icon(c.icon, 17)} ${c.label} <span class="n">${c.items().length}</span></button>`).join('')}</div>
      <hr><div class="acts" role="group" aria-label="Library activities">${ACTS.map(([k, l, ic]) => `<button data-go="library/act/${k}" aria-pressed="${act === k}">${icon(ic, 17)} ${l}</button>`).join('')}</div>
      <hr><div class="acts" role="group" aria-label="Exhibits">${PAGES.map(([g, l, ic]) => `<button data-go="${g}">${icon(ic, 17)} ${l}</button>`).join('')}</div></aside>
      ${act ? `<div class="lib-act"><button class="link" data-go="library">${icon('chevron-left', 16)} Back to Library</button><div class="dwr">${Drawer.page(act)}</div></div>`
        : `<div><label class="search">${icon('search', 18)}<input type="search" placeholder="Search companies, parts, terms…" aria-label="Search the library" value="${q.replace(/"/g, '&quot;')}"></label>${SHORTCUTS[cat] ? `<div class="chips shortcuts">${SHORTCUTS[cat].map(([g, l, ic]) => `<button class="chip" data-go="${g}">${icon(ic, 16)} ${l}</button>`).join('')}</div>` : ''}<div id="lib-res">${results(cat)}</div></div>`}</div>`;
    if (act) {
      if (act === 'quiz') Object.assign(Quiz, { i: 0, score: 0, picked: null });
      Drawer.mount(act, $('.lib-act', main));
      document.title = `${ACTS.find(a => a[0] === act)[1]} · Library · ${SITE}`;
      return;
    }
    const input = $('.search input', main);
    input.oninput = () => { q = input.value; $('#lib-res', main).innerHTML = results(cat); };
    document.title = `${cat === 'all' ? 'Library' : CATS.find(c => c.id === cat).label + ' · Library'} · ${SITE}`;
  }
  return { render };
})();
