// Shared helpers, header, router and the side drawer.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const go = h => { if (location.hash !== '#' + h) location.hash = h; else render(); };

function mark(id, lg = false) {
  const c = COMPANIES[id], txt = c.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
  return `<span class="mark${lg ? ' lg' : ''}" style="background:${MARK[id] || '#3b4a6b'}" aria-hidden="true">${txt}</span>`;
}
const coChip = id => `<button class="chip" data-open="co:${id}">${mark(id)}${COMPANIES[id].name}</button>`;
function srcBlock(keys, label = 'Sources') {
  const list = (keys || '').split(' ').filter((k, i, a) => SOURCES[k] && a.indexOf(k) === i);
  if (!list.length) return '';
  return `<details class="src"><summary>${icon('book-marked', 17)} ${label} (${list.length})</summary><ol translate="no" dir="ltr">${list.map(k => `<li><a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${SOURCES[k][0]}</a></li>`).join('')}</ol></details>`;
}
const why = ([q, a]) => `<details class="more"><summary>${icon('lightbulb', 18)} ${q} ${icon('chevron-right', 16, 'chev')}</summary><p>${a}</p></details>`;
const fmtT = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + ' million t' : n.toLocaleString('en-US') + ' t';
const pct = (n, t) => { const p = n / t * 100; return (p >= 10 ? p.toFixed(1) : p.toFixed(1)).replace(/\.0$/, '') + '%'; };
const matByKey = k => MATERIALS.find(m => m.key === k);

// ---------- header ----------
const ROOMS = [['gpu', 'Inside a GPU', 'cpu'], ['made', 'How it’s made', 'globe'], ['library', 'Library', 'library']];
function header() {
  $('header').innerHTML = `
   <div class="head-l"><a class="brand" href="#gpu" aria-label="${SITE} home">
    <svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa6ff"/><stop offset=".55" stop-color="#2558e6"/><stop offset="1" stop-color="#16348f"/></linearGradient></defs><circle cx="16" cy="16" r="14" fill="url(#lg1)"/><path d="M9 11h14M9 16h14M9 21h14M11 9v14M16 9v14M21 9v14" stroke="#fff" stroke-opacity=".45" stroke-width="1"/><rect x="12.5" y="12.5" width="7" height="7" rx="1.2" fill="#fff"/></svg>
    <span>Quartz <span class="to">to</span> Cloud</span></a><span id="detour"></span><span id="ctx" aria-live="polite"></span></div>
   <nav class="rooms" aria-label="Rooms">${ROOMS.map(([id, label, ic]) => `<a href="#${id}" data-room="${id}">${icon(ic, 18)}${label}</a>`).join('')}</nav>
   <div class="head-r">${langSwitch()}<button class="icon-btn" data-open="find" aria-label="Search companies and terms (press /)" title="Search (/)">${icon('search', 20)}</button><button class="icon-btn" data-open="about" aria-label="About and sources">${icon('info', 20)}</button><a class="icon-btn" href="preview.html" target="_top" aria-label="Showcase: what this project is" title="Showcase">${icon('presentation', 20)}</a></div>`;
}

