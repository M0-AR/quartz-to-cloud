// Room 2 · How it's made: Journey, Countries, Mineral origins, Supply chain.
const Made = (() => {
  const K = 1000 / 360, M = World.map, I = World.inset;
  const proj = (lon, lat) => [500 + ((((lon - M.lon0 + 540) % 360) + 360) % 360 - 180) * K, (M.top - lat) * K];
  const projI = (lon, lat) => [I.cx + (lon - I.lon) * K * I.zoom, I.cy + (I.lat - lat) * K * I.zoom];
  const inInset = (lon, lat) => { const [x, y] = projI(lon, lat); return Math.hypot(x - I.cx, y - I.cy) < I.r - 6; };
  const at = (lon, lat, inset) => inset && inInset(lon, lat) ? projI(lon, lat) : proj(lon, lat);
  const RNAME = { US: 'United States of America', NL: 'Netherlands', DE: 'Germany', FR: 'France', JP: 'Japan', KR: 'South Korea', TW: 'Taiwan', VN: 'Vietnam' };
  const TABS = [['journey', 'Journey', 'route'], ['countries', 'Countries', 'users'], ['minerals', 'Mineral origins', 'gem'], ['supply', 'Supply chain', 'network'], ['risk', 'What if?', 'triangle-alert']];

  let timer = null, cleanup = [];
  const state = { tab: '', step: 0, t: 0, playing: false, speed: 1, role: 'all', cc: 'TW', mat: null, mc: 'CD', trace: 0 };

  // ---------- map drawing ----------
  function mapSvg({ hi = new Set(), on = new Set(), inset = false, extra = '' }) {
    const cls = n => 'land' + (on.has(n) ? ' on' : hi.has(n) ? ' hi' : '');
    let s = `<svg class="wmap" viewBox="0 0 ${M.w} ${M.h}" aria-hidden="true">`;
    s += World.countries.map(([n, d]) => `<path class="${cls(n)}" d="${d}"/>`).join('');
    if (inset) s += `<clipPath id="ci"><circle cx="${I.cx}" cy="${I.cy}" r="${I.r}"/></clipPath><circle class="inset-bg" cx="${I.cx}" cy="${I.cy}" r="${I.r}"/><g clip-path="url(#ci)">${World.asia.map(([n, d]) => `<path class="${cls(n)}" d="${d}"/>`).join('')}</g><circle cx="${I.cx}" cy="${I.cy}" r="${I.r}" fill="none" stroke="#c4d0e6" stroke-width="1.5"/>`;
    return s + extra + '</svg>';
  }
  // Positions the map layer: full width, vertically centred, cards placed in map units.
  function mapLayer(box, again) {
    const inner = $('.mapinner', box); if (!inner) return;
    const W = box.clientWidth, H = box.clientHeight, s = Math.min(W / M.w, H / M.h);
    inner.style.width = M.w * s + 'px'; inner.style.height = M.h * s + 'px';
    inner.style.left = (W - M.w * s) / 2 + 'px'; inner.style.top = (H - M.h * s) / 2 + 'px';
    // keep cards inside the box, below the intro line and above the hint
    const b = box.getBoundingClientRect(), intro = $('.map-intro, .map-top', box), top = intro ? intro.getBoundingClientRect().bottom + 6 : b.top + 8;
    const hint = $('.map-hint', box), low = hint && hint.offsetHeight ? hint.getBoundingClientRect().top - 4 : b.bottom - 8;
    $$('.mcard', inner).forEach(c => {
      c.style.marginTop = c.style.marginLeft = '0px';
      const r = c.getBoundingClientRect();
      c.style.marginTop = Math.max(0, top - r.top) - Math.max(0, r.bottom - low) + 'px';
      c.style.marginLeft = Math.max(0, b.left + 8 - r.left) - Math.max(0, r.right - (b.right - 8)) + 'px';
    });
    spread(inner, b, top, low, s);
    // Arabic text arrives just after drawing and changes the card widths: lay out once more
    if (!again && document.documentElement.lang === 'ar') requestAnimationFrame(() => mapLayer(box, true));
  }
  // Pushes overlapping cards apart, half of the smaller overlap each, then points their lines at the new spots.
  function spread(inner, b, top, low, s) {
    const cards = $$('.mcard:not(.off)', inner);
    const at = cards.map(c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, x0: r.left, y0: r.top }; });
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    for (let n = 0, hit = true; hit && n < 300; n++) { // cards still overlapping after 200 rounds sit in a full corner: push those sideways
      hit = false;
      at.forEach((p, i) => at.slice(i + 1).forEach(q => {
        const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x) + 3, oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) + 3;
        if (Math.min(ox, oy) <= (n > 200 ? 4 : .5)) return;
        hit = true;
        const [k, size] = ox < oy || n > 200 ? ['x', 'w'] : ['y', 'h'], d = Math.min(ox, oy) / 2 * (p[k] + p[size] / 2 <= q[k] + q[size] / 2 ? -1 : 1);
        p[k] += d; q[k] -= d;
        [p, q].forEach(r => { r.x = clamp(r.x, b.left + 8, b.right - 8 - r.w); r.y = clamp(r.y, top, low - r.h); });
      }));
    }
    const lines = $$('.wmap line', inner), o = inner.getBoundingClientRect();
    at.forEach((p, i) => {
      const dx = p.x - p.x0, dy = p.y - p.y0, st = cards[i].style;
      st.marginLeft = parseFloat(st.marginLeft) + dx + 'px'; st.marginTop = parseFloat(st.marginTop) + dy + 'px';
      if (lines.length === cards.length) { lines[i].setAttribute('x2', (p.x + p.w / 2 - o.left) / s); lines[i].setAttribute('y2', (p.y + p.h / 2 - o.top) / s); }
    });
  }
  const card = (x, y, html, attrs = '') => `<button class="mcard" style="left:${x / 10}%;top:${y / 4}%" ${attrs}>${html}</button>`;
  const curve = ([x1, y1], [x2, y2], bend = 0.25) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1; return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(mx - dy * bend).toFixed(1)} ${(my + dx * bend).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; };

  // ---------- shell ----------
  function shell(main, tab, action = '') {
    if (state.tab !== tab || !$('.subbar', main)) {
      main.innerHTML = `<div class="subbar" role="group" aria-label="World views">${TABS.map(([id, l, ic]) => `<button class="tab" data-go="made/${id}" aria-pressed="${id === tab}">${icon(ic, 17)}${l}</button>`).join('')}<span id="sub-action" style="margin-inline-start:auto"></span></div><div id="made-body"></div>`;
      state.tab = tab;
      return true;
    }
    return false;
  }
  const action = html => { const a = $('#sub-action'); if (a) a.innerHTML = html; };
  function observe(el, f) { const ro = new ResizeObserver(f); ro.observe(el); cleanup.push(() => ro.disconnect()); }

  // ================= JOURNEY =================
  const DUR = [7, 6, 6, 7, 5, 6], TOTAL = DUR.reduce((a, b) => a + b);
  const stepStart = n => DUR.slice(0, n).reduce((a, b) => a + b, 0);
  const CARD_OFF = { design: [10, 112], scanner: [-20, -62], server: [-30, 120], logic: [-60, 86], die: [-60, 86], package: [-60, 86], module: [-205, -40], memory: [-15, -112], hbm: [-15, -112], wafers: [160, -48], substrate: [175, -10] };
  const ITEM_OPEN = { design: 'co:nvidia', wafers: 'co:sumco', scanner: 'eq:expose', logic: 'co:tsmc', memory: 'co:hynix', die: 'comp:compute', hbm: 'comp:hbm', substrate: 'comp:substrate', package: 'comp:package', module: 'comp:module', server: 'comp:server' };
  const placeXY = id => { const p = PLACES[id]; return at(p.lon, p.lat, true); };

  function journey(main, fresh) {
    const n = state.step, S = JOURNEY[n];
    if (fresh || !$('.jmap')) {
      $('#made-body').innerHTML = `<div class="made"><div class="mapbox dots jmap"><p class="map-intro"><b>One possible journey</b> of an AI GPU, from design to server. <button class="link" data-open="mapguide">How to read this map ${icon('chevron-right', 14)}</button></p><div class="mapinner" style="position:absolute"></div>
        <div class="map-legend"><span>- - - Illustrative routes</span><span>${icon('zoom-in', 15)} East Asia enlarged</span></div><button class="link replay" id="replay">${icon('rotate-ccw', 15)} Replay step</button></div><aside class="panel"></aside></div>
        <div class="player"><div class="ctl" role="group" aria-label="Journey playback"><button id="prev" aria-label="Previous step">${icon('skip-back', 20)}</button><button class="play" id="play" aria-label="Play journey">${icon('play', 18)}</button><button id="next" aria-label="Next step">${icon('skip-forward', 20)}</button>
         <time id="now">0:00</time><input type="range" id="seek" min="0" max="${TOTAL * 10}" value="0" aria-label="Journey time"><time>0:${TOTAL}</time>
         <select id="speed" aria-label="Playback speed">${[0.5, 0.75, 1, 1.5, 2].map(v => `<option value="${v}" ${v === 1 ? 'selected' : ''}>${v}×</option>`).join('')}</select></div>
         <div class="flow" role="group" aria-label="Journey branches">${FLOW_COLS.map(col => `<div class="col">${col.map(id => `<button class="fnode" data-node="${id}" style="--c:${PLACES[id].color}">${Art.thumb(PLACES[id].art, 40)}<span><b>${PLACES[id].name}</b><small>${PLACES[id].where}</small></span></button>`).join('')}</div>`).join('')}<svg class="edges"></svg></div></div>`;
      const box = $('.jmap');
      observe(box, () => mapLayer(box));
      observe($('.flow'), () => flowEdges());
      $('#play').onclick = () => state.playing ? pause() : play();
      $('#prev').onclick = () => go('made/journey/' + Math.max(1, n));
      $('#next').onclick = () => go('made/journey/' + Math.min(6, state.step + 2));
      $('#seek').oninput = e => { state.t = e.target.value / 10; const s = stepAt(state.t); if (s !== state.step) go('made/journey/' + (s + 1)); else tick(0); };
      $('#speed').onchange = e => state.speed = +e.target.value;
      $('#replay').onclick = () => { state.t = stepStart(state.step); drawJourneyMap(); tick(0); };
      $$('.fnode').forEach(b => b.onclick = () => { const k = JOURNEY.findIndex(j => j.items.includes(b.dataset.node) || j.show.includes(b.dataset.node)); go('made/journey/' + (k + 1) + '/' + b.dataset.node); });
    }
    if (!state.playing) state.t = stepStart(n);
    drawJourneyMap();
    const pane = $('.jmap').nextElementSibling;
    pane.innerHTML = `<div class="step-head"><span class="tag">${icon('network', 17)} ${S.tag}</span><span class="n">${n + 1} / 6</span></div><h1>${S.title}</h1>
      <div class="step-items">${S.items.map(id => `<button data-go="made/journey/${n + 1}/${id}" aria-label="${PLACES[id].name} · ${PLACES[id].where}: what happens here">${Art.thumb(PLACES[id].art, 110)}<b>${PLACES[id].name}</b><small>${PLACES[id].where}</small></button>`).join('')}</div>
      ${S.body.map(p => `<p class="lead">${p}</p>`).join('')}
      <div class="panel-foot"><button class="link" data-go="made/supply/${({ 0: 'design', 1: 'logic', 2: 'hbmc', 3: 'package', 4: 'module', 5: 'server' })[n]}">${icon('network', 16)} Explore the supply chain</button><button class="link" data-go="trip/${['design', 'fab/coat', 'test', 'assembly', 'server', 'datacenter'][n]}">${icon('factory', 16)} Step inside</button></div>${srcBlock(S.src)}`;
    if (state.place) pane.innerHTML = placeCard(n, state.place);
    pane.style.cssText = 'display:flex;flex-direction:column;justify-content:safe center';
    $('#prev').disabled = n === 0; $('#next').disabled = n === 5;
    $$('.fnode').forEach(b => { b.classList.toggle('on', S.items.includes(b.dataset.node)); b.classList.toggle('sel', b.dataset.node === state.place); });
    flowEdges();
    tick(0);
    document.title = `${state.place ? PLACES[state.place].name + ' · ' : ''}${S.tag} · How it’s made · ${SITE}`;
  }
  // One place on the journey: what happens there, what it hands on and how we know.
  function placeCard(n, id) {
    const P = PLACES[id], [title, what, hand, who, [to, label], proof, src] = PLACE_NOTES[id];
    return `<button class="link" data-go="made/journey/${n + 1}" style="align-self:flex-start">${icon('chevron-left', 16)} Back to step ${n + 1}: ${JOURNEY[n].tag}</button>
      <div style="display:flex;align-items:center;gap:14px;margin-top:10px">${Art.thumb(P.art, 76)}<div><span class="tag">${icon('map-pin', 15)} ${P.name} · ${P.where}</span><h1 style="margin:4px 0 0">${title}</h1></div></div>
      <p class="lead" style="margin-top:14px">${what}</p>
      <div class="spot-note"><b>${icon('arrow-right', 15)} What it hands on</b><p>${hand}</p></div>
      <h3>Who is here</h3><div class="chips">${who.split(' ').filter(c => COMPANIES[c]).map(coChip).join('')}</div>
      <div class="chips" style="margin-top:16px"><button class="btn pale" data-go="${to}">${icon('arrow-right', 16)} ${label}</button></div>
      ${why(['How we know', proof])}${srcBlock(src)}`;
  }
  function drawJourneyMap() {
    const S = JOURNEY[state.step], box = $('.jmap'), inner = $('.mapinner', box);
    const show = new Set([...S.show, ...S.routes.flat()]);
    const lit = new Set([...show].map(id => PLACES[id].where === 'California' || PLACES[id].where === 'Houston' ? 'United States of America' : PLACES[id].where).map(w => w === 'Taiwan' ? 'Taiwan' : w));
    let extra = '';
    S.routes.forEach(([a, b], i) => {
      const d = curve(placeXY(a), placeXY(b), a === 'design' || b === 'server' ? 0.12 : 0.25), c = PLACES[a].color;
      extra += `<path class="route" d="${d}" stroke="${c}"><animate attributeName="stroke-dashoffset" from="36" to="0" dur="1.2s" repeatCount="indefinite"/></path><circle r="3.6" fill="${c}"><animateMotion dur="${2.4 + i * 0.2}s" repeatCount="indefinite" path="${d}"/></circle>`;
    });
    [...show].forEach(id => { const [x, y] = placeXY(id), [dx, dy] = CARD_OFF[id]; extra += `<line class="leader" x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="${PLACES[id].color}"/><circle class="dot" cx="${x}" cy="${y}" r="4.5" fill="${PLACES[id].color}"/>`; });
    inner.innerHTML = mapSvg({ hi: lit, inset: true, extra }) + [...show].map(id => {
      const p = PLACES[id], [x, y] = placeXY(id), [dx, dy] = CARD_OFF[id];
      return card(x + dx, y + dy, `${Art.thumb(p.art, 52)}<span><b>${p.where}</b><span style="color:${p.color}">${p.co} · ${p.role}</span></span>`, `data-open="${ITEM_OPEN[id]}" aria-label="${p.where} · ${p.co} · ${p.role}"`);
    }).join('');
    $$('.wmap', inner).forEach(s => { s.style.width = '100%'; s.style.height = '100%'; s.style.position = 'absolute'; s.style.transform = 'none'; s.style.top = '0'; });
    mapLayer(box);
  }
  function flowEdges() {
    const flow = $('.flow'); if (!flow) return;
    const svg = $('svg.edges', flow), R = flow.getBoundingClientRect(), S = JOURNEY[state.step];
    const r = id => $(`.fnode[data-node="${id}"]`, flow).getBoundingClientRect();
    svg.innerHTML = `<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8" fill="none" stroke="#9fb2d6" stroke-width="1.4"/></marker></defs>` +
      FLOW_EDGES.map(([a, b]) => {
        const A = r(a), B = r(b), x1 = A.right - R.left, y1 = A.top + A.height / 2 - R.top, x2 = B.left - R.left - 3, y2 = B.top + B.height / 2 - R.top, mx = (x1 + x2) / 2;
        const hot = S.items.includes(a) || (S.items.includes(b) && S.show.includes(a));
        return `<path d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}" fill="none" stroke="${hot ? PLACES[a].color : '#b8c6e0'}" stroke-width="${hot ? 2 : 1.2}" marker-end="url(#ah)"/>`;
      }).join('');
  }
  const stepAt = t => { let s = 0; while (s < 5 && t >= stepStart(s + 1)) s++; return s; };
  const fmt = t => `0:${String(Math.floor(t)).padStart(2, '0')}`;
  function tick(dt) {
    state.t = Math.min(TOTAL, state.t + dt);
    const seek = $('#seek'); if (!seek) return;
    seek.value = state.t * 10; $('#now').textContent = fmt(state.t);
    const s = stepAt(state.t);
    if (state.t >= TOTAL) pause();
    if (s !== state.step && state.tab === 'journey') go('made/journey/' + (s + 1));
  }
  function play() {
    if (state.t >= TOTAL - 0.05) { state.t = 0; if (state.step !== 0) { state.playing = true; go('made/journey/1'); } }
    state.playing = true; $('#play').innerHTML = icon('pause', 18); $('#play').setAttribute('aria-label', 'Pause journey');
    clearInterval(timer); timer = setInterval(() => tick(0.1 * state.speed), 100);
  }
  function pause() {
    state.playing = false; clearInterval(timer);
    const b = $('#play'); if (b) { b.innerHTML = icon('play', 18); b.setAttribute('aria-label', 'Play journey'); }
  }

  // ================= COUNTRIES =================
  const ROLES = [['all', 'All roles', 'globe', null], ['design', 'Design', 'microchip', 'nvidia amd intel synopsys cadence google'], ['mat', 'Material suppliers', 'gem', 'wacker sumco shin air aji ibiden'],
    ['eq', 'Equipment', 'wrench', 'asml zeiss trumpf schott lam applied kla tel screen ebara disco hoya advantest'], ['logic', 'Logic fabs', 'cpu', 'tsmc samsung intel'], ['mem', 'Memory', 'memory-stick', 'hynix micron samsung'],
    ['pack', 'Packaging', 'package', 'tsmc ase amkor advantest ibiden'], ['sys', 'Systems', 'server', 'dell super foxconn wistron aws ti nvidia']];
  const CC_OFF = { US: [60, -78], NL: [30, -70], DE: [110, -30], FR: [-10, 80], JP: [95, 6], KR: [30, -70], TW: [60, 60], VN: [-70, 60] };
  const CC_ART = { US: 'design', NL: 'scanner', DE: 'quartz', FR: 'clean', JP: 'wafer', KR: 'hbm', TW: 'package', VN: 'tester' };
  const inRole = id => state.role === 'all' || ROLES.find(r => r[0] === state.role)[3].split(' ').includes(id);
  const coIn = cc => Object.values(COMPANIES).filter(c => c.pin === cc && inRole(c.id));
  let tour = null;
  function countries(main, fresh) {
    if (fresh || !$('.cmap')) {
      $('#made-body').innerHTML = `<div class="made"><div class="mapbox dots cmap" role="region" aria-label="World map of the chip industry"><div class="map-top">${icon('globe', 16)} <span id="ctotal"></span></div><div class="mapinner" style="position:absolute"></div><div class="map-hint">${icon('sparkles', 15)} Select a country to explore its companies</div></div><aside class="panel"></aside></div>
       <div class="rolebar" role="group" aria-label="Filter countries by company role">${ROLES.map(([id, l, ic]) => `<button data-role="${id}" aria-pressed="${state.role === id}">${icon(ic, 17)}${l}</button>`).join('')}</div>
       <div class="note-bar">${icon('info', 15)} Pins mark headquarters or selected factories. Most companies operate in several countries. <button class="link" data-open="about">Sources & notes</button></div>`;
      const box = $('.cmap'); observe(box, () => mapLayer(box));
      $$('.rolebar button').forEach(b => b.onclick = () => { state.role = b.dataset.role; $$('.rolebar button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawCountries(); });
    }
    action(`<button class="btn" id="tour">${icon(tour ? 'pause' : 'play', 16)} ${tour ? 'Stop' : 'Play route'}</button>`);
    $('#tour').onclick = () => { if (tour) { clearInterval(tour); tour = null; countries(main); return; } const next = () => { const order = ['US', 'DE', 'NL', 'JP', 'TW', 'KR', 'VN', 'FR'].filter(c => coIn(c).length); go('made/countries/' + order[(order.indexOf(state.cc) + 1) % order.length]); }; tour = setInterval(next, 2600); next(); };
    drawCountries();
    document.title = `${REGIONS[state.cc].name} · Countries · ${SITE}`;
  }
  function drawCountries() {
    const box = $('.cmap'), ccs = Object.keys(REGIONS);
    const hi = new Set(ccs.filter(c => coIn(c).length).map(c => RNAME[c])), on = new Set([RNAME[state.cc]]);
    let extra = '';
    ccs.forEach(cc => { const r = REGIONS[cc], [x, y] = proj(r.lon, r.lat), [dx, dy] = CC_OFF[cc], sel = cc === state.cc; extra += `<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="${sel ? '#2558e6' : '#5470a8'}" stroke-width="${sel ? 1.8 : 0.9}"/><circle class="dot" cx="${x}" cy="${y}" r="${sel ? 4.5 : 3.6}" fill="${sel ? '#2558e6' : '#4a6296'}"/>`; });
    $('.mapinner', box).innerHTML = mapSvg({ hi, on, extra }) + ccs.map(cc => {
      const r = REGIONS[cc], [x, y] = proj(r.lon, r.lat), [dx, dy] = CC_OFF[cc], n = coIn(cc).length;
      return card(x + dx, y + dy, `<b>${r.name}</b><span class="count">${n}</span>`, `data-go="made/countries/${cc}" aria-pressed="${cc === state.cc}" aria-label="${r.name} · ${n} ${n === 1 ? 'company' : 'companies'}"`).replace('class="mcard"', `class="mcard small${cc === state.cc ? ' on' : ''}${n ? '' : ' dim'}"`);
    }).join('');
    $$('.mapinner .wmap', box).forEach(s => s.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;transform:none');
    mapLayer(box);
    const total = ccs.reduce((a, c) => a + coIn(c).length, 0);
    $('#ctotal').textContent = `${total} companies in ${ccs.filter(c => coIn(c).length).length} countries`;
    const r = REGIONS[state.cc], list = coIn(state.cc);
    $('.cmap').nextElementSibling.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><span class="tag caps">${icon('map-pin', 15)} ${r.name}</span><h2>${r.focus}</h2></div>${Art.thumb(CC_ART[state.cc], 96)}</div>
      <p>${r.text}</p><h3>Companies to explore</h3><div class="chips">${list.length ? list.map(c => coChip(c.id)).join('') : '<span style="color:var(--muted)">No companies here for this role.</span>'}</div>${srcBlock(r.src)}`;
  }

  // ================= MINERALS =================
  const MC_OFF = { CD: [-40, 85], ID: [10, 85], RU: [5, -55], CN: [85, -25], RW: [45, 10], NG: [10, -60], GN: [20, -62], CL: [10, 70], PE: [-80, 10], MX: [10, -70], KZ: [-40, -60], MN: [30, -70], VN: [80, 30], AU: [30, 75], NO: [-10, -70] };
  const minesIn = cc => MATERIALS.filter(m => m.producers.some(p => p[0] === cc));
  function minerals(main, fresh, sub) {
    if (fresh || !$('.mmap')) {
      $('#made-body').innerHTML = `<div class="made"><div class="mapbox dots mmap" role="region" aria-label="World map of mineral origins"><div class="map-top">${icon('globe', 16)} <span>10 materials · 15 countries</span></div><div class="mapinner" style="position:absolute"></div><div class="map-hint">${icon('sparkles', 15)} Select a country to see its minerals</div></div><aside class="panel"></aside></div>
       <div class="minbar" role="group" aria-label="Select a raw material"><button data-mat="" aria-pressed="true">${icon('layout-grid', 26)}Show all</button>${MATERIALS.map(m => `<button data-mat="${m.key}">${Art.thumb(m.art, 34)}${m.name}</button>`).join('')}</div>
       <div class="note-bar">${icon('info', 15)} Selected origins only. For silicon we show example quartz mines; for aluminum, bauxite. <button class="link" data-open="about">Sources & notes</button></div>`;
      const box = $('.mmap'); observe(box, () => mapLayer(box));
      $$('.minbar button').forEach(b => b.onclick = () => go(b.dataset.mat ? 'made/minerals/m/' + b.dataset.mat : 'made/minerals'));
    }
    state.mat = null; state.trace = 0;
    if (sub[0] === 'm' && matByKey(sub[1])) state.mat = sub[1];
    if (sub[0] === 'c' && MINE_SITES[sub[1]]) state.mc = sub[1];
    if (sub[0] === 'trace') state.trace = Math.min(5, Math.max(1, +sub[1] || 1));
    $$('.minbar button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.mat || null) === state.mat));
    action(`<button class="btn" data-go="made/minerals/trace/1">${icon('play', 16)} Trace silicon</button>`);
    drawMinerals();
  }
  function drawMinerals() {
    const box = $('.mmap'), m = state.mat && matByKey(state.mat), pane = box.nextElementSibling;
    let ccs = Object.keys(MINE_SITES);
    if (m) ccs = m.producers.map(p => p[0]);
    if (state.trace) ccs = [];
    const hi = new Set(ccs.map(c => MINE_SITES[c][1])), on = new Set(!m && !state.trace ? [MINE_SITES[state.mc][1]] : []);
    let extra = '', cards = '';
    if (state.trace) {
      const pts = SILICON_TRACE.map(s => proj(s.lon, s.lat));
      SILICON_TRACE.forEach((s, i) => { if (i && i < state.trace) extra += `<path class="route" d="${curve(pts[i - 1], pts[i], 0.2)}" stroke="#0f8a6a"><animate attributeName="stroke-dashoffset" from="36" to="0" dur="1.2s" repeatCount="indefinite"/></path>`; });
      SILICON_TRACE.forEach((s, i) => { if (i < state.trace) extra += `<circle class="dot" cx="${pts[i][0]}" cy="${pts[i][1]}" r="${i === state.trace - 1 ? 6 : 4}" fill="${i === state.trace - 1 ? '#2558e6' : '#0f8a6a'}"/>`; });
      const cur = SILICON_TRACE[state.trace - 1], [x, y] = pts[state.trace - 1];
      cards = card(x + (x > 600 ? -90 : 90), y - 60, `${Art.thumb(cur.art, 52)}<span><b>${cur.name}</b><span style="color:var(--green)">${cur.place}</span></span>`);
      SILICON_TRACE.slice(0, state.trace).forEach(s => on.add(RNAME[s.cc] || 'Australia'));
    } else {
      ccs.forEach(cc => { const [, , lon, lat] = MINE_SITES[cc], [x, y] = proj(lon, lat), [dx, dy] = MC_OFF[cc], sel = !m && cc === state.mc; extra += `<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="${sel ? '#2558e6' : '#5470a8'}" stroke-width="${sel ? 1.8 : 0.8}"/><circle class="dot" cx="${x}" cy="${y}" r="${sel ? 5 : 3}" fill="${sel ? '#2558e6' : '#34497a'}"/>`; });
      cards = ccs.map(cc => {
        const [name, , lon, lat] = MINE_SITES[cc], [x, y] = proj(lon, lat), [dx, dy] = MC_OFF[cc], list = m ? [m] : minesIn(cc);
        const share = m && m.total ? `<span class="count">${pct(m.producers.find(p => p[0] === cc)[1], m.total)}</span>` : '';
        return card(x + dx, y + dy, `<b>${name}</b><span class="row">${list.map(k => Art.thumb(k.art, 24)).join('')}${share}</span>`, `data-go="made/minerals/c/${cc}" aria-label="${name} · ${minesIn(cc).map(k => k.name).join(', ')}"`).replace('class="mcard"', `class="mcard mine${!m && cc === state.mc ? ' on' : ''}"`);
      }).join('');
    }
    $('.mapinner', box).innerHTML = mapSvg({ hi, on, extra }) + cards;
    $('.map-hint', box).hidden = !!state.trace;
    $$('.mapinner .wmap', box).forEach(s => s.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;transform:none');
    mapLayer(box);
    // panel
    if (state.trace) {
      const cur = SILICON_TRACE[state.trace - 1];
      pane.innerHTML = `<span class="tag caps">${icon('route', 15)} Trace silicon · ${state.trace} / 5</span><h2>${cur.name}</h2><p class="lead">${cur.text}</p>
        <ol class="trace-steps">${SILICON_TRACE.map((s, i) => `<li><button data-go="made/minerals/trace/${i + 1}" aria-pressed="${i === state.trace - 1}">${Art.thumb(s.art, 44)}<span><b>${s.name}</b><small>${s.place}</small></span></button></li>`).join('')}</ol>
        <div class="panel-foot">${state.trace < 5 ? `<button class="btn" data-go="made/minerals/trace/${state.trace + 1}">Next step ${icon('arrow-right', 16)}</button>` : `<button class="btn" data-go="made/journey/2">${icon('factory', 16)} Enter the fab</button>`}<button class="link" data-go="made/minerals">${icon('x', 15)} Exit trace</button></div>${srcBlock('wacker wafer usgs')}`;
      document.title = `Trace silicon · ${SITE}`;
    } else if (m) {
      pane.innerHTML = `<span class="tag caps">${icon('gem', 15)} Mineral origins</span><div style="display:flex;align-items:center;gap:14px">${Art.thumb(m.art, 70)}<h2>${m.name}</h2></div><p>${m.text}</p>
        <table class="share-table"><thead><tr><th>${m.total ? 'Top producers, 2025' : 'Example quartz mines'}</th><th>${m.total ? 'World share' : ''}</th></tr></thead><tbody>${m.producers.map(([cc, n]) => `<tr><td><button class="share-row" data-go="made/minerals/c/${cc}"><span><b>${MINE_SITES[cc][0]}</b><small>${m.total ? fmtT(n) : 'High-purity quartz'}</small></span></button></td><td>${m.total ? `<span class="share">${pct(n, m.total)}</span><div class="bar"><i style="width:${n / m.total * 100}%"></i></div>` : ''}</td></tr>`).join('')}</tbody></table>
        <h3>Where it goes in the GPU</h3><div class="chips">${m.goes.map(g => { const c = COMPONENTS.find(x => x.id === g); return `<button class="chip" data-open="comp:${g}">${Art.thumb(c.art, 26)}${c.name}</button>`; }).join('')}</div>
        <div class="panel-foot"><button class="link" data-open="matcmp">${icon('list', 16)} Compare uses</button><button class="link" data-open="mat:${m.key}">${icon('book-open', 16)} More</button></div>${srcBlock('usgs')}`;
      document.title = `${m.name} · Mineral origins · ${SITE}`;
    } else {
      const cc = state.mc, list = minesIn(cc);
      pane.innerHTML = `<span class="tag caps">${icon('map-pin', 15)} Mineral origins</span>
        <div class="country-pick"><h2>${MINE_SITES[cc][0]}</h2>${icon('chevron-down', 20)}<select aria-label="Choose an origin country">${Object.entries(MINE_SITES).sort((a, b) => a[1][0].localeCompare(b[1][0])).map(([k, v]) => `<option value="${k}" ${k === cc ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div>
        <table class="share-table"><thead><tr><th>Selected materials</th><th>World share</th></tr></thead><tbody>${list.map(k => { const n = k.producers.find(p => p[0] === cc)[1]; return `<tr><td><button class="share-row" data-go="made/minerals/m/${k.key}" aria-label="Compare ${k.name.toLowerCase()} origins">${Art.thumb(k.art, 42)}<span><b>${k.name}${k.ore ? ' <small>(' + k.ore.toLowerCase() + ')</small>' : ''}</b><small>${k.use}${k.total ? ' · ' + fmtT(n) : ''}</small></span></button></td><td>${k.total ? `<span class="share">${pct(n, k.total)}</span><div class="bar"><i style="width:${n / k.total * 100}%"></i></div>` : '<small style="color:var(--muted)">Example mine</small>'}</td></tr>`; }).join('')}</tbody></table>
        <p style="margin-top:14px;font-size:14px">Shares are of 2025 mine production across all industries. Select a material to compare its origins.</p>
        ${why(['Mined here, used in chips?', 'Not directly. Ore is often shipped abroad to be refined, and refiners blend material from many countries, so a mine’s share is not the same as its share of any one chip.'])}
        ${RISK_CASES[cc] ? `<button class="btn pale" style="margin-top:12px" data-go="made/risk/${cc}/first">${icon('triangle-alert', 17)} ${RISK_CASES[cc].title}</button>` : ''}
        <div class="panel-foot"><button class="link" data-open="matcmp">${icon('list', 16)} Compare uses</button></div>${srcBlock('usgs')}`;
      $('select', pane).onchange = e => go('made/minerals/c/' + e.target.value);
      document.title = `${MINE_SITES[cc][0]} · Mineral origins · ${SITE}`;
    }
  }

  // ================= SUPPLY CHAIN =================
  const CHAIN_STAGE = { design: 'design', wafers: 'raw', tools: 'tools', logic: 'fab', memory: 'fab', film: 'raw', compute: 'fab', hbmc: 'pack', wiring: 'pack', package: 'pack', power: 'servers', module: 'servers', server: 'servers' };
  const CH_COLOR = { design: '#2f62e0', wafers: '#0f8a6a', tools: '#c26a14', logic: '#2f62e0', memory: '#7c4dd6', film: '#0f8a6a', compute: '#2f62e0', hbmc: '#7c4dd6', wiring: '#0f8a6a', package: '#2f62e0', power: '#b8c6e0', module: '#2f62e0', server: '#2f62e0' };
  function supply(main, fresh, sub) {
    const matSel = sub[0] === 'm' ? sub[1] : null, sel = matSel ? null : (CHAIN.find(c => c.id === sub[0]) ? sub[0] : 'package');
    if (fresh || !$('.chainwrap')) {
      $('#made-body').innerHTML = `<div class="chainwrap"><div class="rawcol" role="group" aria-label="Raw materials"><h2>Raw materials</h2>${CHAIN_MATS.map(k => { const m = matByKey(k); return `<button data-go="made/supply/m/${k}" data-mat="${k}">${Art.thumb(m.art, 34)}${m.key === 'al' ? 'Bauxite' : m.name}</button>`; }).join('')}</div>
        <div class="chain dots"><div class="cgrid" role="region" aria-label="Inputs that converge in a GPU">${CHAIN.map(n => `<button class="cnode" data-node="${n.id}" data-go="made/supply/${n.id}" style="position:absolute;left:${(n.col + 0.5) / 5 * 100}%;top:${(n.row + 0.5) / 3 * 100}%;transform:translate(-50%,-50%);width:18%">${Art.thumb(n.art, 100)}<b>${n.name}</b><small>${n.sub}</small></button>`).join('')}<svg class="edges"></svg></div></div>
        <aside class="panel"></aside></div>
        <div class="chain-foot"><button class="link" data-open="matcmp">${icon('gem', 16)} Compare materials</button><button class="link" data-go="uses">${icon('list', 16)} Material uses</button><span class="r"><button class="link" data-open="nvsup">${icon('workflow', 16)} NVIDIA’s suppliers</button><button class="link" data-go="library/companies">${icon('building-2', 16)} All 37 companies</button></span></div>`;
      observe($('.cgrid'), () => chainEdges());
    }
    const used = matSel ? new Set(CHAIN.filter(n => n.mats.includes(matSel)).map(n => n.id)) : null;
    const node = CHAIN.find(n => n.id === sel);
    const usesSel = node ? new Set(node.mats) : null;
    $$('.cnode').forEach(b => { b.classList.toggle('sel', b.dataset.node === sel); b.classList.toggle('dim', !!used && !used.has(b.dataset.node)); b.setAttribute('aria-pressed', b.dataset.node === sel); });
    $$('.rawcol button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.mat === matSel); b.classList.toggle('dim', !!usesSel && !usesSel.has(b.dataset.mat) && !matSel); });
    chainEdges(sel, used);
    const pane = $('.chainwrap .panel');
    if (matSel) {
      const m = matByKey(matSel);
      pane.innerHTML = `<span class="tag caps">${icon('gem', 15)} Raw material</span><div style="display:flex;align-items:center;gap:14px">${Art.thumb(m.art, 70)}<h2>${m.name}</h2></div><p>${m.text}</p>
       <h3>Used at these stages</h3><div class="chips">${[...used].map(id => { const n = CHAIN.find(c => c.id === id); return `<button class="chip" data-go="made/supply/${id}">${Art.thumb(n.art, 26)}${n.name}</button>`; }).join('')}</div>
       <h3>Top producers</h3><div class="chips">${m.producers.map(([cc, n]) => `<button class="chip" data-go="made/minerals/c/${cc}">${MINE_SITES[cc][0]}${m.total ? ' · ' + pct(n, m.total) : ''}</button>`).join('')}</div>${srcBlock('usgs')}`;
      document.title = `${m.name} · Supply chain · ${SITE}`;
    } else {
      const inputs = CHAIN.filter(c => c.next.includes(sel));
      pane.innerHTML = `<div style="display:flex;align-items:center;gap:14px">${Art.thumb(node.art, 80)}<div><span class="tag caps">${icon('network', 15)} Supply chain</span><h2 style="margin:4px 0 0">${node.name}</h2></div></div>
       <p style="margin-top:14px">${node.text}</p>
       <h3>Who’s involved</h3><div class="chips">${node.ids.split(' ').map(coChip).join('')}</div>
       ${inputs.length ? `<h3>Inputs</h3><div class="chips">${inputs.map(n => `<button class="chip" data-go="made/supply/${n.id}">${Art.thumb(n.art, 26)}${n.name}</button>`).join('')}</div>` : ''}
       ${node.mats.length ? `<h3>Material inputs</h3><div class="chips">${node.mats.map(k => `<button class="chip" data-go="made/supply/m/${k}">${Art.thumb(matByKey(k).art, 26)}${matByKey(k).name}</button>`).join('')}</div>` : ''}
       <h3>What happens next</h3>${node.next.length ? `<div class="chips">${node.next.map(id => { const n = CHAIN.find(c => c.id === id); return `<button class="chip" data-go="made/supply/${id}">${Art.thumb(n.art, 26)}${n.name}</button>`; }).join('')}</div>` : '<p>Racks join a cluster in a data center, where models are trained and served.</p>'}
       <div class="chips" style="margin-top:16px"><button class="chip" data-go="stage/${CHAIN_STAGE[sel]}">${icon('factory', 16)} Read about this stage</button>${sel === 'tools' ? `<button class="chip" data-go="fab">${icon('wrench', 16)} Explore the fab</button>` : ''}${sel === 'hbmc' ? `<button class="chip" data-go="hbm">${icon('memory-stick', 16)} Inside HBM</button>` : ''}</div>
       ${srcBlock(sel === 'package' ? 'cowos nv10k' : sel === 'tools' ? 'euv lam kla' : sel === 'memory' || sel === 'hbmc' ? 'hbm hynix micron' : sel === 'wafers' ? 'wacker wafer' : sel === 'film' ? 'abf' : sel === 'server' ? 'nvus supermicro' : 'nv10k tsmc')}`;
      document.title = `${node.name} · Supply chain · ${SITE}`;
    }
  }
  function chainEdges(sel = $('.cnode.sel')?.dataset.node, used = null) {
    const g = $('.cgrid'); if (!g) return;
    const svg = $('svg.edges', g), R = g.getBoundingClientRect();
    const box = id => { const r = $(`.cnode[data-node="${id}"]`, g).getBoundingClientRect(); return { l: r.left - R.left, r: r.right - R.left, t: r.top - R.top, b: r.bottom - R.top, cx: r.left - R.left + r.width / 2, cy: r.top - R.top + r.height / 2 - 18 }; };
    let s = '<defs>' + Object.entries(CH_COLOR).map(([k, c]) => `<marker id="m-${k}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8" fill="none" stroke="${c}" stroke-width="1.5"/></marker>`).join('') + '</defs>';
    CHAIN.forEach(a => a.next.forEach(bid => {
      const b = CHAIN.find(c => c.id === bid), A = box(a.id), B = box(bid), col = CH_COLOR[a.id];
      const dim = used && !(used.has(a.id) && used.has(bid)), hot = sel && (a.id === sel || bid === sel);
      let d;
      if (a.col === b.col) d = `M${A.cx} ${A.b - 4} L${B.cx} ${B.t + 8}`;
      else { const x1 = A.cx + 54, x2 = B.cx - 54, mx = x2 - 14; d = `M${x1} ${A.cy} L${mx - 8} ${A.cy} Q${mx} ${A.cy} ${mx} ${A.cy + Math.sign(B.cy - A.cy) * 8} L${mx} ${B.cy - Math.sign(B.cy - A.cy) * 8} Q${mx} ${B.cy} ${mx + 8} ${B.cy} L${x2} ${B.cy}`; if (Math.abs(B.cy - A.cy) < 2) d = `M${x1} ${A.cy} L${x2} ${B.cy}`; }
      s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${hot ? 2.2 : 1.5}" opacity="${dim ? 0.15 : hot || !sel ? 1 : 0.55}" marker-end="url(#m-${a.id})"/>`;
    }));
    svg.innerHTML = s;
  }

  // ================= WHAT IF? (supply shocks) =================
  const PHASES = [['normal', 'Normal supply'], ['first', 'First effects'], ['lasts', 'If it lasts']];
  const RANK = { run: 0, slow: 1, risk: 2, stop: 3 };
  const worst = list => list.reduce((a, b) => RANK[b] > RANK[a] ? b : a, 'run');
  const RK_OFF = { zeiss: [70, -62], asml: [-62, 82], sumco: [96, 46], nvidia: [56, -70], hynix: [-40, -88], tsmc: [-34, 84], foxconn: [70, 70] };
  const RC_OFF = { DE: [80, -58], NL: [-70, -64], JP: [92, 16], KR: [-30, -86], TW: [50, 76], US: [10, -82], CD: [-80, 62] };
  const RISK_ART = { zeiss: 'scanner', asml: 'scanner', sumco: 'wafer', nvidia: 'design', hynix: 'hbm', tsmc: 'fab', foxconn: 'server', DE: 'scanner', NL: 'scanner', JP: 'wafer', KR: 'hbm', TW: 'fab', CD: 'cobalt' };
  const ccName = cc => cc === 'CD' ? 'DR Congo' : REGIONS[cc].name;
  let scen = null;
  // Company statuses: paused companies stop; every other company takes the worst status of the stages it runs,
  // read from the case's stage row, so the map and the stage bar always agree.
  const NODE_STAGES = { nvidia: ['design'], asml: ['euv'], tsmc: ['logic', 'pack'], hynix: ['hbm'], foxconn: ['servers'] };
  function nodeStatus(c, phase) {
    const ids = Object.keys(RISK_NODES), st = Object.fromEntries(ids.map(i => [i, 'run']));
    if (phase === 'normal') return st;
    const row = Object.fromEntries(c[phase].split(' ').map((s, k) => [RISK_STAGES[k].id, s]));
    ids.forEach(i => { st[i] = worst((NODE_STAGES[i] || []).map(s => row[s])); });
    (c.kind === 'co' ? [c.who] : ids.filter(i => RISK_NODES[i].cc === c.cc)).forEach(i => st[i] = 'stop');
    return st;
  }
  function risk(main, fresh, sub) {
    const id = RISK_CASES[sub[0]] ? sub[0] : 'asml', c = RISK_CASES[id];
    const phase = PHASES.some(p => p[0] === sub[1]) ? sub[1] : 'lasts';
    const stage = RISK_STAGES.find(s => s.id === sub[2]) ? sub[2] : null;
    if (fresh || !$('.rmap')) {
      $('#made-body').innerHTML = `<div class="made"><div class="mapbox dots rmap" role="region" aria-label="Map of a supply shock">
          <div class="risk-top"><div class="pick"><span>Choose a</span><div class="seg" role="group" aria-label="Choose a company or a country"><button data-kind="co">Company</button><button data-kind="cc">Country</button></div></div>
           <div class="risk-legend">${['stop', 'risk', 'run'].map(k => `<span><i style="background:${RISK_STATUS[k][1]}"></i>${RISK_STATUS[k][0]}</span>`).join('')}</div></div>
          <div class="mapinner" style="position:absolute"></div>
          <div class="seg phasebar" role="group" aria-label="Supply conditions">${PHASES.map(([k, l]) => `<button data-phase="${k}">${l}</button>`).join('')}</div></div><aside class="panel"></aside></div>
        <div class="stagebar" role="group" aria-label="Effects by production stage"></div>
        <div class="note-bar">${icon('info', 15)} Pick a label on the map to pause its supply, then a stage below to see why it changes. A simplified model of one possible chain. <button class="link" data-open="about">Sources & notes</button></div>`;
      const box = $('.rmap'); observe(box, () => mapLayer(box));
      $$('.risk-top [data-kind]').forEach(b => b.onclick = () => go('made/risk/' + (b.dataset.kind === 'co' ? 'asml' : 'NL') + '/' + state.rphase));
      $$('.phasebar button').forEach(b => b.onclick = () => { stopScenario(); go(`made/risk/${state.rcase}/${b.dataset.phase}`); });
    }
    state.rcase = id; state.rphase = phase;
    if (!scen) action(`<button class="btn" id="scen">${icon('play', 16)} Play scenario</button>`);
    const sb = $('#scen'); if (sb) sb.onclick = () => scen ? stopScenario() : playScenario();
    $$('.risk-top [data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === c.kind));
    $$('.phasebar button').forEach(b => b.setAttribute('aria-pressed', b.dataset.phase === phase));
    drawRisk(c, id, phase, stage);
    document.title = `${c.title.replace('What if ', '').replace('?', '').replace(/^./, ch => ch.toUpperCase())} · What if? · ${SITE}`;
  }
  function playScenario() {
    let k = 0; scen = true;
    action(`<button class="btn" id="scen">${icon('pause', 16)} Stop</button>`); $('#scen').onclick = stopScenario;
    const step = () => { go(`made/risk/${state.rcase}/${PHASES[k][0]}`); if (++k >= PHASES.length) { clearInterval(scen); scen = null; action(`<button class="btn" id="scen">${icon('rotate-ccw', 16)} Replay scenario</button>`); $('#scen').onclick = playScenario; } };
    step(); scen = setInterval(step, 2600);
  }
  function stopScenario() { if (scen) { clearInterval(scen); scen = null; } action(`<button class="btn" id="scen">${icon('play', 16)} Play scenario</button>`); const b = $('#scen'); if (b) b.onclick = playScenario; }

  function drawRisk(c, id, phase, stage) {
    const box = $('.rmap'), st = nodeStatus(c, phase), stages = phase === 'normal' ? RISK_STAGES.map(() => 'run') : c[phase].split(' ');
    const P = i => proj(RISK_NODES[i].lon, RISK_NODES[i].lat), col = s => RISK_STATUS[s][1];
    let extra = '';
    // routes: coloured by the status of the company that ships along them
    const edges = Object.entries(RISK_NODES).flatMap(([a, n]) => n.feeds.map(b => [P(a), P(b), st[a]]));
    if (c.cc === 'CD') ['tsmc', 'hynix'].forEach(b => edges.push([proj(...RISK_COUNTRIES.CD), P(b), phase === 'normal' ? 'run' : 'stop']));
    edges.forEach(([A, B, s]) => {
      const d = curve(A, B, 0.18);
      extra += `<path class="route rk" d="${d}" stroke="${col(s)}" stroke-width="${s === 'run' ? 1.4 : 2.2}" ${s === 'stop' ? 'stroke-dasharray="2 5"' : ''}>${s === 'stop' ? '' : '<animate attributeName="stroke-dashoffset" from="36" to="0" dur="1.4s" repeatCount="indefinite"/>'}</path>${s === 'stop' ? '' : `<circle r="3.2" fill="${col(s)}"><animateMotion dur="3s" repeatCount="indefinite" path="${d}"/></circle>`}`;
    });
    let cards = '';
    if (c.kind === 'co') {
      Object.keys(RISK_NODES).forEach(i => { const [x, y] = P(i), [dx, dy] = RK_OFF[i]; extra += `<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="${col(st[i])}" stroke-width="1.1"/><circle class="dot" cx="${x}" cy="${y}" r="${i === id ? 6 : 4.2}" fill="${col(st[i])}"/>`; });
      cards = Object.keys(RISK_NODES).map(i => { const [x, y] = P(i), [dx, dy] = RK_OFF[i], s = st[i];
        return card(x + dx, y + dy, `${mark(i)}<span><b>${COMPANIES[i].name}</b><span style="color:${col(s)}">${RISK_NODES[i].role}</span></span>${s === 'stop' ? `<span class="pz">${icon('pause', 11)}</span>` : ''}`,
          `data-go="made/risk/${i}/${phase === 'normal' ? 'lasts' : phase}" aria-pressed="${i === id}" aria-label="${COMPANIES[i].name} · ${RISK_NODES[i].role} · ${RISK_STATUS[s][0]}" style="--rc:${col(s)}"`).replace('class="mcard"', `class="mcard rcard s-${s}"`); }).join('');
    } else {
      const ccs = Object.keys(RISK_COUNTRIES);
      const cst = cc => cc === 'CD' ? (cc === c.cc && phase !== 'normal' ? 'stop' : 'run') : worst(Object.keys(RISK_NODES).filter(i => RISK_NODES[i].cc === cc).map(i => st[i]));
      Object.keys(RISK_NODES).forEach(i => { const [x, y] = P(i); extra += `<circle class="dot" cx="${x}" cy="${y}" r="3.6" fill="${col(st[i])}"/>`; });
      ccs.forEach(cc => { const [x, y] = proj(...RISK_COUNTRIES[cc]), [dx, dy] = RC_OFF[cc]; extra += `<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="${col(cst(cc))}" stroke-width="1.1"/>${cc === 'CD' ? `<circle class="dot" cx="${x}" cy="${y}" r="4.4" fill="${col(cst(cc))}"/>` : ''}`; });
      cards = ccs.map(cc => { const [x, y] = proj(...RISK_COUNTRIES[cc]), [dx, dy] = RC_OFF[cc], s = cst(cc);
        return card(x + dx, y + dy, `<span><b><i class="long">${ccName(cc)}</i><i class="code">${cc}</i></b><span style="color:${col(s)}">${RISK_STATUS[s][0]}</span></span>${s === 'stop' ? `<span class="pz">${icon('pause', 11)}</span>` : ''}`,
          `data-go="made/risk/${cc}/${phase === 'normal' ? 'lasts' : phase}" aria-pressed="${cc === id}" aria-label="${ccName(cc)} · ${RISK_STATUS[s][0]}" style="--rc:${col(s)}"`).replace('class="mcard"', `class="mcard rcard small s-${s}"`); }).join('');
    }
    const lit = c.kind === 'cc' ? new Set([c.cc === 'US' ? 'United States of America' : c.cc === 'CD' ? 'Dem. Rep. Congo' : RNAME[c.cc]]) : new Set([RNAME[RISK_NODES[c.who].cc]]);
    $('.mapinner', box).innerHTML = mapSvg({ hi: lit, extra }) + cards;
    $$('.mapinner .wmap', box).forEach(s => s.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;transform:none');
    mapLayer(box);
    // stage cards
    $('.stagebar').innerHTML = RISK_STAGES.map((s, k) => `<button data-go="made/risk/${id}/${phase}/${s.id === stage ? '' : s.id}" aria-pressed="${s.id === stage}" aria-label="${s.name} · ${RISK_STATUS[stages[k]][0]}">${Art.thumb(s.art, 44)}<span><b>${s.name}</b><small style="color:${col(stages[k])}"><i style="background:${col(stages[k])}"></i>${RISK_STATUS[stages[k]][0]}</small></span></button>`).join('');
    // panel
    const where = c.kind === 'co' ? REGIONS[COMPANIES[c.who].cc].name : ccName(c.cc);
    const cos = c.kind === 'co' ? [c.who] : Object.values(COMPANIES).filter(x => x.pin === c.cc).map(x => x.id).slice(0, 6);
    const sIdx = RISK_STAGES.findIndex(s => s.id === stage), ss = stages[sIdx];
    $('.rmap').nextElementSibling.innerHTML = `<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><span class="tag caps">${icon('map-pin', 15)} ${where}</span><h2>${c.title}</h2></div>${Art.thumb(RISK_ART[id], 84)}</div>
      ${stage ? `<div class="spot-note stage-note" style="--rc:${col(ss)}"><b>${RISK_STAGES[sIdx].name} · ${RISK_STATUS[ss][0]}</b><p>${RISK_STAGE_WHY[ss]} It needs ${RISK_STAGES[sIdx].needs}.</p></div>` : ''}
      <h3>${phase === 'normal' ? 'Normal supply' : phase === 'first' ? 'First effects · weeks' : 'If it lasts · months'}</h3>
      <p>${phase === 'normal' ? 'Every stage is running. Use the buttons on the map to see what happens after a few weeks, and if the stop lasts for months.' : c[phase + 'Text']}</p>
      <h3>${icon('arrow-left-right', 17)} Could someone else step in?</h3><p>${c.alt}</p>
      <h3>${c.kind === 'co' ? 'Company' : 'Companies here'}</h3><div class="chips">${cos.length ? cos.map(coChip).join('') : `<button class="chip" data-go="made/minerals/c/CD">${icon('gem', 16)} See its minerals</button>`}</div>
      ${srcBlock(c.src, 'Evidence & details')}`;
  }

  // ---------- entry ----------
  function stop() { pause(); if (tour) { clearInterval(tour); tour = null; } stopScenario(); }
  function render(main, args, freshRoom) {
    const tab = TABS.some(t => t[0] === args[0]) ? args[0] : 'journey';
    if (!args[0]) return go('made/journey/1');
    if (tab !== 'countries' && tour) { clearInterval(tour); tour = null; }
    if (tab !== 'journey') pause();
    if (tab !== 'risk' && scen) stopScenario();
    const fresh = shell(main, tab) || freshRoom;
    if (fresh) { cleanup.forEach(f => f()); cleanup = []; }
    $$('.subbar .tab').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === 'made/' + tab));
    if (tab !== 'countries' && tab !== 'minerals' && tab !== 'risk') action('');
    if (tab === 'journey') { state.step = Math.min(5, Math.max(0, (+args[1] || 1) - 1)); state.place = PLACE_NOTES[args[2]] ? args[2] : null; journey(main, fresh); }
    if (tab === 'countries') { if (REGIONS[args[1]]) state.cc = args[1]; countries(main, fresh); }
    if (tab === 'minerals') minerals(main, fresh, args.slice(1));
    if (tab === 'supply') supply(main, fresh, args.slice(1));
    if (tab === 'risk') risk(main, fresh, args.slice(1));
  }
  return { render, stop };
})();
