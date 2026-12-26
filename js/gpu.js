// Room 1 · Inside a GPU: assembled view, exploded layers, close-ups.
const Gpu = (() => {
  const VB = Art.VBX;
  const ASM = { s: 1.45, t: -0.06 };              // assembled view: scale and vertical shift (fraction of stage height)
  const LABELS = {                                // label positions in viewBox units
    asm: { hbm: [-150, 18], compute: [125, 0], board: [160, 205] },
    exp: { compute: [158, 0], hbm: [-160, 0], interposer: [158, 0], substrate: [-160, 0], board: [158, 0] }
  };
  let st = { part: null, user: 1, spot: null, zid: null };
  let mod = { asm: Art.module(false), exp: Art.module(true) }, introDone = false;

  function skeleton(main) {
    main.innerHTML = `<section class="gpu" aria-label="Inside a GPU">
      <div class="stage-wrap glow">
        <h1 class="hero-title">What’s inside an AI GPU?</h1>
        <div class="stage"><div class="zoomer">${mod.asm.svg}</div><div class="overlay"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></div></div>
        <div class="zoom-ctl" role="group" aria-label="Zoom"><button data-z="-" aria-label="Zoom out">${icon('minus', 17)}</button><button data-z="+" aria-label="Zoom in">${icon('plus', 17)}</button><button data-z="0" aria-label="Reset view">${icon('scan', 17)}</button></div>
        <div class="bottom"><button class="btn" id="apart"></button><button class="btn pale" data-go="trip/design">${icon('factory', 18)} How is it made?</button><button class="btn pale" data-go="layers">${icon('thermometer', 18)} Module and cooling</button><button class="btn pale" data-go="zoom">${icon('zoom-in', 18)} Zoom to the atoms</button></div>
      </div>
      <aside class="panel" aria-live="polite"></aside></section>`;
    const room = $('.gpu', main);
    room.addEventListener('click', onClick);
    new ResizeObserver(() => fit(room)).observe($('.stage-wrap', room));
    fit(room);
    // First visit to the assembled view: the layers drop into place one by one.
    if (!introDone && !location.hash.split('/')[1] && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $$('.module .layer', room).forEach((L, i) => L.style.setProperty('--n', i));
      room.classList.add('intro');
      setTimeout(() => room.classList.remove('intro'), 2600);
    }
    introDone = true;
  }

  // Size the stage to the largest box with the viewBox aspect ratio.
  function fit(room) {
    const wrap = $('.stage-wrap', room), stage = $('.stage', room);
    if (!wrap || !stage) return;
    const W = wrap.clientWidth * (wrap.clientWidth < 700 ? 0.6 : 0.9), H = wrap.clientHeight * 0.86, a = VB.w / VB.h;
    const w = Math.min(W, H * a);
    stage.style.width = w + 'px'; stage.style.height = w / a + 'px';
  }

  function view() { return st.part ? { s: st.user, t: 0 } : { s: ASM.s * st.user, t: ASM.t }; }
  // viewBox point → percent of the stage, after the zoomer transform.
  function pos([x, y]) {
    const { s, t } = view();
    const px = (x - VB.x) / VB.w, py = (y - VB.y) / VB.h;
    return [50 + (px - 0.5) * s * 100, 50 + (py + t - 0.5) * s * 100];
  }

  function drawOverlay(room) {
    const exploded = !!st.part, anchors = (exploded ? mod.exp : mod.asm).anchors, labels = exploded ? LABELS.exp : LABELS.asm;
    const { s, t } = view();
    $('.zoomer', room).style.transform = `scale(${s}) translate(0, ${t * 100}%)`;
    const ov = $('.overlay', room), svg = $('svg', ov), stageEl = $('.stage', room), wrapEl = $('.stage-wrap', room);
    // keep existing elements so positions animate
    for (const id of PART_ORDER) {
      const on = !!labels[id];
      let c = $(`.callout[data-p="${id}"]`, ov), pin = $(`.pin[data-p="${id}"]`, ov), path = $(`path[data-p="${id}"]`, svg);
      if (!c) {
        c = document.createElement('button'); c.className = 'callout'; c.dataset.p = id; ov.appendChild(c);
        pin = document.createElement('button'); pin.className = 'pin'; pin.dataset.p = id; pin.setAttribute('aria-label', 'Inspect ' + PARTS[id].name); ov.appendChild(pin);
        path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('class', 'lead-line'); path.setAttribute('vector-effect', 'non-scaling-stroke'); path.dataset.p = id; svg.appendChild(path);
      }
      c.hidden = pin.hidden = !on; path.style.display = on ? '' : 'none';
      if (!on) continue;
      const a = pos(anchors[id]);
      const L = labels[id], lp = pos([L[0] * (room.clientWidth < 700 ? 1.35 : 1), exploded ? anchors[id][1] : L[1]]);
      const sel = st.part === id;
      c.classList.toggle('sel', sel);
      c.setAttribute('aria-pressed', sel);
      c.innerHTML = exploded
        ? `<span>${PARTS[id].name}</span>${sel && PARTS[id].zoom ? `<span class="z">${icon('zoom-in', 16)} Zoom in</span>` : ''}`
        : `<span>${PARTS[id].name}</span><span class="plus">${icon('plus', 14)}</span>`;
      c.setAttribute('aria-label', sel && PARTS[id].zoom ? 'Zoom in on ' + PARTS[id].name : PARTS[id].name);
      // keep the whole label on screen (narrow phones)
      const sw = stageEl.clientWidth, off = stageEl.getBoundingClientRect().left - wrapEl.getBoundingClientRect().left, half = c.offsetWidth / 2 + 8;
      if (sw) lp[0] = Math.max(half - off, Math.min(wrapEl.clientWidth - half - off, lp[0] / 100 * sw)) / sw * 100;
      c.style.left = lp[0] + '%'; c.style.top = lp[1] + '%';
      pin.style.left = a[0] + '%'; pin.style.top = a[1] + '%';
      const elbow = exploded ? [lp[0], lp[1]] : [lp[0] + (lp[0] > a[0] ? -9 : 9), lp[1]];
      path.style.d = `path("M ${a[0]} ${a[1]} L ${elbow[0]} ${elbow[1]} L ${lp[0]} ${lp[1]}")`;
    }
  }

  function panel(room) {
    const p = PARTS[st.part], pane = $('.panel', room);
    if (!p) { pane.innerHTML = ''; return; }
    pane.innerHTML = `<div style="margin-top:auto"></div>
      <span class="tag">${icon(p.icon, 17)} ${p.tag}</span><h1>${p.name}</h1><p>${p.text}</p>
      ${['compute', 'hbm', 'interposer'].includes(st.part) ? `<h3>How data reaches the die</h3><div class="flowpath">${DATA_PATH.map(([id, n], i) => `${i ? `<span class="arrow">${icon('arrow-right', 20)}</span>` : ''}<button data-part="${id}" aria-pressed="${id === st.part}">${Art.thumb(id === 'compute' ? 'die' : id, 64)}${n}</button>`).join('')}</div>` : ''}
      ${why(p.why)}
      <h3>What it’s made of</h3><div class="chips">${PART_MATS[st.part].map(k => `<button class="chip" data-open="mat:${k}">${Art.thumb(matByKey(k).art, 26)}${matByKey(k).name}</button>`).join('')}<button class="chip" data-go="uses/${({ compute: 'compute', hbm: 'hbm', interposer: 'pack', substrate: 'pack', board: 'board' })[st.part]}">${icon('list', 16)} All uses</button></div>
      <p style="margin-top:16px;display:flex;gap:18px;flex-wrap:wrap">${p.zoom ? `<button class="link" data-go="gpu/${st.part}/${p.zoom}">${icon('zoom-in', 16)} ${p.zl}</button>` : ''}${st.part === 'hbm' ? `<button class="link" data-go="hbm">${icon('memory-stick', 16)} Inside HBM</button>` : ''}<button class="link" data-go="trip/${({ compute: 'fab/coat', hbm: 'assembly', interposer: 'assembly', substrate: 'assembly', board: 'server' })[st.part]}">${icon('factory', 16)} See how it’s made</button></p>
      ${srcBlock(p.src)}`;
    pane.firstElementChild.remove();
  }

  // ---------- close-ups ----------
  function closeup(room, zid) {
    const z = ZOOMS[zid], wrap = $('.stage-wrap', room);
    const parentName = ZOOMS[z.parent] ? 'Compute units' : PARTS[z.parent].name;
    const backTo = ZOOMS[z.parent] ? `gpu/compute/${z.parent}` : `gpu/${z.parent}`;
    let cu = $('.closeup', wrap);
    if (!cu) { cu = document.createElement('div'); cu.className = 'closeup glow'; wrap.appendChild(cu); }
    const art = ({ floorplan: Art.floorplan, sm: Art.smView, hbm: Art.hbmStack, interposerX: Art.interposerX, substrateX: Art.substrateX, boardX: Art.boardX })[z.art]();
    const pthumb = ZOOMS[z.parent] ? 'die' : z.parent === 'compute' ? 'die' : z.parent;
    cu.className = 'closeup glow';
    cu.innerHTML = `<button class="back-card" data-go="${backTo}">${Art.thumb(pthumb, 46)}<span><small>${icon('zoom-out', 14)} Back to</small><b>${parentName}</b></span></button>
      <div class="frame" style="${z.art === 'hbm' ? 'width:min(46%,420px)' : ''}">${art}
       ${z.spots.map(([id, label, x, y, kind]) => `<button class="spot${kind === 'zoom' ? ' on' : ''}${st.spot === id ? ' on' : ''}" data-spot="${id}" data-kind="${kind || ''}" style="left:${x}%;top:${y}%">${kind === 'zoom' ? icon('zoom-in', 16) : ''}${label}</button>`).join('')}
       ${z.art === 'hbm' ? `<div class="hbm-ctl"><button class="btn" id="unstack">${icon('layers', 17)} Unstack</button></div>` : ''}${z.art === 'interposerX' ? `<div class="hbm-ctl"><button class="btn" id="replay">${icon('rotate-ccw', 17)} Send another read</button></div>` : ''}
      </div>`;
    const note = st.spot && SPOT_TEXT[st.spot] ? `<div class="spot-note"><b>${z.spots.find(s => s[0] === st.spot)[1]}</b><p>${SPOT_TEXT[st.spot]}</p>${SPOT_EXAMPLE[st.spot] ? `<p class="ex"><b>For example:</b> ${SPOT_EXAMPLE[st.spot]}</p>` : ''}</div>` : '';
    $('.panel', room).innerHTML = `<span class="tag">${icon('scan', 17)} ${z.tag}</span><h1>${z.title}</h1>${z.body.map(b => `<p>${b}</p>`).join('')}${note}${z.art === 'floorplan' || z.art === 'sm' ? `<p><button class="btn pale" data-go="zoom/${z.art === 'sm' ? 'sm' : 'die'}">${icon('zoom-in', 16)} Keep zooming, down to the atoms</button></p>` : ''}${srcBlock(z.src)}`;
  }

  function onClick(e) {
    const room = e.currentTarget;
    const t = e.target.closest('button, .layer');
    if (!t) return;
    if (t.id === 'apart') return go(st.part ? 'gpu' : 'gpu/compute');
    if (t.id === 'replay') return closeup(room, location.hash.split('/')[2]);
    if (t.id === 'unstack') { const cu = $('.closeup', room); cu.classList.toggle('spread'); t.innerHTML = cu.classList.contains('spread') ? icon('combine', 17) + ' Restack' : icon('layers', 17) + ' Unstack'; return; }
    if (t.dataset.z) { st.user = t.dataset.z === '0' ? 1 : Math.max(0.6, Math.min(2.2, st.user + (t.dataset.z === '+' ? 0.2 : -0.2))); return drawOverlay(room); }
    if (t.dataset.spot) {
      if (t.dataset.kind === 'zoom') return go('gpu/compute/sm');
      st.spot = st.spot === t.dataset.spot ? null : t.dataset.spot;
      const zid = location.hash.split('/')[2];
      const keep = $('.closeup', room).classList.contains('spread');
      closeup(room, zid); if (keep) { $('.closeup', room).classList.add('spread'); $('#unstack', room).innerHTML = icon('combine', 17) + ' Restack'; }
      return;
    }
    const id = t.dataset.p || t.dataset.part;
    if (id) {
      if (t.classList.contains('callout') && st.part === id && PARTS[id].zoom) return go(`gpu/${id}/${PARTS[id].zoom}`);
      return go('gpu/' + id);
    }
  }

  function render(main, args, fresh) {
    if (fresh || !$('.gpu', main)) skeleton(main);
    const room = $('.gpu', main);
    const part = PARTS[args[0]] ? args[0] : null, zid = ZOOMS[args[1]] ? args[1] : null;
    const was = st.part;
    if (zid !== st.zid) st.spot = null;
    st.zid = zid;
    st.part = part;
    if (!part) st.user = 1;
    room.classList.toggle('open', !!part);
    // swap module drawing only between assembled/exploded so the substrate shows its contacts when apart
    if (!!was !== !!part || fresh) {
      const g = $$('.module .layer', room);
      const nextMod = part ? mod.exp : mod.asm;
      const tmp = document.createElement('div'); tmp.innerHTML = nextMod.svg;
      $$('.layer', tmp).forEach((L, i) => { g[i].innerHTML = L.innerHTML; requestAnimationFrame(() => { g[i].style.transform = L.style.transform; }); });
    }
    $$('.module .layer', room).forEach(L => { L.classList.toggle('sel', L.dataset.part === part || (part === 'hbm' && L.dataset.part === 'hbm')); L.onclick = () => go('gpu/' + L.dataset.part); });
    $('#apart', room).innerHTML = part ? `${icon('combine', 18)} Put it back together` : `${icon('layers', 18)} Take it apart`;
    $('#apart', room).setAttribute('aria-expanded', !!part);
    const cu = $('.closeup', room);
    if (zid && part === ZOOMS[zid].parent || zid === 'sm') { closeup(room, zid); document.title = `${ZOOMS[zid].title} · ${SITE}`; return; }
    if (cu) cu.remove();
    fit(room);
    requestAnimationFrame(() => { drawOverlay(room); requestAnimationFrame(() => room.classList.add('ready')); });
    panel(room);
    document.title = (part ? PARTS[part].name + ' · ' : 'Inside a GPU · ') + SITE;
  }
  return { render };
})();
