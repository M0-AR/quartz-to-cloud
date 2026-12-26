// Game: "Build a chip, grow a brain". Six missions follow the real chain from quartz to the cloud.
// Each mission adds one rule, and the rule blocks a wrong move. Every concept learned adds a neuron to a 3D network
// that reads the concept aloud (the browser's own voice; no music). All content comes from js/data.js.
import { FORMS, stage, THREE } from './forms.js';

const KEY = 'q2c-game';
const first = s => (String(s).match(/^.*?[.!?؟](\s|$)/) || [s])[0].trim();
const pick = (arr, f) => arr.find(f);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- missions (data from js/data.js) ----------
function missions() {
  const si = pick(MATERIALS, m => m.key === 'si');
  const trace = SILICON_TRACE.slice(0, 4);
  const loop = ['coat', 'expose', 'etch', 'inspect'].map(id => pick(EQUIPMENT, e => e.id === id));
  const scanner = pick(EQUIPMENT, e => e.id === 'expose');
  const makers = ['expose', 'coat', 'etch', 'inspect'].map(id => pick(EQUIPMENT, e => e.id === id).company);
  const route = ['wafers', 'scanner', 'logic', 'memory', 'substrate', 'server'];
  const where = k => k === 'server' ? 'United States' : PLACES[k].where;
  const countries = ['Japan', 'Netherlands', 'Taiwan', 'South Korea', 'United States'];
  return [
    { id: 'source', title: 'Find the source', form: 0, rule: 'A chip starts as quartz rock: silicon dioxide.',
      steps: [{ ask: 'Which raw material becomes the wafer?', opts: ['si', 'cu', 'co', 'w'].map(k => { const m = pick(MATERIALS, x => x.key === k); return { id: k, label: m.name, no: `${m.name} is used for ${m.use.toLowerCase()}. ${m.text}` }; }), ok: 'si', learn: si.text }] },
    { id: 'wafer', title: 'Make a wafer', form: 1, rule: 'Order matters: each step needs the one before it.',
      steps: trace.map((t, i) => ({ ask: i ? `What comes after ${trace[i - 1].name}?` : 'Where does silicon’s path begin?',
        opts: trace.map(x => ({ id: x.name, label: x.name, no: `Not yet. The next step is ${t.name}.` })), ok: t.name, learn: t.text, form: i === 3 ? 2 : i >= 2 ? 1 : 0 })) },
    { id: 'fab', title: 'Print the circuits', form: 2, rule: 'Every layer goes through the same loop: coat, expose, etch, inspect.',
      steps: [...loop.map((e, i) => ({ ask: i ? `The wafer just went through “${loop[i - 1].name}”. Which tool is next?` : 'A new layer starts. Which tool comes first?',
        opts: loop.map(x => ({ id: x.id, label: x.name, no: `Not in this order. The loop is coat → expose → etch → inspect.` })), ok: e.id, learn: e.text })),
        { ask: `Which company builds the EUV scanners for “${scanner.name}”?`, opts: makers.map(c => ({ id: c, label: COMPANIES[c].name, no: `${COMPANIES[c].name} makes other fab tools. ${COMPANIES[c].role}.` })), ok: scanner.company, learn: COMPANIES.asml.desc }] },
    { id: 'test', title: 'Test the wafer', form: 2, rule: 'Only dies that pass the electrical test move on. The share that passes is the yield.', test: true,
      steps: [{ ask: 'Run the electrical test on the finished wafer.', test: 'run', learn: TRIP.test.body[0] },
        ...[1, 2, 3].map(n => ({ ask: `Pick good die ${n} of 3 to package.`, test: 'pick', learn: n === 3 ? TRIP.test.picked[0] : null }))] },
    { id: 'package', title: 'Build the package', form: 3, rule: 'Memory sits right beside compute, joined on a silicon interposer.',
      steps: ['board', 'substrate', 'interposer', 'compute', 'hbm'].map((k, i, a) => ({ ask: i < 3 ? 'Build the GPU from the bottom up. Which layer goes on next?' : 'Two parts sit side by side on the interposer. Place one.',
        opts: a.map(x => ({ id: x, label: PARTS[x].name, no: i < 3 ? `${PARTS[x].name} cannot go on yet. Bottom up: board, substrate, interposer, then compute die and HBM side by side.` : `That is already in place.` })),
        ok: k, alt: i >= 3 ? ['compute', 'hbm'] : null, learn: PARTS[k].why[1], part: k })) },
    { id: 'route', title: 'Ship it to the cloud', form: 4, rule: 'Each part comes from very few places. That is where the chain can break.', route: true,
      steps: route.map(k => ({ ask: `Where is this made: ${PLACES[k].name} (${PLACES[k].co})?`, opts: countries.map(c => ({ id: c, label: c, no: `Not there. Try again: think of who makes it.` })), ok: where(k), place: k,
        learn: PLACE_NOTES[k][1] })) }
  ];
}

