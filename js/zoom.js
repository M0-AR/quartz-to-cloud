// Zoom into the chip: one continuous zoom from the GPU module down to silicon atoms.
// Everything is drawn on one canvas by this file. Each deeper level opens inside a growing lens
// centred on a spot of the level above. Shapes are simplified; the scale bar, sizes and counts use cited figures.
const Zoom = (() => {
  const DIE_MM = Math.sqrt(814), DENS = 80e9 / 814;          // H100: 80 billion transistors on 814 mm² → per mm²
  const CLOCK = 1.98e9, OLD_DENS = 2250 / 12;                // H100 SXM boost clock; Intel 4004: 2,250 on 12 mm²
  const BAND = 0.12;                                         // cross-fade width, in decades of zoom
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (a, b) => rng(a * 9973 + b * 7919 + 17)();

  // ---------- levels ----------
  const L = [
    { id: 'module', w: 0.12, name: 'GPU module', text: 'The whole accelerator: one large compute die in the middle, HBM memory stacks beside it, all on an interposer and a substrate.', go: [['layers', 'Module and cooling'], ['gpu', 'Take the GPU apart']] },
    { id: 'die', w: 0.034, name: 'The die', text: 'About 28 by 28 mm of silicon holding 80 billion transistors. Seen from above it looks like a city at night: districts of compute, a cache down the middle, memory links along the edges.', go: [['gpu/compute/inside', 'Zoom into the die']] },
    { id: 'sm', w: 2.6e-3, name: 'One SM', text: 'One of the 144 streaming multiprocessors on the full die (the H100 SXM switches on 132). Each has four blocks, and each block has its own tensor core, math lanes and register memory.', go: [['gpu/compute/sm', 'Inside one SM']] },
    { id: 'block', w: 80e-6, name: 'Inside a tensor core', text: 'This close, the circuit looks like woven cloth: row after row of tiny logic cells, with power lines running across them.', go: [] },
    { id: 'cells', w: 4e-6, name: 'Logic cells', text: 'Each row is a strip of small circuits placed side by side. In TSMC’s 5 nm-class processes a dense row is about 210 nm tall. Tap a cell to see what it does.', go: [] },
    { id: 'wires', w: 1e-6, name: 'Wires above', text: 'Copper wires are stacked in many layers over the transistors, with insulating glass between them (hidden here). The lowest are only 28 nm apart; higher layers get thicker.', go: [['stage/fab', 'How the layers are made']] },
    { id: 'gates', w: 320e-9, name: 'A row of transistors', text: 'Gates cross the silicon fins every 51 nm. Where a gate crosses fins there is a transistor: a switch that is either on or off.', go: [] },
    { id: 'fet', w: 100e-9, name: 'One transistor', text: 'A FinFET, the kind in the H100: the gate wraps three sides of a thin silicon fin. Charge on the gate opens a path for electrons from source to drain. Tap the gate.', go: [['fab', 'Explore the fab']] },
    { id: 'atoms', w: 3e-9, name: 'Silicon atoms', text: 'The fin is a crystal. Neighbouring silicon atoms are 0.235 nm apart, so a fin a few nanometres wide is only tens of atoms across.', go: [['made/minerals/trace/1', 'Quartz to wafer']] }
  ];
  const N = L.length, ZS = L.map(l => Math.log10(l.w));
  const MID = ZS.slice(0, -1).map((z, i) => (z + ZS[i + 1]) / 2);
  const Z_MAX = Math.log10(0.15), Z_MIN = Math.log10(2.2e-9);

  const CARDS = {
    die: ['Compute die', 'One piece of silicon, 814 mm², with 80 billion transistors. Zoom in to see inside.', [['gpu/compute', 'Take the GPU apart']], 1],
    hbm: ['HBM stack', 'A tower of memory dies beside the compute die. The model’s weights live here while it runs.', [['hbm', 'Inside HBM']]],
    interposer: ['Interposer', 'A slab of silicon with very fine wiring that joins the die to the memory stacks.', [['layers/interposer', 'Module and cooling']]],
    substrate: ['Substrate', 'Layers of copper and insulating film that spread the tiny contacts out to the board.', [['layers/substrate', 'Module and cooling']]],
    vrm: ['Power stages', 'Parts on the board that turn the supply into the low voltage the chip needs. The H100 SXM module can draw up to 700 W.', [['layers/board', 'Follow the power']]],
    gpc: ['Compute district (GPC)', 'The full die has 8 of these districts with 18 SMs each: 144 in all. The H100 SXM switches on 132 of them.', [['gpu/compute/sm', 'Inside one SM']], 2],
    l2: ['L2 cache', 'A shared memory down the middle of the die: 50 MB in the H100 SXM. Every SM can reach it.', [['hbm', 'Which memory holds a model?']]],
    phy: ['Memory links', 'Wide connections along the edges that talk to the HBM stacks next to the die.', [['gpu/interposer/wiring', 'Follow one read']]],
    io: ['Links to other chips', 'NVLink and PCIe connections that join this GPU to other GPUs and to the rest of the server.', [['trip/server', 'Inside the server']]],
    regs: ['Register file', 'The fastest memory of all, right beside the math units: 256 KB per SM, 64 KB in each block.', []],
    lanes: ['Math lanes', 'Simple units that each do one multiply-add per clock tick. An SM has 128 of the 32-bit kind.', []],
    tensor: ['Tensor core', 'A unit built for one job: multiplying small blocks of numbers in one go. Each SM has four. Most of an AI model’s maths happens here.', [], 3],
    l1: ['L1 cache and shared memory', '256 KB per SM, shared by its four blocks. Programs keep numbers here to reuse them instead of fetching them again.', []],
    sched: ['Warp scheduler', 'Each tick it picks which group of 32 threads runs next.', []],
    logic: ['Logic cells', 'Row after row of small circuits. Software tools place billions of them automatically.', [['trip/design', 'How a chip is designed']], 4],
    sram: ['SRAM', 'Memory built from one cell repeated thousands of times, so it looks like a perfect grid.', []],
    power: ['Power lines', 'Thick wires on the upper layers carry power across the chip and down to every row.', []],
    inv: ['Inverter', 'The simplest cell: 2 transistors. It turns a 1 into a 0 and a 0 into a 1.', []],
    nand: ['NAND gate', '4 transistors. Its output is 0 only when both inputs are 1. Any logic can be built from NAND gates alone.', [], 5],
    nor: ['NOR gate', '4 transistors. Its output is 1 only when both inputs are 0.', []],
    ff: ['Flip-flop', 'A couple of dozen transistors that hold one bit until the next clock tick.', []],
    add: ['Adder', 'Adds three bits together, using a few dozen transistors. Tensor cores are full of them.', []],
    m0: ['Lowest wires', 'The first copper layers sit just above the transistors. In 5 nm-class chips the tightest wires are only 28 nm apart.', []],
    mtop: ['Upper wires', 'Each layer up is thicker and wider. The top layers carry power, and signals that travel far across the die.', []],
    via: ['Vias', 'Short vertical plugs that join one wire layer to the next.', []],
    fets: ['Transistors', 'At the very bottom, built into the silicon itself. Zoom in to see them.', [], 6],
    fin: ['Fin', 'A thin wall of silicon that the current flows along. In 5 nm-class processes fins sit 28 nm apart.', []],
    gate: ['Gate', 'A strip that crosses the fins every 51 nm. Charge it, and the silicon under it conducts: the transistor is on.', [], 7],
    contact: ['Contact', 'Metal that joins the source and drain to the wires above.', []],
    source: ['Source', 'Where the electrons come in.', []],
    drain: ['Drain', 'Where the electrons leave, when the gate is on.', []],
    channel: ['Channel', 'The part of the fin under the gate. Its silicon is a near-perfect crystal: zoom in to see the atoms.', [], 8],
    sheet: ['Nanosheets', 'In 2 nm-class chips the gate wraps all four sides of stacked silicon sheets, reported to be about 5 nm thick. TSMC began making them in volume in late 2025.', []],
    atom: ['Silicon atom', 'Each atom shares electrons with four neighbours. Neighbours are 0.235 nm apart, and the pattern repeats every 0.543 nm.', []],
    oxide: ['Insulator', 'A thin insulating layer keeps the gate apart from the silicon, so its charge pulls electrons in without current flowing into the gate.', []]
  };
  const BUILD = [['Start with pure silicon', 'A slice of a wafer: one crystal of silicon.'], ['Coat it', 'Spin on a thin, light-sensitive film called resist.'], ['Print the pattern', 'Light shines through a mask and marks where the fin will be.'], ['Etch', 'Plasma eats away the silicon that is not protected, leaving a thin fin. Insulating glass fills the gaps.'], ['Wrap the gate', 'Deposit a thin insulator and then the gate metal over the fin.'], ['Source, drain and contacts', 'Grow silicon on both ends of the fin and add metal contacts. The transistor is done.']];
  const CMP = [[70e-6, 'A human hair, about 70 µm wide', 'hair'], [7.5e-6, 'A red blood cell, about 7.5 µm', 'cell'], [100e-9, 'A virus, about 100 nm', 'virus'], [2e-9, 'DNA, about 2 nm wide', 'dna']];

  // ---------- state ----------
  const S = { z: ZS[0], zT: ZS[0], on: false, sheet: false, build: 5, building: false, heat: false, cmp: true, then: false, drift: false, driftP: 0, seq: null, tick: 0.8, clk: 0, card: null, hint: true };
  let cv, g, wrap, raf = 0, last = 0, time = 0, dpr = 1, W = 0, H = 0, D = 1, hits = [], labels = [], lastLv = -1, word = 'sky', buildTimer = 0;

  // ---------- small drawing helpers (frame units: the level's view width = 1) ----------
  let T = { k: 1, ox: 0, oy: 0 };                    // current level transform: screen = o + p * k (CSS px)
  const px = n => n / T.k;
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const sx = x => T.ox + x * T.k, sy = y => T.oy + y * T.k;
  function hit(x, y, w, h, key) { hits.push({ x: sx(x), y: sy(y), w: w * T.k, h: h * T.k, key, lv: T.lv }); }
  function label(x, y, text, room = 0, cls = '') { labels.push({ x: sx(x), y: sy(y), text: bidi(tr(text)), room: room * T.k, cls, a: g.globalAlpha }); }
  function shade(c, f) { const n = parseInt(c.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255, m = v => Math.round(clamp(v * f, 0, 255)); return `rgb(${m(r)},${m(gg)},${m(b)})`; }
  function glow(x, y, r, c0, c1 = 'rgba(0,0,0,0)') { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  // isometric: scene units u per frame unit, centred on (0,0,zc)
  const ISO = (x, y, z, u, zc = 0) => [(x - y) * 0.866 / u, ((x + y) * 0.5 - (z - zc)) / u];
  function poly(pts, c) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); }
  function box(x, y, z, w, d, h, c, u, zc, a = 1) {
    const P = (X, Y, Z) => ISO(X, Y, Z, u, zc), x2 = x + w, y2 = y + d, z2 = z + h;
    const al = g.globalAlpha; g.globalAlpha = al * a;
    poly([P(x, y2, z), P(x2, y2, z), P(x2, y2, z2), P(x, y2, z2)], shade(c, 0.78));   // face toward +y (lower left)
    poly([P(x2, y, z), P(x2, y2, z), P(x2, y2, z2), P(x2, y, z2)], shade(c, 0.6));    // face toward +x (lower right)
    poly([P(x, y, z2), P(x2, y, z2), P(x2, y2, z2), P(x, y2, z2)], c);                // top
    g.globalAlpha = al;
  }
  function isoHit(x, y, z, w, d, h, u, zc, key) { // screen bounding box of a box
    const pts = [[x, y, z], [x + w, y, z], [x, y + d, z], [x + w, y + d, z], [x, y, z + h], [x + w, y, z + h], [x, y + d, z + h], [x + w, y + d, z + h]].map(p => ISO(...p, u, zc));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    hit(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), key);
  }
  const ticks = () => S.clk;                         // clock ticks so far (slowed clock)
  const onAt = (a, b) => hash(a, b + Math.floor(ticks())) > 0.55;

  // ---------- level 0 · module (mm, frame 120 mm) ----------
  const MM = { die: DIE_MM / 2, hx: [15.2, 26.6], hy: [-9.7, 0, 9.7], hh: 9, ip: [28.2, 16.2], sub: [34.8, 26.4] };
  function hbmStack(x, y, w, h, u) { rect(x, y, w, h, '#2a2e35'); for (let i = 1; i < 8; i++) rect(x, y + h * i / 8, w, px(1), 'rgba(140,150,165,.35)'); rect(x, y, w, px(2), 'rgba(255,255,255,.12)'); }
  function dModule() {
    const u = 120, m = v => v / u;
    rect(-1.2, -1.2, 2.4, 2.4, '#14513b');
    g.strokeStyle = 'rgba(214,170,90,.22)'; g.lineWidth = px(1.2);
    for (let i = -24; i <= 24; i++) { g.beginPath(); g.moveTo(-1.2, i * 0.05); g.lineTo(-0.36, i * 0.05 + 0.03); g.moveTo(0.36, i * 0.05 - 0.03); g.lineTo(1.2, i * 0.05); g.stroke(); }
    for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { rect(-0.42 + i * 0.054, s * 0.3 - 0.012, 0.034, 0.024, '#1d2026'); }
    hit(-0.44, 0.28, 0.88, 0.05, 'vrm'); hit(-0.44, -0.33, 0.88, 0.05, 'vrm');
    rect(m(-MM.sub[0]), m(-MM.sub[1]), m(2 * MM.sub[0]), m(2 * MM.sub[1]), '#2b7d66'); hit(m(-MM.sub[0]), m(MM.ip[1]), m(2 * MM.sub[0]), m(MM.sub[1] - MM.ip[1]), 'substrate');
    rect(m(-MM.ip[0]), m(-MM.ip[1]), m(2 * MM.ip[0]), m(2 * MM.ip[1]), '#b77440'); hit(m(-MM.ip[0]), m(-MM.ip[1]), m(2 * MM.ip[0]), m(2 * MM.ip[1]), 'interposer');
    for (const s of [-1, 1]) for (const y of MM.hy) { const x0 = s > 0 ? MM.hx[0] : -MM.hx[1]; hbmStack(m(x0), m(y - MM.hh / 2), m(MM.hx[1] - MM.hx[0]), m(MM.hh)); hit(m(x0), m(y - MM.hh / 2), m(MM.hx[1] - MM.hx[0]), m(MM.hh), 'hbm'); }
    const d = m(MM.die); rect(-d, -d, 2 * d, 2 * d, '#24429a');
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) rect(-d * 0.9 + j * d * 0.47 + (j > 1 ? d * 0.08 : 0), -d * 0.9 + i * d * 0.92, d * 0.4, d * 0.86, 'rgba(110,160,255,.18)');
    hit(-d, -d, 2 * d, 2 * d, 'die');
    if (S.heat) { glow(0, 0, 0.22, 'rgba(255,70,20,.75)'); for (const s of [-1, 1]) for (const y of MM.hy) glow(s * m(20.9), m(y), 0.06, 'rgba(255,150,40,.45)'); }
    label(0, 0, 'Compute die', 2 * d); label(m(20.9), m(MM.hy[0]), 'HBM', m(11)); label(0, m(MM.ip[1]) + 0.025, 'Interposer', 0.2); label(0, m(MM.sub[1]) - 0.02, 'Substrate', 0.2); label(0, 0.36, 'Power stages', 0.3);
  }

  // ---------- level 1 · die (frame 34 mm) ----------
  const D1 = (() => {
    const u = 34, half = DIE_MM / 2 / u, edge = 0.03, l2 = 0.04, inner = half - edge, sm = 0.052, px1 = (inner - l2 - 0.005) / 6, py1 = inner / 6;
    const sms = [];
    for (const s of [-1, 1]) for (let c = 0; c < 2; c++) for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) {
      const col = c * 3 + i, x = s > 0 ? l2 + 0.005 + col * px1 : -inner + col * px1, y = -inner + (r * 6 + j) * py1;
      sms.push({ x: x + (px1 - sm) / 2, y: y + (py1 - sm) / 2, s, c, r });
    }
    const target = sms.filter(o => o.s > 0 && o.c === 0 && o.r === 0)[17];   // a corner SM near the middle of the die
    return { u, half, edge, l2, inner, sm, sms, target, anchor: [target.x + sm / 2, target.y + sm / 2] };
  })();
  function dDie() {
    const { u, half, edge, l2, inner, sm, sms } = D1, m = v => v / u;
    rect(-1.2, -1.2, 2.4, 2.4, '#b77440');
    for (const s of [-1, 1]) for (const y of MM.hy) hbmStack(s > 0 ? m(MM.hx[0]) : m(-MM.hx[1]), m(y - MM.hh / 2), m(MM.hx[1] - MM.hx[0]), m(MM.hh));
    rect(-half, -half, 2 * half, 2 * half, '#0f1b3d');
    for (const s of [-1, 1]) { rect(s > 0 ? inner : -half, -inner, edge, 2 * inner, '#34508f'); for (const y of MM.hy) rect(s > 0 ? inner + edge * 0.2 : -half + edge * 0.2, m(y) - 0.09, edge * 0.6, 0.18, '#5876c0'); hit(s > 0 ? inner : -half, -inner, edge, 2 * inner, 'phy'); }
    for (const s of [-1, 1]) { rect(-inner, s > 0 ? inner : -half, 2 * inner, edge, '#2f5866'); hit(-inner, s > 0 ? inner : -half, 2 * inner, edge, 'io'); }
    rect(-l2, -inner, 2 * l2, 2 * inner, '#17594b');
    for (let i = 0; i < 40; i++) rect(-l2, -inner + i * inner / 20, 2 * l2, px(1), 'rgba(160,230,200,.25)');
    hit(-l2, -inner, 2 * l2, 2 * inner, 'l2');
    const busy = ticks();
    for (const o of sms) {
      const lit = hash(o.x * 1e3 | 0, Math.floor(busy)) > 0.6;
      rect(o.x, o.y, sm, sm, lit ? '#3f78ff' : '#24429a');
      rect(o.x + sm * 0.1, o.y + sm * 0.12, sm * 0.8, sm * 0.12, 'rgba(160,200,255,.35)');
      for (let q = 0; q < 4; q++) rect(o.x + sm * (0.12 + (q % 2) * 0.42), o.y + sm * (0.32 + (q >> 1) * 0.28), sm * 0.34, sm * 0.22, lit ? 'rgba(190,150,255,.8)' : 'rgba(124,77,214,.55)');
    }
    for (const s of [-1, 1]) for (let c = 0; c < 2; c++) for (let r = 0; r < 2; r++) {
      const x = s > 0 ? l2 + 0.005 + c * 3 * ((inner - l2 - 0.005) / 6) : -inner + c * 3 * ((inner - l2 - 0.005) / 6), y = -inner + r * inner;
      hit(x, y, 3 * (inner - l2 - 0.005) / 6, inner, 'gpc');
    }
    // data traffic: HBM links → L2 → SMs
    g.fillStyle = '#ffc24a';
    for (let lane = 0; lane < 18; lane++) {
      const s = lane % 2 ? 1 : -1, y = m(MM.hy[lane % 3]) + (lane % 6 - 2.5) * 0.02, p = (busy * 0.5 + lane * 0.137) % 1;
      const x = p < 0.5 ? s * (inner - (inner - l2) * p * 2) : s * (l2 + (inner - l2) * (p - 0.5) * 2 * 0.8);
      const yy = p < 0.5 ? y : y + (p - 0.5) * 0.3 * (lane % 4 - 1.5);
      g.beginPath(); g.arc(x, yy, px(2.6), 0, 7); g.fill();
    }
    if (S.heat) { for (const s of [-1, 1]) for (let r = 0; r < 2; r++) glow(s * 0.215, -inner / 2 + r * inner, 0.2, 'rgba(255,70,20,.55)'); glow(0, 0, 0.12, 'rgba(255,190,60,.25)'); }
    const t = D1.target; g.strokeStyle = 'rgba(255,210,90,.9)'; g.lineWidth = px(1.5); g.strokeRect(t.x, t.y, sm, sm);
    label(-0.215, -inner / 2, 'Compute district (GPC)', 0.17); label(0, -inner - 0.035, 'L2 cache', 0.25); label(-half - 0.06, 0, 'Memory links', 0.2, 'v'); label(0, inner + edge / 2, 'NVLink and PCIe', 0.4); label(-half - 0.18, m(MM.hy[2]), 'HBM', 0.2);
  }

  // ---------- level 2 · one SM (frame 2.6 mm) ----------
  const D2 = (() => {
    const half = 0.355, bw = 0.335, bh = 0.225, blocks = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) blocks.push({ x: -half + 0.012 + c * (bw + 0.01), y: -0.3 + r * (bh + 0.01) });
    const b = blocks[1], tc = { x: b.x + bw - 0.11, y: b.y + 0.04, w: 0.1, h: 0.13 };
    return { half, bw, bh, blocks, tc, anchor: [tc.x + tc.w / 2, tc.y + tc.h / 2] };
  })();
  function smTile(x, y, s, dim) {
    rect(x - s, y - s, 2 * s, 2 * s, dim ? '#1a2c5c' : '#1b2a55');
    for (let q = 0; q < 4; q++) rect(x - s * 0.94 + (q % 2) * s * 0.96, y - s * 0.8 + (q >> 1) * s * 0.68, s * 0.92, s * 0.62, '#223a78');
    rect(x - s * 0.94, y + s * 0.58, s * 1.88, s * 0.3, '#145f50');
  }
  function dSm() {
    const { half, bw, bh, blocks, tc } = D2;
    rect(-1.2, -1.2, 2.4, 2.4, '#0f1b3d');
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i || j) smTile(i * 0.742, j * 0.847, half, true);
    rect(-half, -half, 2 * half, 2 * half, '#1b2a55');
    rect(-half + 0.012, -half + 0.01, 2 * half - 0.024, 0.035, '#3b4f86'); label(0, -half + 0.028, 'Instruction cache', 0.5);
    const tk = ticks(), ph = tk % 1;
    blocks.forEach((b, bi) => {
      rect(b.x, b.y, bw, bh, '#22346a');
      rect(b.x, b.y, bw, 0.028, '#4a5d9a'); hit(b.x, b.y, bw, 0.028, 'sched'); if (!bi) label(b.x + bw / 2, b.y + 0.014, 'Warp scheduler', bw);
      rect(b.x + 0.008, b.y + 0.036, bw - 0.13, 0.05, '#2f7fd0');
      for (let i = 1; i < 16; i++) rect(b.x + 0.008 + i * (bw - 0.13) / 16, b.y + 0.036, px(1), 0.05, 'rgba(255,255,255,.25)');
      hit(b.x + 0.008, b.y + 0.036, bw - 0.13, 0.05, 'regs'); if (!bi) label(b.x + 0.008 + (bw - 0.13) / 2, b.y + 0.061, 'Register file · 64 KB', bw - 0.13);
      const lx = b.x + 0.008, ly = b.y + 0.096;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 16; c++) {
        const lit = hash(bi * 100 + r * 16 + c, Math.floor(tk)) > 0.5;
        rect(lx + c * 0.0128, ly + r * 0.02, 0.0105, 0.016, r < 2 ? (lit ? '#ffc98a' : '#f0a15a') : r < 3 ? (lit ? '#fff0a0' : '#e0c060') : (lit ? '#ffb070' : '#d97b2c'));
      }
      hit(lx, ly, 16 * 0.0128, 0.08, 'lanes'); if (!bi) label(lx + 0.1, ly + 0.095, 'Math lanes', 0.2);
      const t = { x: b.x + bw - 0.11, y: b.y + 0.04, w: 0.1, h: 0.13 };
      rect(t.x, t.y, t.w, t.h, '#7c4dd6');
      const a0 = g.globalAlpha; g.globalAlpha = a0 * (0.5 + 0.5 * Math.sin(ph * Math.PI)); rect(t.x + 0.008, t.y + 0.008, t.w - 0.016, t.h - 0.016, '#b996ff'); g.globalAlpha = a0;
      hit(t.x, t.y, t.w, t.h, 'tensor'); label(t.x + t.w / 2, t.y + t.h / 2, 'Tensor core', t.w);
      rect(b.x + 0.008, b.y + bh - 0.03, bw - 0.016, 0.022, '#35466e');
    });
    rect(-half + 0.012, 0.18, 2 * half - 0.024, 0.11, '#0f8a6a');
    for (let i = 1; i < 30; i++) rect(-half + 0.012 + i * (2 * half - 0.024) / 30, 0.18, px(1), 0.11, 'rgba(255,255,255,.18)');
    hit(-half + 0.012, 0.18, 2 * half - 0.024, 0.11, 'l1'); label(0, 0.235, 'L1 cache and shared memory · 256 KB', 0.6);
    for (let i = 0; i < 4; i++) rect(-half + 0.02 + i * 0.175, 0.3, 0.15, 0.045, '#3d4b66'); label(0, 0.322, 'Texture units', 0.5);
    // data: shared memory → register file → tensor core
    g.fillStyle = '#ffc24a';
    blocks.forEach((b, bi) => { for (let k = 0; k < 3; k++) { const p = (ph + k / 3) % 1, x0 = b.x + 0.05 + k * 0.06, y0 = 0.19, x1 = b.x + 0.05 + k * 0.06, y1 = b.y + 0.06, x2 = b.x + bw - 0.06, y2 = b.y + 0.1; const [x, y] = p < 0.5 ? [x0 + (x1 - x0) * p * 2, y0 + (y1 - y0) * p * 2] : [x1 + (x2 - x1) * (p - 0.5) * 2, y1 + (y2 - y1) * (p - 0.5) * 2]; g.beginPath(); g.arc(x, y, px(2.4), 0, 7); g.fill(); } });
    if (S.heat) { blocks.forEach(b => glow(b.x + bw - 0.06, b.y + 0.1, 0.12, 'rgba(255,70,20,.6)')); blocks.forEach(b => glow(b.x + 0.1, b.y + 0.13, 0.1, 'rgba(255,140,40,.35)')); }
    g.strokeStyle = 'rgba(255,210,90,.9)'; g.lineWidth = px(1.5); g.strokeRect(tc.x, tc.y, tc.w, tc.h);
  }

  // ---------- level 3 · inside a tensor core (frame 80 µm) ----------
  const CELL_COL = { inv: '#3a6fd8', nand: '#2fb3c9', nor: '#3d9970', ff: '#7c4dd6', add: '#c2873a', buf: '#5b6fa8' };
  const TYPES = Object.keys(CELL_COL);
  let tile = null;
  function makeTile() {
    const c = document.createElement('canvas'), n = 512, rows = 38, rh = n / rows, gp = 0.051 / (rows * 0.21) * n, r = rng(7);
    c.width = c.height = n; const t = c.getContext('2d');
    t.fillStyle = '#0d1630'; t.fillRect(0, 0, n, n);
    for (let i = 0; i < rows; i++) {
      let x = 0;
      while (x < n) { const w = (2 + Math.floor(r() * 9)) * gp, ty = TYPES[Math.floor(r() * TYPES.length)]; t.fillStyle = CELL_COL[ty]; t.globalAlpha = 0.55 + r() * 0.3; t.fillRect(x + 0.4, i * rh + 1, w - 0.8, rh - 2); x += w; }
      t.globalAlpha = 1; t.fillStyle = 'rgba(170,190,230,.5)'; t.fillRect(0, i * rh, n, 1);
    }
    return c;
  }
  const SRAM = { x: 0.16, y: -0.62, w: 0.5, h: 0.42 };
  function dBlock() {
    if (!tile) tile = makeTile();
    const pat = g.createPattern(tile, 'repeat'), s = (38 * 0.21 / 80) / 512;
    pat.setTransform(new DOMMatrix([s, 0, 0, s, 0, 0]));
    g.fillStyle = pat; g.fillRect(-1.2, -1.2, 2.4, 2.4);
    rect(SRAM.x, SRAM.y, SRAM.w, SRAM.h, '#123a4a');
    g.fillStyle = 'rgba(120,220,240,.35)';
    for (let i = 0; i < 60; i++) g.fillRect(SRAM.x, SRAM.y + i * SRAM.h / 60, SRAM.w, px(0.7));
    for (let i = 0; i < 70; i++) g.fillRect(SRAM.x + i * SRAM.w / 70, SRAM.y, px(0.7), SRAM.h);
    hit(SRAM.x, SRAM.y, SRAM.w, SRAM.h, 'sram'); label(SRAM.x + SRAM.w / 2, SRAM.y + SRAM.h / 2, 'Memory (SRAM)', SRAM.w);
    // a wave of activity sweeping across the logic
    const p = ticks() % 1, wx = -1.2 + p * 2.4;
    const gr = g.createLinearGradient(wx - 0.15, 0, wx + 0.15, 0); gr.addColorStop(0, 'rgba(255,220,120,0)'); gr.addColorStop(0.5, 'rgba(255,220,120,.22)'); gr.addColorStop(1, 'rgba(255,220,120,0)');
    g.fillStyle = gr; g.fillRect(wx - 0.15, -1.2, 0.3, 2.4);
    g.fillStyle = 'rgba(210,140,80,.55)';
    for (let i = -24; i <= 24; i++) g.fillRect(i * 0.05 - px(1), -1.2, px(2.2), 2.4);
    g.fillStyle = 'rgba(230,160,90,.7)';
    for (let i = -6; i <= 6; i++) g.fillRect(-1.2, i * 0.2 - 0.006, 2.4, 0.012);
    hit(-1.2, -1.2, 2.4, 2.4, 'logic'); hit(-0.5, 0.39, 1, 0.024, 'power');
    label(-0.3, 0.12, 'Logic cells, row after row', 0.4); label(0, 0.4 + 0.03, 'Power lines', 0.3);
    if (S.heat) glow(0, 0, 0.6, 'rgba(255,90,30,.25)');
    g.strokeStyle = 'rgba(255,210,90,.9)'; g.lineWidth = px(1.5); g.strokeRect(-0.025, -0.0263, 0.05, 0.0525);
  }

  // ---------- level 4 · logic cells (frame 4 µm) ----------
  const D4 = (() => {
    const rh = 0.21 / 4, gp = 0.051 / 4, rows = [];
    for (let i = -22; i <= 22; i++) {
      const r = rng(1000 + i), cells = []; let x = -1.25 + r() * gp * 4, placed = false;
      while (x < 1.25) {
        let n = 2 + Math.floor(r() * 9), ty = TYPES[Math.floor(r() * TYPES.length)];
        if (i === 0 && !placed && x < 0.04 && x + n * gp > -0.04) { placed = true; cells.push({ x, n: Math.max(1, Math.round((-0.02 - x) / gp)), ty: 'buf' }); x = cells.at(-1).x + cells.at(-1).n * gp; n = 3; ty = 'nand'; }
        cells.push({ x, n, ty }); x += n * gp;
      }
      rows.push({ i, y: i * rh - rh / 2, cells });
    }
    return { rh, gp, rows };
  })();
  const CELL_NAME = { inv: 'Inverter', nand: 'NAND', nor: 'NOR', ff: 'Flip-flop', add: 'Adder', buf: 'Buffer' };
  function dCells() {
    const { rh, gp, rows } = D4;
    rect(-1.3, -1.3, 2.6, 2.6, '#0d1630');
    const tk = Math.floor(ticks()), target = rows.find(r => r.i === 0).cells.find(c => c.ty === 'nand' && c.x > -0.06 && c.x < 0.04);
    for (const row of rows) {
      for (const c of row.cells) {
        const w = c.n * gp, lit = hash(row.i * 131 + Math.round(c.x * 1e3), tk) > 0.8;
        rect(c.x + px(0.6), row.y + rh * 0.08, w - px(1.2), rh * 0.84, lit ? shade(CELL_COL[c.ty], 1.45) : CELL_COL[c.ty]);
        g.fillStyle = 'rgba(240,215,140,.55)';
        for (let k = 0; k < c.n; k++) g.fillRect(c.x + (k + 0.5) * gp - px(0.8), row.y + rh * 0.16, px(1.6), rh * 0.68);
        if (w * T.k > 110 && (row.i + Math.round(c.x * 50)) % 3 === 0) label(c.x + w / 2, row.y + rh / 2, CELL_NAME[c.ty], w);
        if (c.ty !== 'buf') hit(c.x, row.y, w, rh, c.ty);
      }
      rect(-1.3, row.y - px(1.2), 2.6, px(2.4), row.i % 2 ? '#9fb3d9' : '#c78b5a');
    }
    // the first wire layer, drawn faintly over the cells
    g.fillStyle = 'rgba(216,131,74,.35)';
    for (const row of rows) { const r = rng(5000 + row.i); for (let t = 1; t < 4; t++) { let x = -1.25; while (x < 1.25) { const len = 0.05 + r() * 0.3; if (r() > 0.4) g.fillRect(x, row.y + t * rh / 4 - rh * 0.05, len, rh * 0.1); x += len + 0.02; } } }
    label(-0.5, -rh * 2.5, 'Power rail', 0.3);
    if (target) { g.strokeStyle = 'rgba(255,210,90,.95)'; g.lineWidth = px(1.5); g.strokeRect(target.x, -rh / 2, target.n * gp, rh); }
  }

  // ---------- level 5 · wires above (frame 1 µm, units nm) ----------
  const LAYERS5 = [{ dir: 'x', p: 28, w: 14, h: 28, z: 90, from: -300 }, { dir: 'y', p: 40, w: 20, h: 36, z: 140, from: -180 }, { dir: 'x', p: 35, w: 18, h: 36, z: 200, from: -60 }, { dir: 'y', p: 80, w: 40, h: 70, z: 262, from: 60 }];
  const U5 = 1000, ZC5 = 150, E5 = 420;
  function dWires() {
    rect(-1.6, -1.6, 3.2, 3.2, '#0a1124');
    box(-E5, -E5, -50, 2 * E5, 2 * E5, 50, '#4f5d70', U5, ZC5);
    for (let y = -E5 + 10; y < E5; y += 28) box(-E5, y, 0, 2 * E5, 7, 40, '#8fa1bb', U5, ZC5);
    for (let x = -E5 + 20; x < E5; x += 51) { const on = onAt(x, 5); box(x, -E5, 0, 16, 2 * E5, 52, on ? '#ffd84d' : '#c9a33c', U5, ZC5); }
    isoHit(-E5, -E5, 0, E5 + LAYERS5[0].from, 2 * E5, 52, U5, ZC5, 'fets');
    LAYERS5.forEach((Ly, li) => {
      const r = rng(70 + li), below = li ? LAYERS5[li - 1].z + LAYERS5[li - 1].h : 52, vh = Ly.z - below;
      if (Ly.dir === 'x') for (let y = -E5; y < E5; y += Ly.p) { if (r() > 0.6) box(Ly.from + 30 + r() * (E5 - Ly.from - 60), y, below, Ly.w, Ly.w, vh, '#f2c26b', U5, ZC5); box(Ly.from, y, Ly.z, E5 - Ly.from, Ly.w, Ly.h, '#d8834a', U5, ZC5); }
      else for (let x = Ly.from; x < E5 - Ly.w; x += Ly.p) { if (r() > 0.5) box(x, -E5 + 40 + r() * (2 * E5 - 80), below, Ly.w, Ly.w, vh, '#f2c26b', U5, ZC5); box(x, -E5, Ly.z, Ly.w, 2 * E5, Ly.h, '#d8834a', U5, ZC5); }
      isoHit(Ly.from, -E5, Ly.z, (li < 3 ? LAYERS5[li + 1].from : E5) - Ly.from, 2 * E5, Ly.h, U5, ZC5, li < 2 ? 'm0' : 'mtop');
    });
    const [ax, ay] = ISO(-240, E5, 104, U5, ZC5); label(ax, ay + 0.03, 'Lowest wires · 28 nm apart', 0.3);
    const [bx, by] = ISO(240, -E5, 332, U5, ZC5); label(bx, by - 0.03, 'Thicker wires further up', 0.3);
    const [cx2, cy2] = ISO(-360, E5, 0, U5, ZC5); label(cx2, cy2 + 0.04, 'Transistors', 0.25);
  }
  const A5 = ISO(-360, 0, 40, U5, ZC5);

  // ---------- level 6 · a row of transistors (frame 250 nm) ----------
  const U6 = 320, ZC6 = 20, E6 = 200, FINS = [-182, -154, -126, -98, -70, -42, -14, 14, 42, 70, 98, 126, 154, 182], GATES = [-153, -102, -51, 0, 51, 102, 153];
  function dGates() {
    rect(-1.6, -1.6, 3.2, 3.2, '#0a1124');
    box(-E6, -E6, -30, 2 * E6, 2 * E6, 30, '#55657a', U6, ZC6);
    const fins = FINS.slice().sort((a, b) => a - b), xs = [-E6, ...GATES.map(x => x - 8), E6];
    const tk = ticks();
    for (let k = 0; k < xs.length - 1; k++) {
      const x0 = k ? GATES[k - 1] + 8 : -E6, x1 = xs[k + 1];
      for (const y of fins) box(x0, y - 3.5, 0, x1 - x0, 7, 38, '#9fb0c8', U6, ZC6);
      if (k > 0 && k % 2 === 0) box(x0 + 7, -E6, 0, Math.max(4, x1 - x0 - 14), 2 * E6, 44, '#aab3c0', U6, ZC6, 0.9);
      if (k < GATES.length) {
        const gx = GATES[k], on = S.seq ? onAt(k, 9) : (gx === 0 ? S.on : onAt(k, 9));
        box(gx - 8, -E6, 0, 16, 2 * E6, 50, on ? '#ffd84d' : '#c9a33c', U6, ZC6, 0.94);
        if (on) { g.fillStyle = '#7fd3ff'; for (const y of fins) { const p = (tk * 2 + y * 0.01) % 1, [ex, ey] = ISO(gx - 8 + p * 16, y, 39, U6, ZC6); g.beginPath(); g.arc(ex, ey, px(2.2), 0, 7); g.fill(); } }
        isoHit(gx - 8, -E6, 0, 16, 2 * E6, 50, U6, ZC6, 'gate');
      }
    }
    const [fx, fy] = ISO(-185, 126, 38, U6, ZC6); hit(fx - 0.04, fy - 0.03, 0.08, 0.06, 'fin'); label(fx, fy + 0.05, 'Fin', 0.1);
    const [gx2, gy2] = ISO(-102, 14, 56, U6, ZC6); label(gx2, gy2 - 0.02, 'Gate', 0.1);
    const [kx, ky] = ISO(-128, -150, 44, U6, ZC6); hit(kx - 0.03, ky - 0.03, 0.06, 0.06, 'contact');
  }
  const A6 = ISO(0, -14, 30, U6, ZC6);

  // ---------- level 7 · one transistor (frame 100 nm, units nm; one gate pitch long) ----------
  const U7 = 100, ZC7 = 26;
  function dFet() {
    rect(-1.6, -1.6, 3.2, 3.2, '#0a1124');
    const b = S.building ? S.build : 5, on = S.on, sheet = S.sheet && b === 5;
    const Bx = (x, y, z, w, d, h, c, a) => box(x, y, z, w, d, h, c, U7, ZC7, a);
    if (b < 3) {
      Bx(-36, -22, -12, 72, 44, 54, '#9fb0c8');
      if (b >= 1) Bx(-36, -22, 42, 72, 44, 3, '#c8475f');
      if (b === 2) {
        Bx(-36, -3, 42.2, 72, 6, 3, '#ffd0da');
        Bx(-36, -22, 76, 72, 19, 2.5, '#2a2f3a'); Bx(-36, 3, 76, 72, 19, 2.5, '#2a2f3a');
        const P = (x, y, z) => ISO(x, y, z, U7, ZC7), a0 = g.globalAlpha; g.globalAlpha = a0 * 0.4;
        poly([P(-36, 3, 76), P(36, 3, 76), P(36, 3, 45), P(-36, 3, 45)], '#fff3a0'); poly([P(36, -3, 76), P(36, 3, 76), P(36, 3, 45), P(36, -3, 45)], '#ffe066'); g.globalAlpha = a0;
      }
    } else {
      Bx(-36, -22, -12, 72, 44, 22, '#55657a');
      const chan = (x0, x1) => {
        if (!sheet) Bx(x0, -3, 10, x1 - x0, 6, 32, '#9fb0c8');
        else for (const z of [16, 26, 36]) Bx(x0, -10, z, x1 - x0, 20, 5, '#9fb0c8');
      };
      chan(-36, -8);
      if (b >= 5) { Bx(-36, -9, 10, 24, 18, 34, '#7ea6d8'); Bx(-31, -5, 44, 12, 10, 12, '#c0c6d0'); isoHit(-36, -9, 10, 24, 18, 34, U7, ZC7, 'source'); }
      if (b >= 4) { Bx(-8, -16, 10, 16, 32, 40, on ? '#ffd84d' : '#c9a33c', 0.72); isoHit(-8, -16, 10, 16, 32, 40, U7, ZC7, 'gate'); }
      chan(8, 36);
      if (b >= 5) { Bx(12, -9, 10, 24, 18, 34, '#7ea6d8'); Bx(19, -5, 44, 12, 10, 12, '#c0c6d0'); isoHit(12, -9, 10, 24, 18, 34, U7, ZC7, 'drain'); }
      if (b >= 5 && on) {
        const tk = ticks();
        for (let i = 0; i < 14; i++) {
          const p = (tk * 0.6 + i / 14) % 1, x = -26 + p * 52, z = sheet ? [18.5, 28.5, 38.5][i % 3] : 33 + (i % 4) * 2, y = ((i * 7) % 5 - 2) * (sheet ? 2 : 0.8);
          const [ex, ey] = ISO(x, y, z, U7, ZC7); glow(ex, ey, px(9), 'rgba(127,211,255,.9)');
        }
      }
      if (b >= 4) { const [cx3, cy3] = ISO(0, 0, 40, U7, ZC7); hit(cx3 - 0.04, cy3 - 0.04, 0.08, 0.08, sheet ? 'sheet' : 'channel'); }
      if (b >= 5) {
        const [sx2, sy2] = ISO(-24, 9, 10, U7, ZC7), [dx2, dy2] = ISO(24, 9, 10, U7, ZC7), [gx3, gy3] = ISO(0, -16, 52, U7, ZC7);
        label(sx2, sy2 + 0.04, 'Source', 0.1); label(dx2, dy2 + 0.04, 'Drain', 0.1); label(gx3, gy3 - 0.03, 'Gate', 0.1);
        const [bx2, by2] = ISO(0, 0, 62, U7, ZC7); labels.push({ x: sx(bx2), y: sy(by2) - 18, text: on ? '1' : '0', room: 0, cls: 'bit' + (on ? ' on' : ''), a: g.globalAlpha });
      }
    }
  }
  const A7 = ISO(0, 0, 38, U7, ZC7);

  // ---------- level 8 · silicon atoms (frame 3 nm, units nm) ----------
  let sprite = null;
  function atomSprite() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const t = c.getContext('2d');
    const gr = t.createRadialGradient(24, 22, 2, 32, 32, 30); gr.addColorStop(0, '#f4f8ff'); gr.addColorStop(0.35, '#a9bcd8'); gr.addColorStop(1, '#3f5170');
    t.fillStyle = gr; t.beginPath(); t.arc(32, 32, 30, 0, 7); t.fill(); return c;
  }
  const A_COL = 0.192, A_V = 0.543, DV = 0.1358, OX_Y = -0.62;
  function dAtoms() {
    if (!sprite) sprite = atomSprite();
    const u = 3, f = v => v / u;
    rect(-1.3, -1.3, 2.6, 2.6, '#0a1124');
    const pos = [], jig = calm() ? 0 : 0.006;
    for (let m = -17; m <= 17; m++) for (let n = -6; n <= 6; n++) {
      const x = m * A_COL, base = n * A_V + (m % 2 ? A_V / 2 : 0);
      for (const dv of [0, DV]) { const y = base + dv; if (y < OX_Y || y > 3.3) continue; pos.push([x + jig * Math.sin(time * 7 + m * 3 + n + dv * 9), y + jig * Math.cos(time * 6 + m + n * 2 + dv * 7), m, n, dv]); }
    }
    const at = new Map(pos.map(p => [p[2] + ',' + p[3] + ',' + p[4], p]));
    g.strokeStyle = '#7f93b3'; g.lineWidth = f(0.035);
    g.beginPath();
    for (const p of pos) {
      const [x, y, m, n, dv] = p;
      if (dv === 0) { const q = at.get(m + ',' + n + ',' + DV); if (q) { g.moveTo(f(x), f(y)); g.lineTo(f(q[0]), f(q[1])); } }
      else for (const dm of [-1, 1]) { const nn = m % 2 ? n + 1 : n, q = at.get((m + dm) + ',' + (m % 2 ? nn : n) + ',0'); if (q && q[1] > y) { g.moveTo(f(x), f(y)); g.lineTo(f(q[0]), f(q[1])); } }
    }
    g.stroke();
    const r = f(0.075);
    for (const [x, y] of pos) g.drawImage(sprite, f(x) - r, f(y) - r, 2 * r, 2 * r);
    // insulator above the channel
    const rr = rng(3);
    rect(-1.3, -1.3, 2.6, 1.3 + f(OX_Y) - f(0.08), 'rgba(40,52,78,.9)');
    for (let i = 0; i < 70; i++) { const x = -1.2 + rr() * 2.4, y = -1.25 + rr() * (1.25 + f(OX_Y) - f(0.2)); g.globalAlpha *= 0.7; g.drawImage(sprite, x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8); g.globalAlpha /= 0.7; }
    hit(-1.3, -1.3, 2.6, 1.3 + f(OX_Y) - f(0.08), 'oxide'); label(0, f(OX_Y) - f(0.35), 'Insulator under the gate', 0.6);
    if (S.on) { const tk = ticks(); for (let i = 0; i < 9; i++) { const p = (tk * 0.5 + i / 9) % 1, x = -1.2 + p * 2.4, y = f(OX_Y + 0.25 + (i % 3) * 0.14); glow(x, y, f(0.09), 'rgba(127,211,255,.85)'); } }
    hit(-1.3, f(OX_Y), 2.6, 2.6, 'atom');
    // a diagonal bond lies flat in this view, so it shows its true length
    const p1 = at.get('0,0,' + DV), p2 = at.get('1,0,0');
    if (p1 && p2) { g.strokeStyle = '#ffc24a'; g.lineWidth = f(0.05); g.beginPath(); g.moveTo(f(p1[0]), f(p1[1])); g.lineTo(f(p2[0]), f(p2[1])); g.stroke(); label(f((p1[0] + p2[0]) / 2) + 0.1, f((p1[1] + p2[1]) / 2), '0.235 nm', 0.2); }
    label(f(-0.96), f(0.6), 'Silicon atom', 0.2);
  }

  const DRAW = [dModule, dDie, dSm, dBlock, dCells, dWires, dGates, dFet, dAtoms];
  const ANCHOR = [[0, 0], D1.anchor, D2.anchor, [0, 0], [0, 0], A5, A6, A7, [0, 0]];

  // ---------- camera ----------
  function alphaOf(j, z) { return j === 0 ? 1 : smooth((MID[j - 1] + BAND - z) / (2 * BAND)); }
  function panOf(i, z) { if (i >= N - 1 || z >= ZS[i]) return [0, 0]; const f = smooth((ZS[i] - z) / (ZS[i] - MID[i] - BAND)); return [ANCHOR[i][0] * f, ANCHOR[i][1] * f]; }
  const cover = () => Math.hypot(W, H) / 2 / D * 1.02;
  function frameAt(z) {
    let base = 0;
    for (let j = 1; j < N; j++) if (alphaOf(j, z) >= 1 && Math.pow(10, ZS[j] - z) >= cover()) base = j;
    const out = []; let ox, oy;
    for (let j = base; j < N; j++) {
      const a = alphaOf(j, z), ring = j > base ? smooth((MID[j - 1] + BAND + 0.25 - z) / 0.25) : 0;
      if (j > base && ring <= 0) break;
      const k = D * Math.pow(10, ZS[j] - z), [px0, py0] = panOf(j, z);
      if (j === base) { ox = W / 2 - px0 * k; oy = H / 2 - py0 * k; }
      else { const P = out.at(-1); ox = P.ox + ANCHOR[j - 1][0] * P.k - px0 * k; oy = P.oy + ANCHOR[j - 1][1] * P.k - py0 * k; }
      const P = out.at(-1), lx = P ? P.ox + ANCHOR[j - 1][0] * P.k : W / 2, ly = P ? P.oy + ANCHOR[j - 1][1] * P.k : H / 2;
      out.push({ j, k, ox, oy, lx, ly, a: j === base ? 1 : a, ring });
      if (a <= 0) break;
    }
    return out;
  }
  const nearest = z => ZS.reduce((b, v, i) => Math.abs(v - z) < Math.abs(ZS[b] - z) ? i : b, 0);

  // ---------- frame ----------
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1;
    g.fillStyle = '#0a1124'; g.fillRect(0, 0, W, H);
    hits = []; labels = [];
    const fr = frameAt(S.z);
    for (const f of fr) {
      T = { k: f.k, ox: f.ox, oy: f.oy, lv: f.j };
      const R = f.k * cover();                               // lens radius: covers the stage once the level is at its own zoom
      g.save();
      if (f.j !== fr[0].j) { g.beginPath(); g.arc(f.lx, f.ly, R, 0, 7); g.clip(); }
      g.globalAlpha = f.a;
      if (f.a >= 0.6 && f.j !== fr[0].j) {                  // the lens hides the level above: drop its labels and tap targets inside it
        const outside = o => Math.hypot(o.x + (o.w || 0) / 2 - f.lx, o.y + (o.h || 0) / 2 - f.ly) > R;
        labels = labels.filter(outside); hits = hits.filter(outside);
      }
      if (f.a > 0) { const n0 = labels.length, h0 = hits.length; g.setTransform(dpr * f.k, 0, 0, dpr * f.k, dpr * f.ox, dpr * f.oy); DRAW[f.j](); if (f.a < 0.6) { labels.length = n0; hits.length = h0; } else if (f.j !== fr[0].j) { labels.splice(n0).forEach(l => { if (Math.hypot(l.x - f.lx, l.y - f.ly) < R * 0.92) labels.push(l); }); hits.push(...hits.splice(h0).map(h => ({ ...h, lens: [f.lx, f.ly, R] }))); } }
      g.restore();
      if (f.j !== fr[0].j && f.ring > 0) {
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = f.ring * (1 - f.a * 0.6);
        g.strokeStyle = '#ffd36b'; g.lineWidth = 2.5; g.shadowColor = '#ffb020'; g.shadowBlur = 16;
        g.beginPath(); g.arc(f.lx, f.ly, R, 0, 7); g.stroke(); g.shadowBlur = 0; g.globalAlpha = 1;
      }
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1;
    overlays(fr);
    drawLabels();
    hud();
  }

  // Arabic: keep "0.235 nm" or "64 KB" in reading order inside right-to-left text
  const bidi = t => I18N.lang === 'ar' ? t.replace(/\d[\d.,]*\s?(?:nm|mm²|mm|KB|MB|W|µm)/g, m => '\u2066' + m + '\u2069') : t;
  function drawLabels() {
    g.font = '600 12px InterVar, Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const l of labels) {
      if (l.cls.startsWith('bit')) { g.globalAlpha = l.a; g.font = '800 26px InterVar, Inter, system-ui, sans-serif'; g.fillStyle = l.cls.includes('on') ? '#ffd84d' : '#9fb0c8'; g.shadowColor = '#000'; g.shadowBlur = 8; g.fillText(l.text, l.x, l.y); g.shadowBlur = 0; g.font = '600 12px InterVar, Inter, system-ui, sans-serif'; continue; }
      const w = g.measureText(l.text).width;
      if (l.room && w > l.room * 1.6 && l.room < 60) continue;
      if (l.x - w / 2 < 6 || l.x + w / 2 > W - 6 || l.y < 44 || l.y > H - 30) continue;   // whole label on screen, clear of the badges and scale bar
      g.globalAlpha = l.a;
      g.fillStyle = 'rgba(6,10,22,.72)'; const bw = w + 12; g.beginPath(); g.roundRect(l.x - bw / 2, l.y - 10, bw, 20, 6); g.fill();
      g.fillStyle = '#eef3ff'; g.fillText(l.text, l.x, l.y + 0.5);
    }
    g.globalAlpha = 1;
  }

  function overlays(fr) {
    const mpp = Math.pow(10, S.z) / D;                     // metres per CSS pixel
    if (S.cmp) for (const [size, text, kind] of CMP) {
      const d = size / mpp, lo = 12, hi = D * 0.4; if (d < lo || d > hi) continue;   // shown only while it is a small yardstick
      const fade = clamp((d - lo) / 16) * clamp((hi - d) / (hi * 0.35));
      g.globalAlpha = fade * 0.8;
      const x = W - Math.max(d / 2, 40) - 80, y = H * 0.58;   // clear of the zoom buttons on the right
      if (kind === 'hair') { g.fillStyle = 'rgba(120,80,40,.6)'; g.fillRect(x - d / 2, 0, d, H); g.strokeStyle = 'rgba(200,150,100,.8)'; g.lineWidth = 1.5; g.strokeRect(x - d / 2, -2, d, H + 4); }
      if (kind === 'cell') { const gr = g.createRadialGradient(x, y, d * 0.1, x, y, d / 2); gr.addColorStop(0, 'rgba(150,20,30,.55)'); gr.addColorStop(0.6, 'rgba(200,40,50,.75)'); gr.addColorStop(1, 'rgba(230,70,70,.85)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, d / 2, 0, 7); g.fill(); }
      if (kind === 'virus') { g.strokeStyle = 'rgba(120,230,150,.9)'; g.lineWidth = Math.max(1, d / 40); g.fillStyle = 'rgba(60,170,100,.5)'; g.beginPath(); g.arc(x, y, d * 0.38, 0, 7); g.fill(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(a) * d * 0.38, y + Math.sin(a) * d * 0.38); g.lineTo(x + Math.cos(a) * d * 0.5, y + Math.sin(a) * d * 0.5); g.stroke(); } }
      if (kind === 'dna') { g.lineWidth = Math.max(1.5, d / 8); for (const ph of [0, Math.PI]) { g.strokeStyle = ph ? 'rgba(255,140,200,.85)' : 'rgba(140,200,255,.85)'; g.beginPath(); for (let yy = 0; yy <= H; yy += 3) { const xx = x + Math.sin(yy / (d * 1.7) + ph) * d / 2; yy ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } }
      const ly = kind === 'hair' || kind === 'dna' ? H * 0.5 : y + d / 2 + 16;
      g.font = '600 12px InterVar, Inter, system-ui, sans-serif'; g.textAlign = 'center'; const t = bidi(tr(text)), w = g.measureText(t).width + 12;
      g.fillStyle = 'rgba(6,10,22,.78)'; g.beginPath(); g.roundRect(clamp(x - w / 2, 4, W - w - 4), ly - 10, w, 20, 6); g.fill(); g.fillStyle = '#ffe3c2'; g.fillText(t, clamp(x, w / 2 + 4, W - w / 2 - 4), ly + 0.5);
      g.globalAlpha = 1;
    }
    if (S.then) {
      const side = Math.sqrt(1 / OLD_DENS) * 1e-3 / mpp;     // average room per transistor in 1971, in px
      if (side > 8 && side < W * 6) {
        const x = W * 0.3, y = H * 0.5;
        g.globalAlpha = clamp((side - 8) / 20);
        g.fillStyle = 'rgba(255,190,80,.13)'; g.fillRect(x - side / 2, y - side / 2, side, side);
        g.setLineDash([7, 5]); g.strokeStyle = '#ffbe50'; g.lineWidth = 2; g.strokeRect(x - side / 2, y - side / 2, side, side); g.setLineDash([]);
        const t1 = tr('1971: room for one transistor'), t2 = tr('Today: about {0} fit in the same space').replace('{0}', fmtInt(Math.round(DENS / OLD_DENS / 10000) * 10000));
        g.font = '700 12.5px InterVar, Inter, system-ui, sans-serif'; g.textAlign = 'center';
        const ty = clamp(y - side / 2 - 26, 16, H - 50);
        for (const [i, t] of [t1, t2].entries()) { const w = g.measureText(t).width + 14, cx3 = clamp(x, w / 2 + 6, W - w / 2 - 6); g.fillStyle = 'rgba(6,10,22,.82)'; g.beginPath(); g.roundRect(cx3 - w / 2, ty + i * 24 - 10, w, 21, 6); g.fill(); g.fillStyle = i ? '#fff' : '#ffbe50'; g.fillText(t, cx3, ty + i * 24 + 0.5); }
        g.globalAlpha = 1;
      }
    }
    if (S.seq) packet(fr);
  }
  const fmtInt = n => n.toLocaleString('en-US');

  // ---------- follow one word ----------
  const SEQ = [
    { lv: 1, dur: 5, a: 'Your word', b: 'becomes a list of numbers. The weights it needs stream in from the HBM stacks.' },
    { lv: 2, dur: 5, b: 'Inside one SM, the numbers wait in the register file next to a tensor core.' },
    { lv: 4, dur: 4.5, b: 'The tensor core multiplies and adds them in its logic cells.' },
    { lv: 6, dur: 4.5, b: 'Every step flips transistors on and off.' },
    { lv: 7, dur: 5, b: 'One flip: charge on the gate lets electrons flow. That is a 1.' },
    { lv: 1, dur: 5, b: 'This happens in billions of transistors at once, about two billion times a second.' }
  ];
  function startSeq() {
    try { word = sessionStorage.getItem('q2c-word') || (I18N.lang === 'ar' ? 'السماء' : 'sky'); } catch (e) {}
    stopModes(); hideHint(); S.seq = { i: 0, t: 0 }; S.zT = ZS[SEQ[0].lv]; seqCaption();
  }
  function seqCaption() {
    const st = SEQ[S.seq.i], el = $('#zm-cap');
    el.hidden = false;
    el.innerHTML = `<b class="k">${S.seq.i + 1}/${SEQ.length}</b> ${st.a ? `<span>${st.a}</span> <b class="word" translate="no">“${word.replace(/[<&]/g, '')}”</b> ` : ''}<span>${st.b}</span>`;
  }
  function seqStep(dt) {
    const st = SEQ[S.seq.i]; S.seq.t += dt;
    if (st.lv === 7) S.on = S.seq.t > 1.2;
    if (S.seq.t > st.dur) {
      S.seq.i++; S.seq.t = 0;
      if (S.seq.i >= SEQ.length) { S.seq = null; $('#zm-cap').hidden = true; S.on = false; return syncUi(); }
      S.zT = ZS[SEQ[S.seq.i].lv]; seqCaption();
    }
  }
  function packet(fr) {
    const st = SEQ[S.seq.i], f = fr.find(o => o.j === st.lv && o.a > 0.8); if (!f || (st.lv !== 1 && st.lv !== 2)) return;
    const p = clamp((S.seq.t - 0.8) / (st.dur - 1.6));
    let pts;
    if (st.lv === 1) { const [ax, ay] = D1.anchor; pts = [[D1.half + 0.02, MM.hy[0] / 34], [D1.l2, MM.hy[0] / 34], [D1.l2 + 0.01, ay], [ax, ay]]; }
    else { const b = D2.blocks[1]; pts = [[b.x + 0.1, 0.23], [b.x + 0.1, b.y + 0.06], [D2.anchor[0], D2.anchor[1]]]; }
    const seg = pts.length - 1, q = p * seg, i = Math.min(seg - 1, Math.floor(q)), r = q - i;
    const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r;
    const X = f.ox + x * f.k, Y = f.oy + y * f.k;
    g.globalAlpha = 1; glow(X, Y, 26, 'rgba(255,200,80,.85)');
    g.font = '700 13px InterVar, Inter, system-ui, sans-serif'; g.textAlign = 'center'; const w = g.measureText(word).width + 16;
    g.fillStyle = '#ffc24a'; g.beginPath(); g.roundRect(X - w / 2, Y - 34, w, 22, 7); g.fill(); g.fillStyle = '#1b1300'; g.fillText(word, X, Y - 22.5);
  }

  // ---------- heads-up display ----------
  function nice(m) { const e = Math.floor(Math.log10(m)), b = m / 10 ** e, n = b >= 5 ? 5 : b >= 2 ? 2 : 1; return n * 10 ** e; }
  function unit(m) {
    const U = [[1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
    for (const [f, u] of U) if (m >= f * 0.999) { const v = m / f; return (v >= 1 ? Math.round(v) : +v.toFixed(1)) + ' ' + u; }
    return +(m / 1e-9).toFixed(1) + ' nm';
  }
  function countText() {
    const vw = Math.pow(10, S.z) * W / D, vh = Math.pow(10, S.z) * H / D;
    if (vw < 4e-8) return tr('About {0} silicon atoms across').replace('{0}', Math.round(vw / 0.271e-9));
    const area = Math.min(vw, DIE_MM * 1e-3) * Math.min(vh, DIE_MM * 1e-3) * 1e6, n = Math.min(80e9, DENS * area);
    const sig = v => +v.toPrecision(2);
    if (n >= 1e9) return tr('About {0} billion transistors here').replace('{0}', sig(n / 1e9));
    if (n >= 1e6) return tr('About {0} million transistors here').replace('{0}', sig(n / 1e6));
    if (n >= 1) return tr('About {0} transistors here').replace('{0}', fmtInt(sig(n)));
    return tr('Less than one transistor here');
  }
  let hudCache = '';
  function hud() {
    const vw = Math.pow(10, S.z), len = nice(vw * 0.3), bar = len / vw * D, lv = nearest(S.z);
    const key = [lv, len, countText(), Math.round(bar)].join('|');
    if (key === hudCache) return; hudCache = key;
    $('#zm-scale').innerHTML = `<i style="width:${bar.toFixed(0)}px"></i><span translate="no" dir="ltr">${unit(len)}</span>`;
    $('#zm-count').textContent = countText();
    if (lv !== lastLv) {
      lastLv = lv; $('#zm-lv').textContent = L[lv].name;
      $$('#zm-levels button').forEach((b, i) => b.setAttribute('aria-pressed', i === lv));
      if (!S.card) showCard(null);
      try { history.replaceState(null, '', '#zoom/' + L[lv].id); } catch (e) {}
      $('#zm-build').hidden = !(S.building && lv === 7);
      $('#zm-fet').hidden = lv !== 7;
    }
    const sl = $('#zm-range'); if (document.activeElement !== sl) sl.value = (-S.z).toFixed(2);
  }

  // ---------- card ----------
  function showCard(key) {
    S.card = key;
    const lv = L[lastLv < 0 ? 0 : lastLv], C = key ? CARDS[key] : null, el = $('#zm-card');
    const title = C ? C[0] : lv.name, text = C ? C[1] : lv.text, links = C ? C[2] : lv.go;
    const dive = C && C[3] != null ? `<button class="btn" data-zlv="${C[3]}">${icon('zoom-in', 16)} Zoom in here</button>` : '';
    const act = key === 'gate' && lastLv === 7 ? `<button class="btn" data-zact="switch">${icon('zap', 16)} ${S.on ? 'Switch it off' : 'Switch it on'}</button>` : '';
    el.innerHTML = `<span class="tag">${icon('scan-search', 15)} ${C ? lv.name : 'You are here'}</span><h2>${title}</h2><p>${text}</p>
      <div class="chips">${dive}${act}${links.map(([h, t]) => `<button class="chip" data-go="${h}">${icon('arrow-right', 15)} ${t}</button>`).join('')}${key ? `<button class="chip" data-zact="close">${icon('x', 15)} Back to this level</button>` : ''}</div>`;
  }

  // ---------- modes ----------
  function stopModes() { S.drift = false; if (S.seq) { S.seq = null; $('#zm-cap').hidden = true; } syncUi(); }
  function toggleSwitch() {
    S.on = !S.on; if (navigator.vibrate) navigator.vibrate(S.on ? [18, 40, 18] : 12);
    if (S.card === 'gate') showCard('gate'); syncUi();
  }
  function setBuild(b) {
    S.build = clamp(b, 0, 5); S.building = true;
    const [t, x] = BUILD[S.build];
    $('#zm-build').hidden = false;
    $('#zm-bstep').innerHTML = `<b>${S.build + 1}/6 · ${t}</b><span>${x}</span>`;
  }
  function syncUi() {
    const set = (id, on) => { const b = $('#' + id); if (b) b.setAttribute('aria-pressed', !!on); };
    set('zt-follow', S.seq); set('zt-switch', S.on); set('zt-build', S.building); set('zt-then', S.then); set('zt-cmp', S.cmp); set('zt-heat', S.heat); set('zt-drift', S.drift);
    const sh = $('#zm-fet'); if (sh) $$('button', sh).forEach(b => b.setAttribute('aria-pressed', (b.dataset.sheet === '1') === S.sheet));
    $('#zm-heatkey').hidden = !S.heat;
  }
  function clockText() {
    const slow = S.tick * CLOCK, v = slow >= 1e9 ? tr('{0} billion').replace('{0}', +(slow / 1e9).toPrecision(2)) : tr('{0} million').replace('{0}', +(slow / 1e6).toPrecision(2));
    $('#zm-clk').innerHTML = `${tr('One tick every {0} s here.').replace('{0}', S.tick.toFixed(2))} ${tr('The real chip ticks about every 0.5 ns, so this is {x} times slower.').replace('{x}', `<b>${v}</b>`)}`;
  }

  // ---------- input ----------
  const fly = z => { S.zT = clamp(z, Z_MIN, Z_MAX); tip(null); };
  const hideHint = () => { S.hint = false; const h = $('#zm-hint'); if (h) h.hidden = true; };
  // a tool below the stage was used: bring the stage back into view
  const toStage = () => { const r = wrap.getBoundingClientRect(), head = 70; if (r.top < head || r.bottom > innerHeight) wrap.scrollIntoView({ block: innerHeight - head > r.height ? 'center' : 'start', behavior: calm() ? 'auto' : 'smooth' }); };
  const user = () => { if (S.drift || S.seq) stopModes(); if (S.hint) hideHint(); };
  function hitAt(x, y) {
    for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h && (!h.lens || Math.hypot(x - h.lens[0], y - h.lens[1]) < h.lens[2])) return h; }
    return null;
  }
  function bind() {
    const ptrs = new Map(); let pinch = 0, down = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('wheel', e => { e.preventDefault(); user(); fly(S.zT + clamp(e.deltaY, -120, 120) * 0.0022); }, { passive: false });
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, pos(e)); down = { p: pos(e), t: performance.now(), moved: 0 }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener('pointermove', e => {
      const p = pos(e);
      if (ptrs.has(e.pointerId)) {
        const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, p);
        if (down) down.moved += Math.abs(p[0] - prev[0]) + Math.abs(p[1] - prev[1]);
        if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { user(); fly(S.zT - Math.log10(d / pinch)); S.z = S.zT; } pinch = d; }
        else if (down && down.moved > 6) { user(); fly(S.zT + (p[1] - prev[1]) * 0.006); S.z += (p[1] - prev[1]) * 0.006; }
        tip(null); return;
      }
      const h = hitAt(...p); tip(h, p); cv.style.cursor = h ? 'pointer' : 'grab';
    });
    const up = e => {
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0;
      if (down && down.moved < 8 && performance.now() - down.t < 500 && !ptrs.size) {
        const h = hitAt(...pos(e));
        if (h) { user(); if (h.key === 'gate' && h.lv === 7) toggleSwitch(); showCard(h.key); if (innerWidth < 820) $('#zm-card').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      }
      if (!ptrs.size) down = null;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => tip(null));
    cv.addEventListener('dblclick', () => { user(); fly(ZS[Math.min(N - 1, nearest(S.zT) + 1)]); });
    cv.addEventListener('keydown', e => {
      const k = { '+': -0.25, '=': -0.25, ArrowUp: -0.25, '-': 0.25, ArrowDown: 0.25 }[e.key];
      if (k) { e.preventDefault(); user(); fly(S.zT + k); }
      if (e.key === 'PageDown') { e.preventDefault(); user(); fly(ZS[Math.min(N - 1, nearest(S.zT) + 1)]); }
      if (e.key === 'PageUp') { e.preventDefault(); user(); fly(ZS[Math.max(0, nearest(S.zT) - 1)]); }
    });
  }
  function tip(h, p) {
    const el = $('#zm-tip'); if (!el) return;
    if (!h || !CARDS[h.key]) { el.hidden = true; return; }
    el.hidden = false; el.textContent = tr(CARDS[h.key][0]);
    el.style.left = clamp(p[0] + 14, 4, W - el.offsetWidth - 4) + 'px'; el.style.top = clamp(p[1] - 34, 4, H - 30) + 'px';
  }

  // ---------- page ----------
  function render(main, args) {
    stop();
    main.innerHTML = `<div class="pg zm-pg" data-pg="zoom">
      <section class="pg-hero"><span class="tag caps">${icon('zoom-in', 15)} Zoom</span><h1>Zoom into the chip</h1><p>From the whole GPU module down to single silicon atoms: one zoom, nine levels, about eight times smaller than a millionth at the end. Scroll, pinch or drag up to go deeper. Tap anything to learn what it is.</p></section>
      <div class="zm-stage">
        <canvas tabindex="0" aria-label="Zoom view. Use plus and minus, or page up and page down, to change level."></canvas>
        <div class="zm-top"><span class="zm-lv" id="zm-lv"></span><span class="zm-ill">${icon('info', 14)} Illustrative drawing · real scale</span><span class="zm-count" id="zm-count" aria-live="polite"></span></div>
        <div class="zm-scale" id="zm-scale"></div>
        <div class="zm-zoom" role="group" aria-label="Zoom"><button data-zstep="-1" aria-label="Zoom in">${icon('plus', 18)}</button><button data-zstep="1" aria-label="Zoom out">${icon('minus', 18)}</button><button data-zlv="0" aria-label="Whole module">${icon('scan', 18)}</button></div>
        <div class="zm-hint" id="zm-hint">${icon('mouse-pointer-click', 16)} Scroll, pinch or drag up to zoom in</div>
        <div class="zm-cap" id="zm-cap" aria-live="polite" hidden></div>
        <div class="zm-tip" id="zm-tip" hidden></div>
        <div class="zm-fet seg" id="zm-fet" role="group" aria-label="Transistor type" hidden><button data-sheet="0" aria-pressed="true">FinFET · in the H100</button><button data-sheet="1" aria-pressed="false">Nanosheet · 2 nm chips</button></div>
        <div class="zm-build" id="zm-build" hidden><div id="zm-bstep" aria-live="polite"></div><div class="zm-bbtn"><button data-zb="-1" aria-label="Previous step">${icon('chevron-left', 18)}</button><button data-zb="play" aria-label="Play the steps">${icon('play', 18)}</button><button data-zb="1" aria-label="Next step">${icon('chevron-right', 18)}</button><button data-zb="done" aria-label="Done">${icon('x', 18)}</button></div></div>
        <div class="zm-heatkey" id="zm-heatkey" hidden><i></i><span>cooler</span><span>hotter</span></div>
      </div>
      <div class="zm-levels" id="zm-levels" role="group" aria-label="Levels">${L.map((l, i) => `<button data-zlv="${i}" aria-pressed="false"><b>${i + 1}</b>${l.name}</button>`).join('')}</div>
      <input type="range" id="zm-range" class="zm-range" min="${(-Z_MAX).toFixed(2)}" max="${(-Z_MIN).toFixed(2)}" step="0.01" aria-label="Zoom level">
      <div class="zm-tools" role="group" aria-label="Things to try">
        <button class="chip" id="zt-follow" data-zact="follow">${icon('route', 16)} Follow one word</button>
        <button class="chip" id="zt-switch" data-zact="switchgo">${icon('zap', 16)} Switch a transistor</button>
        <button class="chip" id="zt-build" data-zact="build">${icon('wrench', 16)} Build the transistor</button>
        <button class="chip" id="zt-then" data-zact="then">${icon('history', 16)} Then and now</button>
        <button class="chip" id="zt-cmp" data-zact="cmp">${icon('scan', 16)} Compare sizes</button>
        <button class="chip" id="zt-heat" data-zact="heat">${icon('flame', 16)} Heat</button>
        <button class="chip" id="zt-drift" data-zact="drift">${icon('plane-takeoff', 16)} Drift</button>
      </div>
      <div class="zm-clock"><label for="zm-tick">${icon('clock', 16)} Clock speed</label><input type="range" id="zm-tick" min="0" max="100" value="55" aria-label="Clock speed"><p id="zm-clk" translate="no"></p></div>
      <section class="pg-two zm-low"><div class="pg-card" id="zm-card" aria-live="polite"></div>
        <div><details class="more" open><summary>${icon('lightbulb', 18)} How to read it ${icon('chevron-right', 16, 'chev')}</summary>
          <ul class="zm-how"><li><b>Zoom</b> with the scroll wheel, a pinch, by dragging up or down, with the + and − buttons, or by picking a level. A glowing ring shows where the next level opens.</li>
          <li><b>The drawings are simplified.</b> Real chip layouts are secret and far more varied. What is real is the scale: the scale bar, the sizes in the cards and the counts.</li>
          <li>The H100’s exact cell rows and wire spacing are not public. The row height (210 nm), gate spacing (51 nm) and tightest wire spacing (28 nm) shown are typical of TSMC’s 5 nm-class processes, the family the H100’s 4N process comes from.</li>
          <li>The transistor count is the chip’s average: 80 billion on 814 mm², about 98 million per mm². Dense logic packs more; wiring and memory less.</li>
          <li>Heat colours sketch where heat is made, not a measurement. The clock is slowed down so you can see each tick.</li></ul></details>
          <div class="chips" style="margin-top:14px"><button class="chip" data-go="layers/cool">${icon('thermometer', 16)} How the heat is removed</button><button class="chip" data-open="prompt">${icon('zap', 16)} Run a prompt</button></div></div></section>
      ${srcBlock('hopper h100 n5pitch tsmc2nm tpuh100 silicon tcount chrono epa nanowerk')}</div>`;
    wrap = $('.zm-stage', main); cv = $('canvas', wrap); g = cv.getContext('2d');
    const pg = $('.zm-pg', main);
    pg.addEventListener('click', onClick);
    $('#zm-range', pg).addEventListener('input', e => { user(); fly(-+e.target.value); });
    $('#zm-tick', pg).addEventListener('input', e => { S.tick = 0.15 * Math.pow(20, +e.target.value / 100); clockText(); });
    S.tick = 0.15 * Math.pow(20, 0.55); clockText();
    bind();
    new ResizeObserver(resize).observe(wrap); resize();
    lastLv = -1; hudCache = ''; S.card = null; S.building = false; S.seq = null; S.drift = false;
    const i = L.findIndex(l => l.id === args[0]);
    if (i >= 0) { S.z = S.zT = ZS[i]; }
    else { S.z = S.zT = ZS[0]; }
    syncUi();
    if (args[0] === 'follow') startSeq();
    last = performance.now(); raf = requestAnimationFrame(frame);
    document.title = `Zoom into the chip · ${SITE}`;
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.zlv != null) { user(); fly(ZS[+b.dataset.zlv]); if (S.card && b.closest('#zm-card')) S.card = null; }
    if (b.dataset.zstep) { user(); fly(ZS[clamp(nearest(S.zT) - +b.dataset.zstep, 0, N - 1)]); }
    if (b.dataset.sheet) { S.sheet = b.dataset.sheet === '1'; if (S.sheet) S.building = false, $('#zm-build').hidden = true; syncUi(); showCard(S.sheet ? 'sheet' : null); }
    if (b.dataset.zb) {
      clearInterval(buildTimer); buildTimer = 0;
      if (b.dataset.zb === 'done') { S.building = false; $('#zm-build').hidden = true; syncUi(); return; }
      if (b.dataset.zb === 'play') { setBuild(0); buildTimer = setInterval(() => { if (S.build >= 5) { clearInterval(buildTimer); buildTimer = 0; return; } setBuild(S.build + 1); }, calm() ? 3000 : 2200); }
      else setBuild(S.build + +b.dataset.zb);
    }
    const a = b.dataset.zact; if (!a) return;
    if (b.closest('.zm-tools')) { hideHint(); toStage(); }
    if (a === 'close') { S.card = null; showCard(null); }
    if (a === 'switch') toggleSwitch();
    if (a === 'switchgo') { user(); if (nearest(S.zT) !== 7) fly(ZS[7]); toggleSwitch(); S.building = false; $('#zm-build').hidden = true; showCard('gate'); }
    if (a === 'follow') { if (S.seq) stopModes(); else startSeq(); syncUi(); }
    if (a === 'build') { user(); S.sheet = false; fly(ZS[7]); if (S.building) { S.building = false; $('#zm-build').hidden = true; } else setBuild(0); syncUi(); }
    if (a === 'then') { S.then = !S.then; if (S.then) { user(); fly(Math.log10(300e-6)); } syncUi(); }
    if (a === 'cmp') { S.cmp = !S.cmp; syncUi(); }
    if (a === 'heat') { S.heat = !S.heat; if (S.heat && nearest(S.zT) > 2) { user(); fly(ZS[1]); } syncUi(); }
    if (a === 'drift') { if (S.drift) S.drift = false; else { if (S.seq) stopModes(); S.drift = true; S.driftP = (S.z - Z_MAX) / (Z_MIN - Z_MAX) / 2; } syncUi(); }
  }
  function resize() {
    if (!wrap) return;
    dpr = Math.min(2, devicePixelRatio || 1); W = wrap.clientWidth; H = wrap.clientHeight; D = Math.min(W, H);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); hudCache = '';
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!cv || !cv.isConnected) return stop();
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (document.hidden) return;
    time += dt; S.clk += dt / S.tick;
    if (S.drift) { S.driftP += dt / 70; const p = 0.5 - 0.5 * Math.cos(S.driftP * 2 * Math.PI); S.zT = Z_MAX - 0.05 + (Z_MIN + 0.1 - Z_MAX) * p; }
    if (S.seq) seqStep(dt);
    const d = S.zT - S.z, step = Math.sign(d) * Math.min(Math.abs(d), Math.max(Math.abs(d) * Math.min(1, dt * 5), 0), dt * (S.seq || S.drift ? 1.6 : 4));
    S.z = clamp(S.z + step, Z_MIN, Z_MAX);
    draw();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; clearInterval(buildTimer); buildTimer = 0; }
  return { render, stop };
})();