// ---------- router ----------
// Which room a hash belongs to; the trip and overview pages are rooms of their own.
const roomOf = h => { const r = h.replace(/^#/, '').split('/')[0]; return ['gpu', 'made', 'library', 'trip', 'overview', 'zoom', ...Pages.rooms].includes(r) ? r : 'gpu'; };
const NAV_ROOM = { zoom: 'gpu', trip: 'made', overview: 'library', layers: 'gpu', hbm: 'gpu', stage: 'made', fab: 'made', uses: 'library', tpu: 'library' };
let lastRoom = '';

// "Back to …": remembers where a cross-room link was followed from, with scroll and open drawers.
let detour = null;
function showDetour(room) {
  if (detour && detour.room === room) detour = null;
  const el = $('#detour'); if (!el) return;
  el.innerHTML = detour ? `<button class="detour" data-detour title="Back to ${detour.title}">${icon('corner-up-left', 16)}<span>Back to <b>${detour.title}</b></span></button>` : '';
}
function returnFromDetour() {
  const d = detour; detour = null;
  go(d.hash.replace(/^#/, ''));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    window.scrollTo(0, d.y);
    if (d.stack.length) { drawerStack = d.stack.slice(0, -1); openDrawer(d.stack.at(-1)); }
  }));
}

function render() {
  const parts = location.hash.slice(1).split('/').filter(Boolean);
  const room = roomOf(location.hash);
  $$('nav.rooms a').forEach(a => a.toggleAttribute('aria-current', a.dataset.room === (NAV_ROOM[room] || room)));
  showDetour(room);
  const main = $('main');
  if (room !== lastRoom) { main.innerHTML = ''; window.scrollTo(0, 0); }
  if (room !== 'made') Made.stop();
  if (room !== 'trip') Trip.stop();
  if (room !== 'overview') Overview.stop();
  if (!Pages.rooms.includes(room)) Pages.stop();
  if (room !== 'zoom') Zoom.stop();
  if (room === 'zoom') Zoom.render(main, parts.slice(1));
  if (Pages.rooms.includes(room)) Pages.render(main, room, parts.slice(1));
  if (room === 'gpu') Gpu.render(main, parts.slice(1), room !== lastRoom);
  if (room === 'trip') Trip.render(main, parts.slice(1), room !== lastRoom);
  if (room === 'overview') Overview.render(main, parts.slice(1), room !== lastRoom);
  if (room === 'made') Made.render(main, parts.slice(1), room !== lastRoom);
  if (room === 'library') Library.render(main, parts.slice(1));
  lastRoom = room;
  context(room);
  if (room === 'overview' || room === 'library' || Pages.rooms.includes(room)) main.insertAdjacentHTML('beforeend', journeyStrip());
}

// Header chip: where you are inside a room (hidden while a "Back to …" pill is shown).
function context(room) {
  const here = document.title.split(' · ')[0], roomName = (ROOMS.find(r => r[0] === (NAV_ROOM[room] || room)) || [])[1];
  const el = $('#ctx'); if (!el) return;
  el.innerHTML = !detour && here !== roomName && here !== SITE ? `<span class="ctx">${icon('chevron-right', 14)}${here}</span>` : '';
}

// The journey from chip to data center, shown at the foot of reading pages.
function journeyStrip() {
  const steps = [['gpu', 'The GPU', 'gpu'], ['gpu/compute', 'Anatomy', 'die'], ...['design', 'transfer', 'foundry', 'fab', 'test', 'assembly', 'server', 'datacenter'].map(id => ['trip/' + id, TRIP[id].rail, TRIP[id].art])];
  return `<nav class="jstrip" aria-label="Journey"><span class="jstrip-h">${icon('route', 17)} Journey</span><ol>${steps.map(([g, l, a]) => `<li><button data-go="${g}">${Art.thumb(a, 34)}<span>${l}</span></button></li>`).join('')}</ol></nav>`;
}

// ---------- drawer ----------
const drawer = () => $('#drawer');
let drawerStack = [];
function openDrawer(key, push = true) {
  const html = Drawer.page(key);
  if (!html) return;
  if (push) drawerStack.push(key);
  const d = drawer();
  d.innerHTML = `<div class="dwr-top"><div>${drawerStack.length > 1 ? `<button class="link" data-back>${icon('chevron-left', 16)} Back</button>` : ''}</div><button class="icon-btn" data-close aria-label="Close">${icon('x', 20)}</button></div><div class="dwr">${html}</div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  Drawer.mount && Drawer.mount(key, d);
}
function closeDrawer() { drawer().close(); }
document.addEventListener('DOMContentLoaded', () => drawer().addEventListener('close', () => { drawerStack = []; }));

const Drawer = {
  page(key) {
    const [kind, id] = key.split(':');
    const P = this[kind];
    return P ? P.call(this, id) : '';
  },
  co(id) {
    const c = COMPANIES[id]; if (!c) return '';
    const stages = CHAIN.filter(n => n.ids.split(' ').includes(id));
    return `<div class="co-head">${mark(id, true)}<div><h2>${c.name}</h2></div></div>
     <div class="meta">${icon('map-pin', 15)} ${REGIONS[c.cc].name} · ${c.role}</div>
     <p class="lead">${c.desc}</p>
     <h3>Why it matters</h3><p>${c.why}</p>
     ${CO_STORY[id] ? why(['How it started', CO_STORY[id]]) : ''}
     ${id === 'tsmc' ? `<button class="btn pale" data-open="tsmc">${icon('building-2', 17)} Why is TSMC so hard to replace?</button>` : ''}
     ${id === 'nvidia' ? `<button class="btn pale" data-open="nvsup">${icon('workflow', 17)} Who supplies NVIDIA?</button>` : ''}
     ${stages.length ? `<h3>Where it fits</h3><div class="chips">${stages.map(s => `<button class="chip" data-go="made/supply/${s.id}">${Art.thumb(s.art, 26)}${s.name}</button>`).join('')}</div>` : ''}
     <h3>Related companies</h3><div class="chips">${c.related.filter(r => COMPANIES[r]).map(coChip).join('')}</div>
     ${srcBlock(c.src + ' ' + (CO_STORY_SRC[id] || ''))}`;
  },
  comp(id) {
    const c = COMPONENTS.find(x => x.id === id); if (!c) return '';
    const inGpu = PARTS[id] || (id === 'wiring' ? PARTS.interposer : null);
    return `<span class="tag">${icon('cpu', 16)} Component</span><h2>${c.name}</h2><div class="meta">${c.sub}</div>
     <div class="art">${Art.thumb(c.art, 180)}</div><p class="lead">${c.text}</p>
     ${inGpu ? `<button class="btn pale" data-go="gpu/${PARTS[id] ? id : 'interposer'}">${icon('scan-search', 17)} See it in the GPU</button>` : ''}
     ${srcBlock(c.src)}`;
  },
  mat(key) {
    const m = matByKey(key); if (!m) return '';
    return `<span class="tag">${icon('gem', 16)} Material</span><h2>${m.name} <small style="color:var(--muted);font-weight:500">${m.sym}</small></h2><div class="meta">${m.form} · used for ${m.use.toLowerCase()}</div>
     <div class="art">${Art.thumb(m.art, 180)}</div><p class="lead">${m.text}</p>
     <h3>${m.total ? 'Largest producers, 2025 (mine production' + (m.ore ? ', ' + m.ore.toLowerCase() : '') + ')' : 'Example quartz sources'}</h3>
     <table class="cmp"><tbody>${m.producers.map(([cc, n]) => `<tr><td>${MINE_SITES[cc][0]}</td><td>${m.total ? fmtT(n) : 'High-purity quartz'}</td><td>${m.total ? pct(n, m.total) : ''}</td></tr>`).join('')}</tbody></table>
     ${m.total ? `<p style="margin-top:10px;font-size:13.5px;color:var(--muted)">World total ≈ ${fmtT(m.total)}. Shares are of all mine output, not only chips.</p>` : ''}
     <div class="chips" style="margin-top:14px"><button class="chip" data-go="made/minerals/m/${m.key}">${icon('map-pin', 16)} Show on the map</button>${m.key === 'si' ? `<button class="chip" data-go="made/minerals/trace/1">${icon('route', 16)} Trace silicon</button>` : ''}</div>
     ${srcBlock('usgs')}`;
  },
  eq(id) {
    const e = EQUIPMENT.find(x => x.id === id); if (!e) return '';
    return `<span class="tag">${icon('wrench', 16)} Equipment</span><h2>${e.name}</h2><div class="meta">${COMPANIES[e.company].name} · ${REGIONS[COMPANIES[e.company].cc].name}</div>
     <div class="art">${Art.thumb(e.art, 180)}</div><p class="lead">${e.text}</p>
     ${EQ_MORE[e.id] ? `<h3>What the tool depends on</h3><p>${EQ_MORE[e.id][0]}</p>` : ''}
     <h3>${EQ_MORE[e.id] ? 'Companies to explore' : 'Made by'}</h3><div class="chips">${(EQ_MORE[e.id] ? EQ_MORE[e.id][1].split(' ') : [e.company]).filter(k => COMPANIES[k]).map(coChip).join('')}</div>${srcBlock(e.src)}`;
  },
  term(name) {
    const t = GLOSSARY.find(g => g[0] === decodeURIComponent(name)); if (!t) return '';
    const co = Object.values(COMPANIES).filter(c => (c.desc + c.why).includes(t[0])).slice(0, 4);
    const L = TERM_LINK[t[0]], link = L ? `<p><button class="btn pale" ${L[0].startsWith('open:') ? `data-open="${L[0].slice(5)}"` : `data-go="${L[0]}"`}>${icon('arrow-right', 16)} ${L[1]}</button></p>` : '';
    return `<span class="tag">${icon('book-open', 16)} Glossary</span><h2>${t[0]}</h2><p class="lead">${t[1]}</p>${link}${co.length ? `<h3>Mentioned with</h3><div class="chips">${co.map(c => coChip(c.id)).join('')}</div>` : ''}`;
  },
  hist(y) {
    const h = HISTORY.find(x => String(x.year) === y); if (!h) return '';
    return `<span class="tag">${icon('history', 16)} ${h.year}</span><h2>${h.title}</h2><p class="lead">${h.text}</p><button class="link" data-open="history">${icon('clock', 16)} See the full timeline</button>${srcBlock(h.src)}`;
  },
  history() {
    return `<span class="tag">${icon('history', 16)} Industry history</span><h2>How we got here</h2><p>Nine moments that explain why an AI GPU is made the way it is.</p>
     <ul class="tl">${HISTORY.map(h => `<li><span class="when">${h.year}</span><b>${h.title}</b><p>${h.text}</p></li>`).join('')}</ul>${srcBlock(HISTORY.map(h => h.src).join(' '))}`;
  },
  life() {
    return `<span class="tag">${icon('clock', 16)} Chip lifecycle</span><h2>From idea to recycling</h2><p>One accelerator’s life, from years before production to the end of its service.</p>
     <ul class="tl">${LIFECYCLE.map(([w, t, x]) => `<li><span class="when">${w}</span><b>${t}</b><p>${x}</p></li>`).join('')}</ul>`;
  },
  nvsup() {
    return `<span class="tag">${icon('workflow', 16)} Documented example</span><h2>Who supplies NVIDIA?</h2>
     <p class="lead">NVIDIA designs chips and software but builds no silicon itself. Its filings and announcements name the partners below; the exact mix changes from product to product.</p>
     <h3>Silicon</h3><p>TSMC fabricates its data-center GPUs. The H100 is one large die on TSMC 4N; Blackwell B200 joins two dies made on 4NP.</p><div class="chips">${coChip('tsmc')}${coChip('samsung')}</div>
     <h3>Memory</h3><p>HBM comes from SK hynix, Micron and Samsung. Micron announced HBM3E for the H200 in 2024.</p><div class="chips">${coChip('hynix')}${coChip('micron')}${coChip('samsung')}</div>
     <h3>Packaging and test</h3><p>Dies and memory are joined with TSMC’s CoWoS; Amkor and SPIL were named for packaging and test in Arizona in 2025.</p><div class="chips">${coChip('tsmc')}${coChip('amkor')}${coChip('ase')}</div>
     <h3>Systems</h3><p>Foxconn (Houston) and Wistron (Dallas) were announced as US system builders; Dell and Supermicro sell servers; clouds rent them out.</p><div class="chips">${coChip('foxconn')}${coChip('wistron')}${coChip('dell')}${coChip('super')}${coChip('aws')}</div>
     ${srcBlock('nv10k b200 micron cowos nvus')}`;
  },
  tsmc() {
    return `<span class="tag">${icon('building-2', 16)} Explainer</span><h2>Why is TSMC so hard to replace?</h2>
     <p class="lead">Others can build fabs, so the hard part is the combination of things TSMC already has.</p>
     <h3>1 · Process lead</h3><p>Its leading nodes yield well at very large volumes. New entrants usually ramp more slowly and spend years improving yield.</p>
     <h3>2 · Packaging capacity</h3><p>An AI GPU needs CoWoS as well as wafers. Packaging capacity has been as tight as wafer capacity.</p>
     <h3>3 · Design ecosystem</h3><p>EDA tools, IP blocks and design rules are tuned for TSMC processes. Moving a design to another foundry means redoing much of the physical design.</p>
     <h3>4 · Time</h3><p>A new fab takes years to build and fill with tools, many of them from single suppliers like ASML.</p>
     <h3>What scale buys</h3><p>TSMC reports that in 2025 it made 12,682 different products with 305 process technologies for 534 customers. Every one of those designs teaches it something about yield, and the lessons carry over to the next customer.</p>
     ${why(['How does a foundry work?', 'A designer sends a finished layout. The foundry turns it into masks, runs wafers through its process, tests the dies and ships them, often on to packaging. The designer never owns a fab, and the foundry never sells a chip of its own design.'])}
     <div class="chips">${coChip('tsmc')}${coChip('samsung')}${coChip('intel')}</div>${srcBlock('tsmc cowos')}`;
  },
  mapguide() {
    return `<span class="tag">${icon('map', 16)} Guide</span><h2>How to read the journey map</h2>
     <p class="lead">The map follows one plausible route for one GPU. Real products split, merge and change suppliers, so treat it as an example, not a shipping record.</p>
     <h3>Not everything travels</h3>
     <ul class="plain"><li><b>A design travels as a file.</b> The layout leaves the designer as data and becomes masks at the foundry.</li>
     <li><b>A scanner stays in the fab.</b> Tools ship once and then work for years; the wafers move past them.</li>
     <li><b>A wafer becomes many chips.</b> After testing and cutting, one disc turns into dozens of separate dies.</li></ul>
     <h3>What can change?</h3>
     <ul class="plain"><li>Memory stacks can come from SK hynix, Samsung or Micron, and Micron assembles some of its HBM in Taiwan.</li>
     <li>Package substrates come from several makers, not only the one shown.</li>
     <li>The final server can be built in Asia or the United States, for example by Foxconn in Houston or Wistron near Dallas.</li></ul>
     <h3>Lines and pins</h3><p>Dashed lines are illustrative routes, not real shipping lanes. Pins mark a headquarters or one selected plant. East Asia is drawn larger so its many stops stay readable.</p>
     <div class="chips"><button class="chip" data-open="about">${icon('info', 16)} About the data</button><button class="chip" data-go="made/supply">${icon('workflow', 16)} Supply chain</button></div>
     ${srcBlock('micron nvus abf')}`;
  },
  tpu() {
    return `<span class="tag">${icon('arrow-left-right', 16)} Compare</span><h2>GPU vs. TPU</h2>
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 16px"><div class="art">${Art.thumb('gpu', 140)}<b style="padding-bottom:10px">GPU</b></div><div class="art">${Art.thumb('tpu', 140)}<b style="padding-bottom:10px">TPU</b></div></div>
     <table class="cmp"><thead><tr><th></th><th>GPU</th><th>TPU</th></tr></thead><tbody>${TPU_COMPARE.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>${srcBlock('hopper tpu tpupaper')}`;
  },
  matcmp() {
    return `<span class="tag">${icon('gem', 16)} Compare materials</span><h2>Ten raw materials</h2><p>Where each comes from and what it does inside an AI server.</p>
     <table class="cmp"><thead><tr><th>Material</th><th>Job</th><th>Top producers (2025)</th></tr></thead><tbody>${MATERIALS.map(m => `<tr><td><button class="link" data-open="mat:${m.key}">${m.name}</button></td><td>${m.use}</td><td>${m.producers.map(([cc, n]) => MINE_SITES[cc][0] + (m.total ? ' ' + pct(n, m.total) : '')).join(' · ')}</td></tr>`).join('')}</tbody></table>${srcBlock('usgs')}`;
  },
  quiz() { return Quiz.html(); },
  prompt() { return Lab.html(); },
  find() {
    return `<span class="tag">${icon('search', 16)} Search</span><h2>Find a company or term</h2>
     <label class="search">${icon('search', 18)}<input type="search" id="find-in" placeholder="Company, country, role or term…" aria-label="Search companies and glossary terms" autocomplete="off"></label>
     <p class="find-n" aria-live="polite"></p><div class="find-list"></div>`;
  },
  about() {
    const all = Object.entries(SOURCES);
    return `<span class="tag">${icon('info', 16)} About</span><h2>${SITE}</h2>
     <p class="lead">An interactive look at what is inside an AI GPU and the long, global chain that builds it, from quartz mines to cloud racks.</p>
     <p>The route on the map is one illustrative path. Real chips may pass through other sites. Company pins mark headquarters or selected factories. Mineral figures are USGS estimates of 2025 mine output across all industries.</p>
     <p>The illustrations are simplified drawings, not to scale. Company badges are plain monograms, not logos.</p>
     <h3>Sources & notes (${all.length})</h3><ol class="srclist" translate="no" dir="ltr">${all.map(([, [t, u]]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ol>
     <p style="font-size:13px;color:var(--muted)">Map data: Natural Earth (public domain). Icons: Lucide (ISC). Font: Inter (OFL).</p>`;
  },
  token() { return Token.html(); },
  mount(key, d) { if (key === 'quiz') Quiz.mount(d); if (key === 'prompt') Lab.mount(d); if (key === 'find') Finder.mount(d); if (key === 'token') Token.mount(d); }
};

// ---------- quiz ----------
const Quiz = {
  i: 0, score: 0, picked: null,
  html() {
    if (this.i >= QUIZ.length) return `<span class="tag">${icon('graduation-cap', 16)} Quiz</span><h2>${this.score} / ${QUIZ.length}</h2><p class="lead">${this.score === QUIZ.length ? 'Perfect: you could trace a chip from quartz to the cloud.' : 'Good effort. Each answer links back to a room where you can see it.'}</p><button class="btn" data-quiz="restart">${icon('rotate-ccw', 17)} Try again</button>`;
    const [q, opts, ans, exp] = QUIZ[this.i], done = this.picked !== null;
    return `<span class="tag">${icon('graduation-cap', 16)} Quiz · ${this.i + 1} of ${QUIZ.length}</span><div class="prog">${QUIZ.map((_, k) => `<i class="${k < this.i + (done ? 1 : 0) ? 'done' : ''}"></i>`).join('')}</div>
     <h2 style="font-size:23px">${q}</h2>${opts.map((o, k) => `<button class="quiz-opt ${done ? (k === ans ? 'right' : k === this.picked ? 'wrong' : '') : ''}" data-quiz="${k}" ${done ? 'disabled' : ''}>${o}</button>`).join('')}
     ${done ? `<p style="margin-top:12px">${this.picked === ans ? '<b>Correct.</b> ' : '<b>Not quite.</b> '}${exp}</p><button class="btn" data-quiz="next">${this.i + 1 < QUIZ.length ? 'Next question' : 'See score'} ${icon('arrow-right', 17)}</button>` : ''}`;
  },
  mount(d) {
    d.onclick = e => {
      const b = e.target.closest('[data-quiz]'); if (!b) return;
      const v = b.dataset.quiz;
      if (v === 'restart') { this.i = 0; this.score = 0; this.picked = null; }
      else if (v === 'next') { this.i++; this.picked = null; }
      else { this.picked = +v; if (this.picked === QUIZ[this.i][2]) this.score++; }
      $('.dwr', d).innerHTML = this.html();
    };
  }
};

// ---------- prompt lab: what happens when a model answers ----------
const Lab = {
  html() {
    return `<span class="tag">${icon('zap', 16)} Run a prompt</span><h2>What the GPU does with your words</h2>
     <p>Type a prompt and watch the main steps. The timing is a rough estimate: generating each token means reading every weight from HBM once.</p>
     <div class="prompt-box"><input id="lab-in" value="${I18N.lang === 'ar' ? 'لماذا السماء زرقاء؟' : 'Why is the sky blue?'}" aria-label="Prompt"><button class="btn" id="lab-go">${icon('play', 16)} Run</button></div>
     <div class="calc"><label>Model size<select id="lab-model"><option value="8">8B parameters</option><option value="70" selected>70B parameters</option><option value="405">405B parameters</option></select></label>
      <label>Precision<select id="lab-prec"><option value="2" selected>16-bit (2 bytes)</option><option value="1">8-bit (1 byte)</option></select></label></div>
     <ol class="lab-steps"><li><span class="k">1</span><div><b>Tokenize</b><div class="tokens" id="lab-tok" translate="no"></div></div></li>
      <li><span class="k">2</span><div><b>Load weights from HBM</b><p id="lab-hbm" style="margin:4px 0 0"></p></div></li>
      <li><span class="k">3</span><div><b>Multiply in the SMs</b><p style="margin:4px 0 0">Tensor cores multiply your token’s vectors by each layer’s weight matrices, spread across all SMs.</p></div></li>
      <li><span class="k">4</span><div><b>Pick the next token, repeat</b><p id="lab-out" style="margin:4px 0 0"></p></div></li></ol>
     <p style="font-size:13px;color:var(--muted)">Assumes one H100 SXM with 3.35 TB/s HBM bandwidth and ideal batching of one request. Models above 80 GB need several GPUs in real life.</p><p><button class="btn pale" data-open="token">${icon('sparkles', 16)} How the next token is picked</button> <button class="btn pale" data-go="zoom/follow">${icon('zoom-in', 16)} Follow one word into the chip</button></p>${srcBlock('h100 hbm')}`;
  },
  mount(d) {
    const run = () => {
      const text = $('#lab-in', d).value.trim() || 'Hello';
      const toks = text.match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) || [];
      try { sessionStorage.setItem('q2c-word', toks.filter(w => /\p{L}/u.test(w)).sort((a, b) => b.length - a.length)[0] || text); } catch (e) {}
      const gb = +$('#lab-model', d).value * +$('#lab-prec', d).value, ms = gb / 3350 * 1000;
      const steps = $$('.lab-steps li', d); steps.forEach(s => s.classList.remove('on'));
      $('#lab-tok', d).innerHTML = ''; $('#lab-hbm', d).textContent = ''; $('#lab-out', d).textContent = '';
      let t = 0;
      const at = (ms2, f) => setTimeout(() => { if ($('#lab-tok', d)) f(); }, t += ms2); // skip if the drawer moved on
      at(50, () => steps[0].classList.add('on'));
      toks.forEach(w => at(120, () => $('#lab-tok', d).insertAdjacentHTML('beforeend', `<span>${w.replace(/</g, '&lt;')}</span>`)));
      at(300, () => { steps[1].classList.add('on'); $('#lab-hbm', d).innerHTML = `${gb} GB of weights ÷ 3.35 TB/s ≈ <b>${ms.toFixed(1)} ms</b> per token, just to read memory.`; });
      at(700, () => steps[2].classList.add('on'));
      at(700, () => { steps[3].classList.add('on'); $('#lab-out', d).innerHTML = `At best about <b>${Math.round(1000 / ms)} tokens per second</b>. That is why memory bandwidth, not only compute, sets the speed of a chatbot.`; });
    };
    $('#lab-go', d).onclick = run;
    $('#lab-in', d).onkeydown = e => { if (e.key === 'Enter') run(); };
  }
};

// ---------- global clicks ----------
document.addEventListener('click', e => {
  if (e.target.closest('nav.rooms a, .brand')) detour = null;
  const t = e.target.closest('[data-open],[data-go],[data-close],[data-back],[data-detour]');
  if (!t) {
    const d = drawer();
    if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDrawer(); }
    return;
  }
  if (t.dataset.close !== undefined) return closeDrawer();
  if (t.dataset.back !== undefined) { drawerStack.pop(); return openDrawer(drawerStack.at(-1), false); }
  if (t.dataset.open) { if (t.dataset.open === 'quiz') Object.assign(Quiz, { i: 0, score: 0, picked: null }); return openDrawer(t.dataset.open); }
  if (t.dataset.detour !== undefined) return returnFromDetour();
  if (t.dataset.go) {
    const from = location.hash || '#gpu';
    if (roomOf(from) !== roomOf(t.dataset.go)) detour = { hash: from, room: roomOf(from), title: (drawer().open && $('#drawer h2')?.textContent) || document.title.split(' · ')[0], y: window.scrollY, stack: drawer().open ? drawerStack.slice() : [] };
    if (drawer().open) closeDrawer();
    go(t.dataset.go);
  }
});
window.addEventListener('hashchange', render);
// ?open=<key> opens a details page on load (deep link), e.g. app.html?open=co:asml#library
window.addEventListener('DOMContentLoaded', () => { header(); render(); const k = new URLSearchParams(location.search).get('open'); if (k) openDrawer(k); });

// ---------- company + glossary search (header search, or press "/") ----------
const ALIAS = { tsmc: 'Taiwan Semiconductor Manufacturing Company', amd: 'Advanced Micro Devices', asml: 'ASM Lithography', aws: 'Amazon Web Services', ti: 'TI' };
const Finder = {
  mount(d) {
    const input = $('#find-in', d), list = $('.find-list', d), n = $('.find-n', d);
    const all = Object.values(COMPANIES).sort((a, b) => a.name.localeCompare(b.name));
    const paint = () => {
      const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = all.filter(c => terms.every(t => `${c.name} ${ALIAS[c.id] || ''} ${c.role} ${REGIONS[c.cc].name} ${tr(c.role)} ${tr(REGIONS[c.cc].name)}`.toLowerCase().includes(t)));
      const gl = terms.length ? GLOSSARY.filter(([w, d]) => terms.every(t => `${w} ${d} ${tr(w)} ${tr(d)}`.toLowerCase().includes(t))) : [];
      n.textContent = terms.length ? `${hits.length} ${hits.length === 1 ? 'company' : 'companies'} · ${gl.length} glossary ${gl.length === 1 ? 'term' : 'terms'}` : `${all.length} companies · type to search the glossary too`;
      const co = hits.map(c => `<button class="item" data-open="co:${c.id}">${mark(c.id)}<span><b>${c.name}</b><small>${c.role} · ${REGIONS[c.cc].name}</small></span></button>`).join('');
      const tm = gl.map(([w, d]) => `<button class="item" data-open="term:${encodeURIComponent(w)}"><span class="gl-ic">${icon('book-open', 18)}</span><span><b>${w}</b><small>${d}</small></span></button>`).join('');
      list.innerHTML = (co ? `<h3 class="find-h">Companies · ${hits.length}</h3>${co}` : '') + (tm ? `<h3 class="find-h">Glossary · ${gl.length}</h3>${tm}` : '') || '<p class="empty">Nothing matches. Try a country, such as “Japan”, a role, such as “memory”, or a term, such as “wafer”.</p>';
    };
    input.oninput = paint; paint(); input.focus();
  }
};
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || drawer().open) return;
  e.preventDefault(); openDrawer('find');
});

// ---------- toy output layer: how a GPU helps pick the next token ----------
// Made-up numbers, small enough to follow by hand. Real models use thousands of dimensions.
const Token = {
  prompts: [['Snow is', [3, 2]], ['Coal is', [-2, 0]]],
  words: [['white', [2, 0]], ['black', [-1, 0]], ['cold', [0, 2]]],
  pick: 0,
  html() {
    const [name, v] = this.prompts[this.pick];
    const rows = this.words.map(([w, k]) => [w, k, v[0] * k[0] + v[1] * k[1]]);
    const ex = rows.map(r => Math.exp(r[2])), sum = ex.reduce((a, b) => a + b, 0), best = rows.reduce((a, r, i) => r[2] > rows[a][2] ? i : a, 0);
    const n = x => x < 0 ? `(${x})` : x;
    return `<span class="tag">${icon('sparkles', 16)} Run a prompt</span><h2>How does a GPU help pick the next token?</h2>
     <p>This is a toy model. Two made-up numbers stand for everything it has understood from the prompt, and each candidate word has two numbers of its own. The real thing works the same way with thousands of numbers and tens of thousands of words.</p>
     <h3>1. Choose a prompt</h3><div class="seg" role="group" aria-label="Prompt">${this.prompts.map(([p], i) => `<button data-tok="${i}" aria-pressed="${i === this.pick}">${p} …</button>`).join('')}</div>
     <p style="margin-top:10px">Its summary vector is <b class="vec">[${v.join(', ')}]</b>.</p>
     <h3>2. Multiply and add</h3><p>The GPU multiplies the summary by every word’s numbers and adds the results. That is one row of a matrix multiplication, the job tensor cores do millions of times a second.</p>
     <table class="cmp tok"><thead><tr><th>Word</th><th>Its numbers</th><th>Score</th><th>Chance</th></tr></thead><tbody>${rows.map(([w, k, s], i) => `<tr class="${i === best ? 'best' : ''}"><td>${w}</td><td>[${k.join(', ')}]</td><td>${n(v[0])}×${n(k[0])} + ${n(v[1])}×${n(k[1])} = <b>${s}</b></td><td><span class="bar"><i style="width:${(ex[i] / sum * 100).toFixed(0)}%"></i></span> ${(ex[i] / sum * 100).toFixed(0)}%</td></tr>`).join('')}</tbody></table>
     <h3>3. Pick a word</h3><p>Scores are turned into chances that add up to 100%. Picking the most likely word gives <b>“${name} ${rows[best][0]}”</b>. Then the new word joins the prompt and the whole thing runs again for the next one.</p>
     <div class="chips"><button class="chip" data-go="gpu/compute/sm">${icon('scan-search', 16)} Inside one SM</button><button class="chip" data-open="prompt">${icon('zap', 16)} Why memory sets the speed</button></div>`;
  },
  mount(d) { d.onclick = e => { const b = e.target.closest('[data-tok]'); if (!b) return; this.pick = +b.dataset.tok; $('.dwr', d).innerHTML = this.html(); }; }
};