export function game(root) {
  const M = missions();
  M.forEach(m => m.steps.forEach(s => { if (s.opts) s.opts = shuffle(s.opts); })); // the right answer is never always option 1; order stays fixed for this visit
  const canvas = root.querySelector('canvas'), panel = root.querySelector('.gm-panel'), cap = root.querySelector('.gm-cap'), still = root.querySelector('.gm-still');
  const blank = () => ({ m: 0, s: 0, learned: [], hist: [], tested: false, picked: [], parts: [], guesses: {}, misses: 0, done: false, voice: true });
  let st = Object.assign(blank(), (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const DIES = Scenes.dies(), FAIL = DIES.map((d, i) => d.pass ? -1 : i).filter(i => i >= 0);

  // ---------- 3D: the chip being built (left) and the brain network (right) ----------
  const S = stage(canvas);
  if (!S) { canvas.hidden = true; still.hidden = false; }
  let forms = [], brain, nodes = [], edgeGeo, pulses = [], raf = 0, onScreen = false, cur = -1, spin = 0, t0 = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // fixed neuron positions: two hemispheres (deterministic)
  const POS = Array.from({ length: 48 }, (_, i) => {
    const a = i * 2.399963, y = 1 - (i / 47) * 2, r = Math.sqrt(1 - y * y), side = i % 2 ? 1 : -1;
    return new THREE.Vector3(side * (.25 + Math.abs(Math.cos(a) * r) * .75), y * .82, Math.sin(a) * r * .9);
  });
  if (S) {
    forms = FORMS.map(f => { const o = f.make(FAIL.slice(0, 40)); o.visible = false; o.position.x = -1.55; o.scale.setScalar(.72); o.userData.base = o.rotation.y; o.userData.y0 = o.position.y; S.scene.add(o); return o; });
    brain = new THREE.Group(); brain.position.set(1.65, .1, 0); S.scene.add(brain);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 20), new THREE.MeshBasicMaterial({ color: 0x2558e6, transparent: true, opacity: .05, depthWrite: false }));
    shell.scale.set(1.15, .85, .95); brain.add(shell);
    edgeGeo = new THREE.BufferGeometry();
    brain.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0x7fa6ff, transparent: true, opacity: .55 })));
    S.camera.position.set(0, .4, 7.4);
  }
  const nodeMat = () => new THREE.MeshStandardMaterial({ color: 0x2558e6, emissive: 0x2558e6, emissiveIntensity: .6, roughness: .4 });
  function syncBrain() {
    if (!S) return;
    while (nodes.length > st.learned.length) brain.remove(nodes.pop());
    while (nodes.length < st.learned.length) {
      const n = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), nodeMat());
      n.position.copy(POS[nodes.length % POS.length]).multiplyScalar(1.15); n.userData.born = performance.now(); brain.add(n); nodes.push(n);
    }
    const pts = [];
    nodes.forEach((n, i) => {
      if (!i) return;
      const near = nodes.slice(0, i).map((m, j) => [m.position.distanceTo(n.position), j]).sort((a, b) => a[0] - b[0]).slice(0, 3);
      near.forEach(([, j]) => pts.push(n.position.x, n.position.y, n.position.z, nodes[j].position.x, nodes[j].position.y, nodes[j].position.z));
    });
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    pulses = [];
    if (nodes.length > 1) for (let k = 0; k < Math.min(6, nodes.length - 1); k++) pulses.push({ a: nodes.length - 1, b: Math.floor(Math.random() * (nodes.length - 1)), t: Math.random() });
  }
  let pulseMesh;
  function showForm(i) {
    if (!S || i === cur) return;
    cur = i; t0 = performance.now();
    forms.forEach((o, k) => { o.visible = k === i; });
    const p = forms[3].userData.parts;
    if (p) { const built = new Set(packageParts()); ['board', 'substrate', 'interposer', 'compute', 'hbm'].forEach(k => { p[k].visible = i !== 3 || built.has(k); }); }
    kick();
  }
  const packageParts = () => {
    const m = M[st.m];
    if (st.done || st.m > 4) return ['board', 'substrate', 'interposer', 'compute', 'hbm'];
    return m.id === 'package' ? st.parts : [];
  };
  function frame(now) {
    raf = 0; if (!S) return;
    const k = Math.min(1, (now - t0) / 600), e = 1 - Math.pow(1 - k, 3);
    if (forms[cur]) { forms[cur].scale.setScalar(.72 * (.7 + .3 * e)); if (!reduce) forms[cur].rotation.y = forms[cur].userData.base + spin; }
    nodes.forEach(n => { const age = (now - n.userData.born) / 900; n.scale.setScalar(age < 1 ? .4 + 1.6 * Math.sin(age * Math.PI) * (1 - age) + age * .6 + .4 * (1 - age) : 1); });
    if (!reduce) { brain.rotation.y = Math.sin(now / 4000) * .35; spin += .004; }
    if (!pulseMesh) { pulseMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb347 }), 8); brain.add(pulseMesh); }
    const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
    pulseMesh.count = speaking ? pulses.length : 0;
    pulses.forEach((p, i) => { p.t = (p.t + .012) % 1; const A = nodes[p.a], B = nodes[p.b]; if (!A || !B) return; v.lerpVectors(A.position, B.position, p.t); m4.makeTranslation(v.x, v.y, v.z); pulseMesh.setMatrixAt(i, m4); });
    pulseMesh.instanceMatrix.needsUpdate = true;
    layout();
    S.render();
    if (onScreen && !document.hidden && (!reduce || k < 1 || speaking)) raf = requestAnimationFrame(frame);
  }
  // wide frame: chip left, brain right. Narrow frame (phones): chip above, brain below, so neither is cut off.
  function layout() {
    const tall = S.camera.aspect < 1.45;
    forms.forEach(o => o.position.set(tall ? 0 : -1.55, o.userData.y0 + (tall ? 2.05 : 0), 0));
    brain.position.set(tall ? 0 : 1.65, tall ? .3 : .1, 0); brain.scale.setScalar(tall ? .75 : 1); // the caption covers the lower part
    S.camera.position.z = tall ? 9 : 7.4;
  }
  const kick = () => { if (!raf && S) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) kick(); }).observe(root);
  document.addEventListener('visibilitychange', kick);

  // ---------- voice: the network reads each concept aloud (browser speech, can be turned off) ----------
  let speaking = false;
  function say(text, firstOnly) {
    let shown = typeof tr === 'function' ? tr(text) : text; // translate the whole text, then cut, so the dictionary always has it
    if (firstOnly) shown = first(shown);
    cap.textContent = shown; cap.hidden = !shown;
    if (!st.voice || !('speechSynthesis' in window) || !shown) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(shown);
    u.lang = document.documentElement.lang === 'ar' ? 'ar-SA' : 'en-US'; u.volume = 1; u.rate = 1;
    u.onstart = () => { speaking = true; kick(); }; u.onend = u.onerror = () => { speaking = false; };
    speechSynthesis.speak(u);
  }

  // ---------- panel ----------
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let note = '';
  function render() {
    syncBrain();
    if (st.done) return finish();
    const m = M[st.m], step = m.steps[st.s];
    showForm(step.form !== undefined ? step.form : m.form);
    const rules = M.slice(0, st.m + 1).map((x, i) => `<li class="${i === st.m ? 'new' : ''}"><b>Rule ${i + 1}</b> ${esc(x.rule)}</li>`).join('');
    const keep = panel.contains(document.activeElement); // the panel is redrawn: keep keyboard focus inside it
    let body = '';
    if (step.test === 'run') body = `<div class="gm-opts"><button class="btn" data-gtest>${icon('play', 17)} Run the test</button></div>${waferMap(false)}`;
    else if (step.test === 'pick') body = `<p class="gm-hint">Click a die on the wafer map. Green passed, red failed.</p>${waferMap(true)}`;
    else {
      const used = new Set(m.id === 'package' ? st.parts : []);
      body = `<div class="gm-opts">${step.opts.map((o, n) => `<button class="gm-opt" data-gopt="${esc(o.id)}" ${used.has(o.id) ? 'disabled' : ''}><kbd>${n + 1}</kbd>${esc(o.label)}</button>`).join('')}</div>`;
    }
    panel.innerHTML = `<div class="gm-head"><span class="tag">${icon('graduation-cap', 16)} Mission ${st.m + 1} of ${M.length}</span><span class="gm-prog">${M.map((_, i) => `<i class="${i < st.m ? 'd' : i === st.m ? 'c' : ''}"></i>`).join('')}</span></div>
      <h3>${esc(m.title)}</h3>
      <ol class="gm-rules">${rules}</ol>
      <p class="gm-ask"><b>${st.s + 1} / ${m.steps.length}</b> ${esc(step.ask)}</p>
      ${body}
      <p class="gm-note ${note ? 'no' : ''}" role="status">${note ? `${icon('triangle-alert', 15)} ${esc(note)}` : ''}</p>
      <div class="gm-ctl"><button class="link" data-gundo ${st.hist.length ? '' : 'disabled'}>${icon('undo-2', 15)} Undo</button>
        <button class="link" data-gvoice aria-pressed="${st.voice}">${icon(st.voice ? 'zap' : 'circle-pause', 15)} Voice ${st.voice ? 'on' : 'off'}</button>
        <button class="link" data-grestart>${icon('rotate-ccw', 15)} Restart</button>
        <span class="gm-brain">${icon('network', 15)} ${st.learned.length} concepts learned</span></div>`;
    if (keep) (panel.querySelector('[data-gopt]:not([disabled]),[data-gtest],[data-gdie]') || panel).focus({ preventScroll: true });
  }
  function waferMap(clickable) {
    const R = 196, W = 30, H = 24;
    return `<svg class="gm-wafer" viewBox="-205 -205 410 410" role="group" aria-label="Wafer map, ${DIES.length} dies"><circle r="${R + 4}" fill="#c4ccd8"/><circle r="${R}" fill="#5a7fd8"/>${DIES.map((d, i) => {
      const cls = !st.tested ? 'u' : st.picked.includes(i) ? 'p' : d.pass ? 'g' : 'f';
      return `<rect class="die ${cls}" x="${d.x + 1}" y="${d.y + 1}" width="${W - 2}" height="${H - 2}" rx="2" ${clickable ? `data-gdie="${i}" tabindex="0" role="button" aria-label="Die ${i + 1}${st.tested ? (d.pass ? ', passed' : ', failed') : ''}"` : ''}/>`;
    }).join('')}</svg>`;
  }
  function snapshot() { const { hist, ...rest } = st; st.hist.push(JSON.stringify(rest)); if (st.hist.length > 60) st.hist.shift(); }
  function advance(learn) {
    note = '';
    if (learn) { st.learned.push(learn); say(learn, true); }
    const m = M[st.m];
    if (st.s + 1 < m.steps.length) st.s++;
    else if (st.m + 1 < M.length) { st.m++; st.s = 0; }
    else st.done = true;
    save(); render();
  }
  function choose(id) {
    const m = M[st.m], step = m.steps[st.s];
    const ok = step.alt ? step.alt.includes(id) && !st.parts.includes(id) : id === step.ok;
    if (m.route && !(step.place in st.guesses)) { st.guesses[step.place] = id; }
    if (!ok) { st.misses++; note = (step.opts.find(o => o.id === id) || {}).no || 'Not quite.'; save(); return render(); }
    snapshot();
    if (m.id === 'package') st.parts.push(id);
    advance(step.alt ? PARTS[id].why[1] : step.learn);
  }
  function die(i) {
    if (!st.tested) { note = 'Run the test first to find out which dies work.'; return render(); }
    if (st.picked.includes(i)) return;
    if (!DIES[i].pass) { st.misses++; note = 'This die failed the electrical test. It will never be packaged.'; save(); return render(); }
    snapshot(); st.picked.push(i); advance(M[st.m].steps[st.s].learn);
  }
  function finish() {
    showForm(5);
    const keep = panel.contains(document.activeElement);
    const pass = DIES.filter(d => d.pass).length, y = Math.round(pass / DIES.length * 100);
    const route = M[5].steps;
    const right = route.filter(s => st.guesses[s.place] === s.ok).length;
    panel.innerHTML = `<div class="gm-head"><span class="tag">${icon('check', 16)} Finished</span></div>
      <h3>Your chip is running in a data center</h3>
      <p>The network beside it grew one neuron for each of the ${st.learned.length} concepts you learned. A GPU like the one you just built runs networks like this, only billions of times bigger.</p>
      <table class="cmp gm-cmp"><thead><tr><th>Part</th><th>Your first answer</th><th>Real place in this project</th></tr></thead><tbody>
      ${route.map(s => `<tr class="${st.guesses[s.place] === s.ok ? 'ok' : 'no'}"><td>${esc(PLACES[s.place].name)}</td><td>${esc(st.guesses[s.place] || '–')}</td><td>${esc(s.ok)} · ${esc(PLACES[s.place].co)}</td></tr>`).join('')}</tbody></table>
      <ul class="gm-score"><li><b>${right} / ${route.length}</b> <span>places right on the first try</span></li><li><b>${st.misses}</b> <span>moves blocked by a rule</span></li><li><b>${y}%</b> <span>real yield of this wafer</span> <span>(${pass} of ${DIES.length} dies)</span></li></ul>
      <div class="chips"><a class="btn" href="app.html#made/journey/1">${icon('globe', 17)} See the real route on the map</a><button class="btn pale" data-grestart>${icon('rotate-ccw', 17)} Play again</button></div>`;
    if (keep) panel.querySelector('[data-grestart]').focus({ preventScroll: true });
    say(`You built a GPU from quartz to the cloud and learned ${st.learned.length} concepts.`);
  }
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-gopt],[data-gtest],[data-gdie],[data-gundo],[data-gvoice],[data-grestart]'); if (!t || t.disabled) return;
    if (t.dataset.gopt !== undefined) choose(t.dataset.gopt);
    else if (t.dataset.gtest !== undefined) { snapshot(); st.tested = true; showForm(2); advance(M[st.m].steps[st.s].learn); }
    else if (t.dataset.gdie !== undefined) die(+t.dataset.gdie);
    else if (t.dataset.gundo !== undefined) undo();
    else if (t.dataset.gvoice !== undefined) { st.voice = !st.voice; if (!st.voice && 'speechSynthesis' in window) speechSynthesis.cancel(); save(); render(); }
    else if (t.dataset.grestart !== undefined) { const v = st.voice; st = blank(); st.voice = v; note = ''; cap.hidden = true; save(); render(); }
  });
  function undo() { if (!st.hist.length) return; const h = st.hist.pop(); st = Object.assign(blank(), JSON.parse(h), { hist: st.hist }); note = ''; save(); render(); }
  root.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea')) return;
    const d = e.target.closest && e.target.closest('[data-gdie]');
    if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return die(+d.dataset.gdie); }
    if (e.key.toLowerCase() === 'u') { e.preventDefault(); return undo(); }
    const n = +e.key, opts = panel.querySelectorAll('[data-gopt]');
    if (n >= 1 && n <= opts.length && !opts[n - 1].disabled) { e.preventDefault(); choose(opts[n - 1].dataset.gopt); }
  });
  render();
  return { state: () => st };
}
