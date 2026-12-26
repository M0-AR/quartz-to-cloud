// Quiz from zero to pro: 4 levels × 8 questions, all built from the site's own content (js/data.js).
// A level unlocks at 6/8. Missed questions go to a review deck. Progress is kept in localStorage.
(() => {
  const KEY = 'q2c-quiz';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
  const P = Object.assign({ best: [0, 0, 0, 0], missed: [] }, load());

  // ---------- questions (from data.js) ----------
  const G = Object.fromEntries(GLOSSARY), comp = id => COMPONENTS.find(c => c.id === id), mat = k => MATERIALS.find(m => m.key === k), eq = id => EQUIPMENT.find(e => e.id === id);
  const rot = (a, i, n) => [1, 2].map(k => a[(i + k * n) % a.length]);
  const L1 = ['GPU', 'Wafer', 'Die', 'Transistor', 'Fab', 'Foundry', 'Yield', 'HBM'];
  const L2c = ['compute', 'hbm', 'interposer', 'sink'], L2m = ['si', 'cu', 'co', 'f'];
  const L3e = ['expose', 'etch', 'inspect', 'test'], L3c = ['nvidia', 'tsmc', 'hynix', 'zeiss'];
  const L4q = [1, 4, 6, 7, 8, 0], L4h = [2006, 2013];
  const LEVELS = [
    { name: 'Level 1 · Basics', sub: 'The words everyone uses', qs: L1.map((t, i) => ({ id: 'g:' + t, q: `What does “${t}” mean?`, opts: [G[t], ...rot(L1, i, 3).map(o => G[o])], a: 0, why: G[t] })) },
    { name: 'Level 2 · Parts and materials', sub: 'What a GPU is made of', qs: [
      ...L2c.map((id, i) => ({ id: 'c:' + id, q: `Which part does this job: “${comp(id).sub}”?`, opts: [comp(id).name, ...rot(L2c, i, 1).map(o => comp(o).name)], a: 0, why: comp(id).text })),
      ...L2m.map((k, i) => ({ id: 'm:' + k, q: `What is ${mat(k).name.toLowerCase()} used for in an AI chip?`, opts: [mat(k).use, ...rot(L2m, i, 1).map(o => mat(o).use)], a: 0, why: mat(k).text }))] },
    { name: 'Level 3 · Who makes it', sub: 'Companies and countries', qs: [
      ...L3e.map((id, i) => ({ id: 'e:' + id, q: `Who makes the machines for this step: “${eq(id).name}”?`, opts: [COMPANIES[eq(id).company].name, ...rot(L3e, i, 1).map(o => COMPANIES[eq(o).company].name)], a: 0, why: eq(id).text })),
      ...L3c.map((id, i) => ({ id: 'w:' + id, q: `Where is ${COMPANIES[id].name} based?`, opts: [REGIONS[COMPANIES[id].cc].name, ...rot(L3c, i, 1).map(o => REGIONS[COMPANIES[o].cc].name)], a: 0, why: COMPANIES[id].desc }))] },
    { name: 'Level 4 · Pro', sub: 'Think like an analyst', qs: [
      ...L4q.map(i => ({ id: 'q:' + i, q: QUIZ[i][0], opts: QUIZ[i][1], a: QUIZ[i][2], why: QUIZ[i][3] })),
      ...L4h.map(y => { const h = HISTORY.find(x => x.year === y); return { id: 'h:' + y, q: `In which year: “${h.title.replace(/[“”]/g, '')}”?`, opts: [String(y), String(y - 7), String(y + 5)], a: 0, why: h.text }; })] }
  ];
  // the same option text must not appear twice (two companies can share a country)
  LEVELS.forEach(l => l.qs.forEach(q => { const right = q.opts[q.a]; q.opts = [...new Set(q.opts)]; q.a = q.opts.indexOf(right); }));
  const byId = Object.fromEntries(LEVELS.flatMap(l => l.qs).map(q => [q.id, q]));

  const S = { lv: -1, i: 0, score: 0, picked: null, order: [], deck: null };
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const unlocked = lv => lv === 0 || P.best[lv - 1] >= 6;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let root;

  function home() {
    S.lv = -1; S.deck = null;
    root.innerHTML = `<div class="qz-levels">${LEVELS.map((l, k) => `<button class="qz-level" data-qlv="${k}" ${unlocked(k) ? '' : 'disabled aria-disabled="true"'}>
        <span class="qz-n">${unlocked(k) ? k + 1 : icon('shield-check', 18)}</span><span><b>${l.name}</b><small>${l.sub}</small><small class="qz-best">${unlocked(k) ? `Best: ${P.best[k]} / 8` : 'Score 6 / 8 on the level before to unlock'}</small></span></button>`).join('')}</div>
      <div class="qz-foot"><button class="btn pale" data-qreview ${P.missed.length ? '' : 'disabled'}>${icon('rotate-ccw', 17)} Review missed questions (${P.missed.length})</button>
      <button class="link" data-qreset>${icon('undo-2', 15)} Reset progress</button></div>`;
  }
  function start(lv, deck) {
    S.lv = lv; S.deck = deck || null; S.i = 0; S.score = 0; S.picked = null;
    S.list = deck ? deck.map(id => byId[id]) : LEVELS[lv].qs;
    S.order = S.list.map(q => shuffle(q.opts.map((_, k) => k)));
    ask();
  }
  function ask() {
    const q = S.list[S.i], ord = S.order[S.i], done = S.picked !== null, ok = done && S.picked === q.a;
    root.innerHTML = `<div class="qz-card" role="group" aria-label="Question ${S.i + 1} of ${S.list.length}">
      <div class="qz-top"><span class="tag">${S.deck ? 'Review' : LEVELS[S.lv].name}</span><span class="qz-prog" aria-hidden="true">${S.list.map((_, k) => `<i class="${k < S.i ? 'd' : k === S.i ? 'c' : ''}"></i>`).join('')}</span><span class="qz-count">${S.i + 1} / ${S.list.length}</span></div>
      <h3>${esc(q.q)}</h3>
      <div class="qz-opts">${ord.map((k, n) => `<button class="qz-opt${done && k === q.a ? ' ok' : ''}${done && k === S.picked && k !== q.a ? ' no' : ''}" data-qopt="${k}" ${done ? 'disabled' : ''}><kbd>${n + 1}</kbd><span>${esc(q.opts[k])}</span></button>`).join('')}</div>
      ${done ? `<div class="qz-why ${ok ? 'ok' : 'no'}" role="status"><b>${ok ? 'Correct.' : 'Not quite.'}</b> <span>${esc(q.why)}</span></div>
        <div class="qz-next"><button class="btn" data-qnext>${S.i + 1 < S.list.length ? 'Next question' : 'See my score'} ${icon('arrow-right', 17)}</button></div>` : ''}
    </div>`;
    if (done) root.querySelector('[data-qnext]').focus();
  }
  function pick(k) {
    if (S.picked !== null) return;
    const q = S.list[S.i]; S.picked = k;
    if (k === q.a) { S.score++; if (S.deck) P.missed = P.missed.filter(id => id !== q.id); }
    else if (!P.missed.includes(q.id)) P.missed.push(q.id);
    save(); ask();
  }
  function next() {
    if (S.i + 1 < S.list.length) { S.i++; S.picked = null; return ask(); }
    const lv = S.lv, n = S.list.length;
    if (!S.deck) P.best[lv] = Math.max(P.best[lv], S.score);
    save();
    const opened = !S.deck && S.score >= 6 && lv < 3;
    root.innerHTML = `<div class="qz-card qz-end"><span class="tag">${S.deck ? 'Review' : LEVELS[lv].name}</span><p class="qz-score"><b>${S.score} / ${n}</b></p>
      <p>${S.deck ? 'Review finished.' : S.score >= 6 ? (lv < 3 ? `Level ${lv + 2} is open.` : 'You finished every level. You now know the whole chain, from quartz to the cloud.') : 'Score 6 / 8 to open the next level. Missed questions are waiting in the review deck.'}</p>
      <div class="chips">${opened ? `<button class="btn" data-qlv="${lv + 1}">Start level ${lv + 2} ${icon('arrow-right', 17)}</button>` : ''}
      ${!S.deck ? `<button class="btn pale" data-qlv="${lv}">${icon('rotate-ccw', 17)} Try again</button>` : ''}<button class="btn pale" data-qhome>${icon('layout-grid', 17)} All levels</button></div></div>`;
  }
  window.Quiz2 = {
    mount(el) {
      root = el; home();
      el.addEventListener('click', e => {
        const t = e.target.closest('button'); if (!t || t.disabled) return;
        if (t.dataset.qlv) start(+t.dataset.qlv);
        else if (t.dataset.qopt) pick(+t.dataset.qopt);
        else if (t.dataset.qnext !== undefined) next();
        else if (t.dataset.qhome !== undefined) home();
        else if (t.dataset.qreview !== undefined) start(-1, P.missed.slice());
        else if (t.dataset.qreset !== undefined) { P.best = [0, 0, 0, 0]; P.missed = []; save(); home(); }
      });
      el.addEventListener('keydown', e => {
        if (S.lv === -1 && !S.deck) return;
        const n = +e.key; if (n >= 1 && n <= 3 && S.picked === null && S.order[S.i] && S.order[S.i][n - 1] !== undefined) { e.preventDefault(); pick(S.order[S.i][n - 1]); }
      });
    },
    LEVELS
  };
})();
