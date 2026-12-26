// Overview: who makes a GPU, a company spotlight and two timelines.
const Overview = (() => {
  const STAGES = [
    ['Design', 'design', 'nvidia amd google synopsys cadence', 'Draw the circuits and the software that drives them.', 'stage/design'],
    ['Materials', 'quartz', 'wacker sumco shin aji air', 'Purify silicon, grow wafers, make resist, film and gases.', 'stage/raw'],
    ['Equipment', 'scanner', 'asml zeiss trumpf lam applied kla tel', 'Build the machines that print, etch and inspect.', 'stage/tools'],
    ['Fabrication', 'fab', 'tsmc samsung intel hynix micron', 'Turn wafers into logic and memory dies.', 'stage/fab'],
    ['Packaging & test', 'package', 'tsmc ase amkor advantest ibiden', 'Join dies and memory, then test the package.', 'stage/pack'],
    ['Systems & cloud', 'server', 'foxconn wistron dell super aws', 'Build servers and racks, then rent them out.', 'stage/servers']
  ];
  const SPOT = ['nvidia', 'tsmc', 'asml', 'hynix', 'zeiss', 'aji', 'sumco', 'foxconn'];
  const st = { i: 0, timer: null, tl: 'life', tk: 0 };

  function spotlight() {
    const c = COMPANIES[SPOT[st.i]];
    return `<div class="sp-card" aria-live="polite">${mark(c.id, true)}<div><span class="tag caps">${icon('sparkles', 14)} Company spotlight · ${st.i + 1} / ${SPOT.length}</span><h2>${c.name}</h2>
      <div class="meta">${icon('map-pin', 15)} ${REGIONS[c.cc].name} · ${c.role}</div><p>${c.desc}</p><p class="why"><b>Why it matters.</b> ${c.why}</p>
      <div class="chips"><button class="chip" data-open="co:${c.id}">${icon('book-open', 16)} Explore</button><button class="chip" data-go="made/countries/${c.pin}">${icon('map-pin', 16)} On the map</button></div></div></div>
      <div class="sp-nav"><button data-sp="-1" aria-label="Previous company">${icon('chevron-left', 18)}</button>${SPOT.map((_, k) => `<button class="dot${k === st.i ? ' on' : ''}" data-sp-i="${k}" aria-label="Show ${COMPANIES[SPOT[k]].name}"></button>`).join('')}<button data-sp="1" aria-label="Next company">${icon('chevron-right', 18)}</button></div>`;
  }
  function timeline() {
    const items = st.tl === 'life' ? LIFECYCLE.map(([w, t, x]) => ({ when: w, title: t, text: x })) : HISTORY.map(h => ({ when: h.year, title: h.title, text: h.text, src: h.src }));
    const k = Math.min(st.tk, items.length - 1), it = items[k];
    return `<div class="seg" role="group" aria-label="Timeline"><button data-tl="life" aria-pressed="${st.tl === 'life'}">Chip lifecycle</button><button data-tl="history" aria-pressed="${st.tl === 'history'}">Industry history</button></div>
      <ol class="tl-track">${items.map((x, j) => `<li><button data-tk="${j}" aria-pressed="${j === k}" class="${j < k ? 'done' : ''}"><i></i><small>${x.when}</small><span>${x.title}</span></button></li>`).join('')}</ol>
      <div class="tl-card"><span class="tag">${icon(st.tl === 'life' ? 'clock' : 'history', 16)} ${it.when}</span><h3>${it.title}</h3><p>${it.text}</p>
        <div class="tl-nav"><button class="link" data-tk="${Math.max(0, k - 1)}" ${k === 0 ? 'disabled' : ''}>${icon('chevron-left', 16)} Earlier</button><span>${k + 1} of ${items.length}</span><button class="link" data-tk="${Math.min(items.length - 1, k + 1)}" ${k === items.length - 1 ? 'disabled' : ''}>Later ${icon('chevron-right', 16)}</button></div>${it.src ? srcBlock(it.src) : ''}</div>`;
  }
  function paint(sel) {
    const el = $(sel === 'sp' ? '#ov-sp' : '#ov-tl'); if (!el) return;
    el.innerHTML = sel === 'sp' ? spotlight() : timeline();
  }
  function auto() { clearInterval(st.timer); st.timer = setInterval(() => { st.i = (st.i + 1) % SPOT.length; paint('sp'); }, 6000); }

  // Keep the address shareable without re-rendering the page.
  const syncTl = () => history.replaceState(null, '', `#overview/timeline/${st.tl}/${st.tk + 1}`);
  function render(main, args) {
    if (args[0] === 'timeline') { st.tl = args[1] === 'history' ? 'history' : 'life'; st.tk = Math.max(0, (+args[2] || 1) - 1); }
    main.innerHTML = `<div class="ov">
      <section class="ov-hero"><span class="tag caps">${icon('users', 15)} Overview</span><h1>Who makes a GPU?</h1>
        <p>No single company can build an AI GPU. Dozens of firms in at least eight countries each own one step, and several of those steps have only one or two suppliers in the world.</p>
        <div class="chips"><button class="btn" data-go="trip/design">${icon('play', 17)} Start the tour</button><button class="btn pale" data-go="stage/raw">${icon('workflow', 17)} Read the six stages</button><button class="btn pale" data-go="gpu/compute">${icon('layers', 17)} Take a GPU apart</button><button class="btn pale" data-go="made/risk/asml/lasts">${icon('triangle-alert', 17)} What if a supplier stopped?</button></div></section>
      <section><h2 class="ov-h">Six stages, one chip</h2><div class="ov-grid">${STAGES.map(([name, art, ids, text, go], k) => `<article class="ov-stage"><button class="ov-art" data-go="${go}" aria-label="Read about ${name}">${Art.thumb(art, 92)}</button><span class="k">${k + 1}</span><h3>${name}</h3><p>${text}</p><div class="chips">${ids.split(' ').map(coChip).join('')}</div></article>`).join('')}</div></section>
      <section class="ov-two"><div id="ov-sp" class="ov-sp"></div>
        <div class="ov-cards"><button class="ov-card" data-go="tpu">${Art.thumb('tpu', 64)}<span><b>GPU vs. TPU</b><small>Two ways to build an AI chip</small></span></button>
          <button class="ov-card" data-open="tsmc">${Art.thumb('fab', 64)}<span><b>Why is TSMC so hard to replace?</b><small>Four reasons</small></span></button>
          <button class="ov-card" data-open="quiz">${Art.thumb('die', 64)}<span><b>Quiz yourself</b><small>${QUIZ.length} questions</small></span></button></div></section>
      <section id="timeline"><h2 class="ov-h">Timeline</h2><div id="ov-tl"></div></section></div>`;
    paint('sp'); paint('tl'); auto();
    const ov = $('.ov', main);
    ov.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.sp) { st.i = (st.i + +t.dataset.sp + SPOT.length) % SPOT.length; paint('sp'); auto(); }
      if (t.dataset.spI) { st.i = +t.dataset.spI; paint('sp'); auto(); }
      if (t.dataset.tl) { st.tl = t.dataset.tl; st.tk = 0; paint('tl'); syncTl(); }
      if (t.dataset.tk) { st.tk = +t.dataset.tk; paint('tl'); syncTl(); }
    });
    const sp = $('#ov-sp', main);
    sp.addEventListener('mouseenter', () => clearInterval(st.timer)); sp.addEventListener('mouseleave', auto);
    if (args[0] === 'timeline') requestAnimationFrame(() => $('#timeline').scrollIntoView());
    document.title = `Who makes a GPU? · ${SITE}`;
  }
  function stop() { clearInterval(st.timer); }
  return { render, stop };
})();
