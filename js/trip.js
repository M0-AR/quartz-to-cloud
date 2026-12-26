// The manufacturing trip: from design to data center, one illustrated scene per step.
const Trip = (() => {
  const SCENES = ['design', 'transfer', 'foundry', 'fab', 'test', 'assembly', 'server', 'datacenter'];
  const RAIL = [['gpu', 'The GPU', 'gpu', 'gpu'], ['anatomy', 'Anatomy', 'die', 'gpu/compute'], ...SCENES.map(id => [id, TRIP[id].rail, TRIP[id].art, 'trip/' + id])];
  const SPOT_ACT = { door: 'trip/fab/coat', gpu: 'gpu/compute', comp: 'open:comp:compute', hbm: 'open:comp:hbm', int: 'open:comp:interposer', sub: 'open:comp:substrate' };
  const ASM_LABELS = { comp: 'Compute die', hbm: 'HBM · from Korea', int: 'Interposer', sub: 'Substrate · from Japan' };
  const st = { key: '', sub: null, z: 1, px: 0, py: 0, spot: null, play: null, timers: [], test: 'idle', picked: null, failed: null, joined: false, mini: true };
  let keysBound = false;

  const cur = () => st.sub ? `fab/${st.sub}` : st.key;
  const idx = () => TRIP_ORDER.indexOf(cur());
  const later = (ms, f) => st.timers.push(setTimeout(f, ms));
  const clearTimers = () => { st.timers.forEach(clearTimeout); st.timers = []; };

  function skeleton(main) {
    main.innerHTML = `<section class="trip" aria-label="How a GPU is made">
      <div class="trip-stage glow"><div class="trip-frame"></div>
        <div class="zoom-ctl on" role="group" aria-label="Zoom"><button data-z="-" aria-label="Zoom out">${icon('minus', 17)}</button><button data-z="+" aria-label="Zoom in">${icon('plus', 17)}</button><button data-z="0" aria-label="Reset view">${icon('scan', 17)}</button></div>
        <div class="trip-legend" hidden></div>
        <div class="trip-ctl" role="group" aria-label="Journey controls"><button class="link back-chip" data-go="gpu">${icon('cpu', 16)} Back to chip</button>
          <span class="tc"><button id="t-prev" aria-label="Previous step">${icon('skip-back', 19)}</button><button class="play" id="t-play" aria-label="Play journey">${icon('play', 18)}</button><button id="t-next" aria-label="Next step">${icon('skip-forward', 19)}</button></span></div>
      </div><aside class="panel" aria-live="polite"></aside></section>
      <nav class="rail" aria-label="Journey steps"><div class="rail-n"><span>${icon('route', 18)}</span><div><b>Journey</b><small id="rail-n"></small></div></div><ol>${RAIL.map(([id, l, art, go]) => `<li><button data-go="${go}" data-rail="${id}">${Art.thumb(art, 40)}<i></i><span>${l}</span></button></li>`).join('')}</ol></nav>`;
    const room = $('.trip', main), stage = $('.trip-stage', room);
    room.addEventListener('click', onClick);
    $('#t-prev').onclick = () => { stopPlay(); step(-1); };
    $('#t-next').onclick = () => { stopPlay(); step(1); };
    $('#t-play').onclick = () => st.play ? stopPlay() : startPlay();
    new ResizeObserver(() => fit()).observe(stage);
    // drag to pan
    let drag = null;
    stage.addEventListener('pointerdown', e => { if (e.target.closest('button, .die')) return; drag = [e.clientX - st.px, e.clientY - st.py]; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
    stage.addEventListener('pointermove', e => { if (!drag) return; st.px = e.clientX - drag[0]; st.py = e.clientY - drag[1]; transform(); });
    stage.addEventListener('pointerup', () => { drag = null; stage.classList.remove('drag'); });
    if (!keysBound) {
      keysBound = true;
      document.addEventListener('keydown', e => {
        if (!$('.trip') || $('#drawer').open || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
        if (e.key === 'ArrowRight') { stopPlay(); step(1); }
        if (e.key === 'ArrowLeft') { stopPlay(); step(-1); }
      });
    }
  }

  function step(d) {
    const i = idx() + d;
    if (i < 0) return go('gpu/compute');
    if (i < TRIP_ORDER.length) go('trip/' + TRIP_ORDER[i]);
  }
  function startPlay() {
    if (idx() === TRIP_ORDER.length - 1) go('trip/design');
    st.play = setInterval(() => { if (idx() >= TRIP_ORDER.length - 1) return stopPlay(); step(1); }, 6500);
    const b = $('#t-play'); b.innerHTML = icon('pause', 18); b.setAttribute('aria-label', 'Pause journey');
    autoAct();
  }
  function stopPlay() {
    clearInterval(st.play); st.play = null;
    const b = $('#t-play'); if (b) { b.innerHTML = icon('play', 18); b.setAttribute('aria-label', 'Play journey'); }
  }
  // While playing, run each scene's own animation so the story moves by itself.
  function autoAct() {
    if (!st.play) return;
    if (st.key === 'test' && st.test === 'idle') later(600, runTest);
    if (st.key === 'assembly' && !st.joined) later(1600, () => assemble(true));
  }

  // ---------- stage ----------
  let scene = null;
  function fit() {
    const stage = $('.trip-stage'), frame = $('.trip-frame'); if (!stage || !scene) return;
    const [, , w, h] = scene.vb, a = w / h;
    const W = stage.clientWidth * 0.92, H = stage.clientHeight - 150, fw = Math.min(W, H * a);
    frame.style.width = fw + 'px'; frame.style.height = fw / a + 'px';
  }
  function transform() { const f = $('.trip-frame'); if (f) f.style.transform = `translate(calc(-50% + ${st.px}px), calc(-50% + ${st.py}px)) scale(${st.z})`; }
  function drawScene() {
    scene = Scenes.draw(st.key, st.sub);
    const [x, y, w, h] = scene.vb, pc = ([sx, sy]) => [(sx - x) / w * 100, (sy - y) / h * 100];
    const labels = { ...(TRIP_SPOTS[st.key] || {}), ...(st.key === 'assembly' ? ASM_LABELS : {}) };
    if (st.key === 'fab') TRIP.fab.subs.forEach(s => labels[s] = `<span class="num">${TRIP[s].n}</span>${TRIP[s].title.split(' ')[0]}`);
    const spots = Object.entries(scene.spots).map(([id, p]) => { const [l, t] = pc(p);
      return `<button class="spot tspot${(st.key === 'fab' && id === st.sub) || id === st.spot ? ' on' : ''}${id === 'send' || id === 'door' || id === 'gpu' ? ' cta' : ''}" data-spot="${id}" style="left:${l}%;top:${t}%">${id === 'send' ? icon('send', 15) : id === 'gpu' ? icon('scan-search', 15) : id === 'door' ? icon('factory', 15) : ''}${labels[id] || id}</button>`; }).join('');
    $('.trip-frame').innerHTML = `<svg class="scene scene-${st.key}" viewBox="${scene.vb.join(' ')}" role="img" aria-label="${(TRIP[st.sub] || TRIP[st.key]).title}">${scene.svg}</svg>${spots}`;
    $('.trip-frame').className = 'trip-frame' + (st.joined ? ' joined' : '');
    if (st.key === 'test') paintDies();
    $('.trip-legend').hidden = st.key !== 'test';
    $('.trip-legend').innerHTML = `<span><i class="lg-pass"></i>Pass</span><span><i class="lg-fail"></i>Fail</span><span><i class="lg-none"></i>Not tested</span>`;
    fit(); transform();
  }

  // ---------- wafer test ----------
  function paintDies() {
    const list = Scenes.dies(), shown = st.test === 'done' ? Infinity : st.testRow ?? -1;
    $$('.scene .die').forEach((r, k) => {
      const d = list[k], done = st.test !== 'idle' && d.row <= shown;
      r.setAttribute('class', 'die' + (done ? (d.pass ? ' pass' : ' fail') : '') + (st.picked === k ? ' picked' : ''));
    });
    if (!$('.scene .xmarks')) $('.scene').insertAdjacentHTML('beforeend', '<g class="xmarks"></g>');
    $('.scene .xmarks').innerHTML = list.map((d, k) => st.test !== 'idle' && d.row <= shown && !d.pass ? `<path d="M${d.x + 9} ${d.y + 6} l12 12 M${d.x + 21} ${d.y + 6} l-12 12" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>` : '').join('');
  }
  function runTest() {
    if (st.key !== 'test' || st.test === 'running') return;
    st.test = 'running'; st.picked = null; st.failed = null; st.testRow = -1;
    const rows = Math.max(...Scenes.dies().map(d => d.row)), probe = $('.scene .probe');
    panel();
    const tick = () => {
      if (st.key !== 'test') return;
      st.testRow++;
      if (probe) { probe.setAttribute('y', -196 + st.testRow * 24); probe.setAttribute('opacity', '.45'); }
      paintDies();
      if (st.testRow < rows) return later(110, tick);
      st.test = 'done'; if (probe) probe.setAttribute('opacity', '0');
      panel();
      if (st.play) later(900, () => { const k = Scenes.dies().findIndex((d, i) => d.pass && i > 40); pick(k); });
    };
    tick();
  }
  function pick(k) {
    const d = Scenes.dies()[k];
    if (!d) return;
    if (st.test !== 'done' || !d.pass) { st.failed = st.test === 'done' ? k : 'untested'; return panel(); }
    st.picked = k; st.failed = null; paintDies(); panel();
  }
  // After a failed pick: take the passing die closest to the one clicked.
  function useGood() {
    const list = Scenes.dies(), f = list[st.failed] || list[0];
    let best = -1, bd = Infinity;
    list.forEach((d, i) => { const dd = (d.x - f.x) ** 2 + (d.y - f.y) ** 2; if (d.pass && dd < bd) { bd = dd; best = i; } });
    pick(best);
  }

  // ---------- packaging ----------
  function assemble(on = !st.joined) {
    st.joined = on;
    $('.trip-frame').classList.toggle('joined', on);
    panel();
  }

  // ---------- panel ----------
  function mini(id) {
    const W = 320, H = 118, pos = n => [20 + n.col * (W - 40) / 4, 18 + n.row * (H - 36) / 2], node = CHAIN.find(n => n.id === id);
    let s = '';
    CHAIN.forEach(a => a.next.forEach(b => { const A = pos(a), B = pos(CHAIN.find(c => c.id === b)); s += `<path d="M${A[0]} ${A[1]} C${(A[0] + B[0]) / 2} ${A[1]} ${(A[0] + B[0]) / 2} ${B[1]} ${B[0]} ${B[1]}" fill="none" stroke="${a.id === id || b === id ? '#2558e6' : '#c9d4e8'}" stroke-width="${a.id === id || b === id ? 1.6 : 1}"/>`; }));
    CHAIN.forEach(n => { const [x, y] = pos(n), on = n.id === id; s += `<g><title>${n.name}</title>${on ? `<circle cx="${x}" cy="${y}" r="11" fill="#2558e6" opacity=".18"/>` : ''}<circle cx="${x}" cy="${y}" r="${on ? 6.5 : 4.5}" fill="${on ? '#2558e6' : '#fff'}" stroke="${on ? '#fff' : '#8fa6d6'}" stroke-width="${on ? 2 : 1.4}"/></g>`; });
    return `<details class="mini"${st.mini ? ' open' : ''}><summary>${icon('network', 16)} Your place in the supply chain ${icon('chevron-down', 16, 'chev')}</summary>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Supply chain diagram, current step: ${node.name}">${s}</svg>
      <div class="mini-foot"><span>Here · <b>${node.name}</b></span><button class="link" data-go="made/supply/${id}">Supply chain ${icon('arrow-right', 14)}</button></div></details>`;
  }
  function actBtn([label, ic, target], primary) {
    const dis = target === 'trip/assembly' && st.key === 'test' && st.picked === null;
    const attr = target.startsWith('do:') ? `data-do="${target.slice(3)}"` : target.startsWith('open:') ? `data-open="${target.slice(5)}"` : `data-go="${target}"`;
    let l = label;
    if (target === 'do:test') l = st.test === 'running' ? 'Testing…' : st.test === 'done' ? 'Run again' : label;
    if (target === 'do:assemble') l = st.joined ? 'Take apart' : label;
    return `<button class="btn${primary ? '' : ' pale'}" ${attr} ${dis || (target === 'do:test' && st.test === 'running') ? 'disabled' : ''}>${icon(target === 'do:assemble' && st.joined ? 'layers' : ic, 17)} ${l}</button>`;
  }
  function panel() {
    const S = TRIP[st.key], D = st.sub ? TRIP[st.sub] : S, pane = $('.trip .panel');
    let body = D.body, extra = '';
    if (st.key === 'test') {
      const list = Scenes.dies(), pass = list.filter(d => d.pass).length;
      if (st.failed === 'untested') extra = `<div class="spot-note"><b>Not tested yet</b><p>Run the test first to find out which dies work.</p></div>`;
      else if (st.failed !== null && st.failed !== undefined) extra = `<div class="spot-note warn"><b>${icon('triangle-alert', 15)} This die failed</b><p>It did not pass the electrical test, so it will never be packaged. Its share of the wafer is simply lost.</p><button class="btn pale" data-do="usegood">${icon('check', 16)} Use the checked die</button></div>`;
      if (st.test === 'done') extra += `<div class="yield"><b>${Math.round(pass / list.length * 100)}%</b><span>yield on this wafer<br><small>${pass} of ${list.length} dies passed</small></span></div>${st.picked === null ? `<p class="hint">${icon('mouse-pointer-click', 16)} Pick a passing die on the wafer.</p>` : ''}`;
      if (st.picked !== null) body = S.picked;
    }
    const note = st.spot && TRIP_NOTES[st.spot] ? `<div class="spot-note"><b>${(TRIP_SPOTS[st.key] || {})[st.spot] || ''}</b><p>${TRIP_NOTES[st.spot]}</p></div>` : '';
    const list = D.acts.slice();
    if (st.key === 'test' && st.test === 'done') list.splice(0, 2, list[1], list[0]);
    const acts = list.map((a, i) => actBtn(a, i === 0));
    pane.innerHTML = `<div class="step-head"><span class="tag">${icon('map-pin', 16)} ${S.place}</span><span class="n">${idx() + 1} / ${TRIP_ORDER.length}</span></div>
      ${st.sub ? `<div class="substeps" role="group" aria-label="Fab floor steps">${S.subs.map(k => `<button data-go="trip/fab/${k}" aria-pressed="${k === st.sub}"><span class="num">${TRIP[k].n}</span>${TRIP[k].title.split(' ')[0]}</button>`).join('')}</div>` : ''}
      <h1>${D.title}</h1>
      ${st.sub ? `<div class="xsec-wrap"><small>Fab floor · ${D.n} of 4 · ${D.tool}</small>${Scenes.crossSection(st.sub)}</div>` : ''}
      ${body.map(p => `<p>${p}</p>`).join('')}${extra}${note}
      <div class="trip-acts">${acts.join('')}</div>
      <h3>Who’s involved</h3><div class="chips">${D.who.split(' ').filter(id => COMPANIES[id]).map(coChip).join('')}</div>
      ${why(D.why)}${mini(S.chain)}${srcBlock(D.src)}`;
    $('details.mini', pane).ontoggle = e => st.mini = e.target.open;
  }

  function rail() {
    const i = idx(), order = RAIL.map(r => r[0]), here = order.indexOf(st.key);
    $$('.rail [data-rail]').forEach((b, k) => { b.classList.toggle('done', k < here); b.toggleAttribute('aria-current', k === here); });
    $('#rail-n').textContent = `Step ${here + 1} of ${RAIL.length}`;
    $('#t-next').disabled = i === TRIP_ORDER.length - 1;
  }

  function onClick(e) {
    const t = e.target.closest('button, .die');
    if (!t) return;
    if (t.classList.contains('die')) return pick(+t.dataset.die);
    if (t.dataset.z) { st.z = t.dataset.z === '0' ? 1 : Math.max(0.6, Math.min(2.4, st.z + (t.dataset.z === '+' ? 0.2 : -0.2))); if (t.dataset.z === '0') st.px = st.py = 0; return transform(); }
    if (t.dataset.do === 'send') return send();
    if (t.dataset.do === 'test') return runTest();
    if (t.dataset.do === 'assemble') return assemble();
    if (t.dataset.do === 'usegood') return useGood();
    const sp = t.dataset.spot;
    if (sp) {
      if (st.key === 'fab') return go('trip/fab/' + sp);
      if (sp === 'send') return send();
      const a = SPOT_ACT[sp];
      if (a) return a.startsWith('open:') ? openDrawer(a.slice(5)) : go(a);
      st.spot = st.spot === sp ? null : sp;
      $$('.tspot').forEach(b => b.classList.toggle('on', b.dataset.spot === st.spot));
      panel();
    }
  }
  function send() {
    const svg = $('.scene-design'); if (!svg) return;
    svg.classList.add('sending');
    later(1500, () => go('trip/transfer'));
  }

  function stop() { stopPlay(); clearTimers(); }
  function render(main, args, fresh) {
    const key = SCENES.includes(args[0]) ? args[0] : 'design';
    const sub = key === 'fab' ? (TRIP.fab.subs.includes(args[1]) ? args[1] : 'coat') : null;
    if (fresh || !$('.trip', main)) { skeleton(main); st.key = ''; }
    const changed = key !== st.key || sub !== st.sub;
    if (changed) {
      clearTimers();
      if (key !== st.key) { st.z = 1; st.px = st.py = 0; st.test = 'idle'; st.picked = null; st.failed = null; st.joined = false; }
      st.spot = null; st.key = key; st.sub = sub;
      drawScene();
    }
    panel(); rail();
    if (changed) { autoAct(); $('.trip .panel').scrollTop = 0; }
    document.title = `${(sub ? TRIP[sub] : TRIP[key]).title} · ${SITE}`;
  }
  return { render, stop };
})();
