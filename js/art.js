// Isometric SVG illustrations, drawn in code.
const Art = (() => {
  const C = 0.866, S = 0.5;
  let uid = 0;
  const P = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
  const pts = a => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;

  // Shades a hex colour by factor f (<1 darker, >1 lighter).
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
    return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
  }

  // Axis-aligned box: x,y footprint corner, z base, w (x), d (y), h (height).
  function box(x, y, z, w, d, h, color, o = {}) {
    const top = o.top || color, left = o.left || shade(color, 0.72), right = o.right || shade(color, 0.55);
    const st = o.stroke ? `stroke="${o.stroke}" stroke-width="${o.sw || 0.6}" stroke-linejoin="round"` : '';
    return poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], left, st) +
      poly([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], right, st) +
      poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top, st);
  }
  const line = (a, b, stroke, sw = 0.5, extra = '') => { const [x1, y1] = a, [x2, y2] = b; return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`; };
  // Ellipse on the top plane (a circle seen in isometric view).
  const disc = (x, y, z, r, fill, extra = '') => { const [cx, cy] = P(x, y, z); return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(r * 1.22).toFixed(1)}" ry="${(r * 0.71).toFixed(1)}" fill="${fill}" ${extra}/>`; };

  // ---------- GPU module parts ----------
  const COL = { board: '#1d6a52', sub: '#2b7d66', frame: '#cfd6de', inter: '#b77440', die: '#2c5bd0', hbm: '#2a2e35', vrm: '#22262c', gold: '#d9a641' };

  function board() {
    let s = box(0, 0, 0, 220, 220, 5, COL.board, { top: 'url(#gBoard)' });
    // copper traces fanning out
    for (let i = 0; i < 14; i++) s += line(P(40 + i * 10, 34, 5), P(40 + i * 10, 52, 5), '#3f9a78', 0.7);
    // power stages + inductors along two edges
    for (let i = 0; i < 12; i++) { s += box(8, 30 + i * 14, 5, 12, 10, 5, COL.vrm, { top: '#3a3f47' }); s += box(24, 31 + i * 14, 5, 7, 8, 3, '#111', { top: '#2c3036' }); }
    for (let i = 0; i < 12; i++) { s += box(30 + i * 14, 200, 5, 10, 12, 5, COL.vrm, { top: '#3a3f47' }); s += box(31 + i * 14, 190, 5, 8, 7, 3, '#111', { top: '#2c3036' }); }
    // edge connector fingers
    for (let i = 0; i < 26; i++) s += poly([P(206, 40 + i * 6, 5), P(214, 40 + i * 6, 5), P(214, 43.5 + i * 6, 5), P(206, 43.5 + i * 6, 5)], COL.gold);
    // mounting holes
    for (const [x, y] of [[10, 10], [210, 10], [10, 210], [210, 210]]) s += disc(x, y, 5, 5.5, COL.gold) + disc(x, y, 5, 3.4, '#1b1f24');
    return s;
  }
  function substrate(exploded) {
    let s = box(40, 40, 0, 140, 140, 6, COL.sub, { top: 'url(#gSub)' });
    if (exploded) for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) s += disc(54 + i * 10, 54 + j * 10, 6, 1.4, '#d8a55c');
    // stiffener ring
    s += box(40, 40, 6, 140, 8, 5, COL.frame) + box(40, 172, 6, 140, 8, 5, COL.frame) + box(40, 48, 6, 8, 124, 5, COL.frame) + box(172, 48, 6, 8, 124, 5, COL.frame);
    return s;
  }
  function interposer() {
    let s = box(58, 58, 0, 104, 104, 4, COL.inter, { top: 'url(#gInter)' });
    for (let i = 1; i < 13; i++) { s += line(P(58 + i * 8, 58, 4), P(58 + i * 8, 162, 4), '#7c4522', 0.45); s += line(P(58, 58 + i * 8, 4), P(162, 58 + i * 8, 4), '#7c4522', 0.45); }
    return s;
  }
  function die() {
    let s = box(84, 64, 0, 52, 92, 7, COL.die, { top: 'url(#gDie)', left: '#18305f', right: '#10234a' });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 11; j++) {
      const x = 87 + i * 8, y = 67 + j * 8.1, c = (i + j) % 3 ? '#3b71e6' : '#4f86f0';
      s += poly([P(x, y, 7), P(x + 6.6, y, 7), P(x + 6.6, y + 6.6, 7), P(x, y + 6.6, 7)], c, 'opacity=".55"');
    }
    return s;
  }
  function hbm() {
    let s = '';
    for (const x of [62, 140]) for (let j = 0; j < 3; j++) {
      const y = 64 + j * 31;
      s += box(x, y, 0, 18, 28, 11, COL.hbm, { top: '#3a3f47' });
      for (let k = 1; k < 6; k++) { s += line(P(x, y + 28, k * 1.8), P(x + 18, y + 28, k * 1.8), '#4a5059', 0.35); s += line(P(x + 18, y, k * 1.8), P(x + 18, y + 28, k * 1.8), '#3b4048', 0.35); }
    }
    return s;
  }
  const defs = () => `<defs>
   <linearGradient id="gBoard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a8a69"/><stop offset="1" stop-color="#16573f"/></linearGradient>
   <linearGradient id="gSub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a9a7c"/><stop offset="1" stop-color="#1f6550"/></linearGradient>
   <linearGradient id="gInter" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d89259"/><stop offset="1" stop-color="#9a5a2c"/></linearGradient>
   <linearGradient id="gDie" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b8df5"/><stop offset=".5" stop-color="#2a56c8"/><stop offset="1" stop-color="#1a3c96"/></linearGradient>
   <radialGradient id="gShadow"><stop offset="0" stop-color="#5c7bd6" stop-opacity=".28"/><stop offset="1" stop-color="#5c7bd6" stop-opacity="0"/></radialGradient>
  </defs>`;

  // Layers: id, label, base z when assembled, offset when exploded.
  const LAYERS = [
    { id: 'board', z: 0, dy: 150, draw: () => board(), anchor: [196, 150, 5] },
    { id: 'substrate', z: 5, dy: 40, draw: e => substrate(e), anchor: [46, 150, 11] },
    { id: 'interposer', z: 11, dy: -70, draw: () => interposer(), anchor: [150, 100, 4] },
    { id: 'hbm', z: 15, dy: -190, draw: () => hbm(), anchor: [62, 120, 11] },
    { id: 'compute', z: 15, dy: -190, draw: () => die(), anchor: [110, 110, 7] }
  ];
  const VB = { x: -215, y: -40, w: 430, h: 310 };
  const VBX = { x: -230, y: -250, w: 460, h: 650 };

  // Returns {svg, anchors} for the module; anchors are screen points in viewBox units per part.
  function module(exploded) {
    const anchors = {};
    let g = '';
    for (const L of LAYERS) {
      const dy = exploded ? L.dy : 0;
      const [ax, ay] = P(L.anchor[0], L.anchor[1], L.z + L.anchor[2]);
      anchors[L.id] = [ax, ay + dy];
      g += `<g class="layer" data-part="${L.id}" style="transform:translate(0px,${dy}px)"><g transform="translate(0 ${-L.z})">${L.draw(exploded)}</g></g>`;
    }
    const [sx, sy] = P(110, 110, 0);
    const vb = VBX;
    return {
      vb, anchors,
      svg: `<svg class="module" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" role="img" aria-label="An AI GPU module: a blue compute die beside six memory stacks on a circuit board">${defs()}
       <ellipse cx="${sx}" cy="${sy + 70}" rx="230" ry="60" fill="url(#gShadow)"/>${g}</svg>`
    };
  }

  // ---------- Compute die floorplan (2D) ----------
  function floorplan() {
    let s = '<svg viewBox="0 0 700 380" class="floor" role="img" aria-label="Floorplan of a GPU compute die">';
    s += '<rect x="0" y="10" width="700" height="370" rx="14" fill="#8fa3c4"/><rect x="0" y="0" width="700" height="364" rx="14" fill="#15315c"/>';
    for (const x of [16, 640]) for (let j = 0; j < 5; j++) { s += `<rect x="${x}" y="${26 + j * 64}" width="44" height="52" rx="4" fill="#6a56a8"/>`; for (let k = 0; k < 5; k++) s += `<rect x="${x + 5}" y="${32 + j * 64 + k * 9}" width="34" height="5" fill="#3e2f7a"/>`; }
    const smBlock = (x, y) => { let r = `<rect x="${x}" y="${y}" width="126" height="84" rx="4" fill="#3e7be0"/>`; for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) r += `<rect x="${x + 6 + i * 15}" y="${y + 6 + j * 38}" width="11" height="34" rx="1.5" fill="${(i < 2) ? '#5fd4f0' : '#6aa2f4'}"/>`; return r; };
    for (let i = 0; i < 4; i++) { s += smBlock(80 + i * 139, 40); s += smBlock(80 + i * 139, 236); }
    for (let i = 0; i < 4; i++) for (const y of [144, 186]) { s += `<rect x="${80 + i * 139}" y="${y}" width="126" height="34" rx="3" fill="#1f7f86"/>`; for (let k = 0; k < 9; k++) s += `<rect x="${86 + i * 139 + k * 13.4}" y="${y + 5}" width="9" height="24" rx="1.5" fill="#33a39f"/>`; }
    return s + '</svg>';
  }
  // ---------- One SM (2D) ----------
  function smView() {
    let s = '<svg viewBox="0 0 700 420" class="floor" role="img" aria-label="One streaming multiprocessor with four processing blocks">';
    s += '<rect x="0" y="0" width="700" height="420" rx="16" fill="#e8efff" stroke="#9db7ee"/>';
    s += '<rect x="20" y="16" width="660" height="34" rx="6" fill="#c9d8f7"/><text x="350" y="38" text-anchor="middle" class="svgt">Instruction cache · warp scheduling</text>';
    for (let q = 0; q < 4; q++) {
      const x = 20 + q * 166;
      s += `<rect x="${x}" y="62" width="154" height="270" rx="8" fill="#fff" stroke="#b7c8ee"/>`;
      s += `<rect x="${x + 8}" y="70" width="138" height="26" rx="4" fill="#dbe4f8"/><text x="${x + 77}" y="88" text-anchor="middle" class="svgs">Warp scheduler</text>`;
      s += `<rect x="${x + 8}" y="102" width="138" height="40" rx="4" fill="#7c6cc4"/><text x="${x + 77}" y="127" text-anchor="middle" class="svgs w">Register file</text>`;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) s += `<rect x="${x + 8 + i * 17.5}" y="${150 + j * 17}" width="14" height="13" rx="2" fill="#6aa2f4"/>`;
      s += `<text x="${x + 77}" y="232" text-anchor="middle" class="svgs">CUDA cores</text>`;
      s += `<rect x="${x + 8}" y="242" width="138" height="80" rx="6" fill="#2fb3c9"/><text x="${x + 77}" y="287" text-anchor="middle" class="svgs w">Tensor core</text>`;
    }
    s += '<rect x="20" y="344" width="660" height="60" rx="8" fill="#1f7f86"/><text x="350" y="380" text-anchor="middle" class="svgt w">L1 cache · shared memory</text>';
    return s + '</svg>';
  }
  // ---------- HBM stack exploded (iso) ----------
  function hbmStack() {
    let s = '<svg viewBox="-110 -330 220 420" class="floor" role="img" aria-label="An HBM stack: memory dies above a base die">';
    s += box(-10, -10, -4, 120, 90, 4, COL.inter, { top: '#c98650' });
    s += `<g class="hbm-base">${box(0, 0, 0, 100, 70, 8, '#3d6e5e', { top: '#4d8a74' })}</g>`;
    // TSV pillars, visible when the stack is spread
    for (let t = 0; t < 6; t++) { const [x, y] = P(20 + t * 12, 35, 8); s += `<rect class="tsv" x="${(x - 0.8).toFixed(1)}" y="${(y - 280).toFixed(1)}" width="1.6" height="280" fill="#d9a641"/>`; }
    for (let i = 0; i < 8; i++) {
      const z = 8 + i * 6;
      s += `<g class="hbm-die" style="--i:${i + 1}">${box(0, 0, z, 100, 70, 5, COL.hbm, { top: '#41474f' })}`;
      for (let t = 0; t < 6; t++) s += disc(20 + t * 12, 35, z + 5, 1.6, '#d9a641');
      s += '</g>';
    }
    return s + '</svg>';
  }

  // ---------- Interposer cross-section (2D, side view) ----------
  function interposerX() {
    let s = '<svg viewBox="0 0 700 380" class="floor" role="img" aria-label="Side view: a memory stack and the compute die sit on the interposer, joined by fine copper wires inside it">';
    s += '<rect x="20" y="318" width="660" height="40" rx="6" fill="#2b7d66"/>';
    for (let i = 0; i < 30; i++) s += `<circle cx="${36 + i * 22}" cy="312" r="6" fill="#b8c0cc"/>`;
    s += '<rect x="30" y="240" width="640" height="66" rx="6" fill="#b77440"/>';
    // wiring layers inside the interposer
    for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) s += `<rect x="${206 + i * 10}" y="${250 + k * 12}" width="${130 - i * 6 + k * 14}" height="3" fill="#e9a76a" opacity=".85"/>`;
    // HBM stack: base die + 8 DRAM dies
    s += '<rect x="70" y="200" width="150" height="26" rx="3" fill="#3d6e5e"/>';
    for (let i = 0; i < 8; i++) s += `<rect x="70" y="${172 - i * 22}" width="150" height="18" rx="2" fill="${i % 2 ? '#34393f' : '#2a2e35'}"/>`;
    for (let t = 0; t < 5; t++) s += `<rect x="${92 + t * 26}" y="20" width="3" height="206" fill="#d9a641" opacity=".7"/>`;
    // compute die
    s += '<rect x="330" y="160" width="320" height="66" rx="4" fill="#2c5bd0"/>';
    for (let i = 0; i < 10; i++) s += `<rect x="${340 + i * 31}" y="170" width="24" height="46" rx="2" fill="#4f86f0" opacity=".6"/>`;
    // micro-bumps under both
    for (let i = 0; i < 12; i++) s += `<circle cx="${78 + i * 12.5}" cy="232" r="4" fill="#d9a641"/>`;
    for (let i = 0; i < 26; i++) s += `<circle cx="${338 + i * 12}" cy="232" r="4" fill="#d9a641"/>`;
    // one read: DRAM die → TSV → base die → bump → interposer wire → bump → die
    s += '<path class="readpath" d="M 170 68 L 170 232 L 182 270 L 360 270 L 372 232 L 372 205" fill="none" stroke="#25d0ff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
    s += '<circle class="readdot" r="7" fill="#fff" stroke="#25d0ff" stroke-width="3"><animateMotion dur="2.4s" repeatCount="indefinite" path="M 170 68 L 170 232 L 182 270 L 360 270 L 372 232 L 372 205"/></circle>';
    s += '<text x="145" y="14" text-anchor="middle" class="svgs">HBM stack</text><text x="490" y="150" text-anchor="middle" class="svgs">Compute die</text><text x="560" y="280" text-anchor="middle" class="svgs w">Interposer</text><text x="350" y="345" text-anchor="middle" class="svgs w">Package substrate</text>';
    return s + '</svg>';
  }
  // ---------- Substrate cross-section (2D, side view) ----------
  function substrateX() {
    let s = '<svg viewBox="0 0 700 400" class="floor" role="img" aria-label="Side view of the package substrate: fine contacts on top, copper layers inside, solder balls underneath">';
    for (let i = 0; i < 44; i++) s += `<circle cx="${36 + i * 14.6}" cy="40" r="5" fill="#d9a641"/>`;
    const layers = 11;
    for (let k = 0; k < layers; k++) {
      const y = 50 + k * 22, core = k === 5;
      s += `<rect x="20" y="${y}" width="660" height="${core ? 22 : 14}" fill="${core ? '#5f6b5a' : '#3a9a7c'}"/>`;
      if (!core) s += `<rect x="20" y="${y + 14}" width="660" height="8" fill="#cf7a3d"/>`;
      // vias stepping down
      for (let v = 0; v < 8; v++) s += `<rect x="${50 + v * 84 + (k % 2) * 18}" y="${y}" width="6" height="${core ? 22 : 14}" fill="#e39a45"/>`;
    }
    s += '<rect x="20" y="292" width="660" height="10" fill="#2b7d66"/>';
    for (let i = 0; i < 16; i++) s += `<circle cx="${42 + i * 41}" cy="322" r="15" fill="#aab3c0"/><circle cx="${37 + i * 41}" cy="316" r="4" fill="#e5e9ef"/>`;
    s += '<rect x="0" y="342" width="700" height="44" rx="6" fill="#1d6a52"/><text x="350" y="370" text-anchor="middle" class="svgs w">Module board</text>';
    return s + '</svg>';
  }
  // ---------- Board power layout (2D, top view) ----------
  function boardX() {
    let s = '<svg viewBox="0 0 700 420" class="floor" role="img" aria-label="Top view of the module board: power enters at one edge, regulators surround the GPU package">';
    s += '<rect x="0" y="0" width="700" height="420" rx="16" fill="#1d6a52"/>';
    s += '<rect x="18" y="160" width="44" height="100" rx="4" fill="#22262c"/>';
    for (let i = 0; i < 4; i++) s += `<rect x="28" y="${170 + i * 22}" width="24" height="14" rx="2" fill="#d9a641"/>`;
    s += '<rect x="250" y="110" width="200" height="200" rx="8" fill="#2b7d66" stroke="#cfd6de" stroke-width="8"/><rect x="300" y="150" width="100" height="120" rx="4" fill="#2c5bd0"/>';
    for (const x of [268, 412]) for (let j = 0; j < 3; j++) s += `<rect x="${x}" y="${140 + j * 46}" width="20" height="38" rx="2" fill="#2a2e35"/>`;
    const vr = [];
    for (let i = 0; i < 8; i++) vr.push([150, 40 + i * 44], [520, 40 + i * 44]);
    for (let i = 0; i < 4; i++) vr.push([250 + i * 56, 340], [250 + i * 56, 30]);
    for (const [x, y] of vr) s += `<rect x="${x}" y="${y}" width="30" height="30" rx="3" fill="#22262c"/><rect x="${x + 4}" y="${y + 4}" width="22" height="22" rx="2" fill="#3a3f47"/>`;
    s += '<path class="flow" d="M 62 210 L 150 210 M 180 210 L 250 210 M 62 210 L 120 210 L 120 60 L 520 60 M 120 210 L 120 360 L 520 360" fill="none" stroke="#ffd34d" stroke-width="3" stroke-dasharray="8 10"/>';
    for (let i = 0; i < 26; i++) s += `<rect x="${672}" y="${60 + i * 12}" width="18" height="8" fill="#d9a641"/>`;
    return s + '</svg>';
  }

  // ---------- Thumbnails ----------
  const thumbs = {
    design: () => box(-30, -30, 0, 60, 60, 4, '#2c5bd0', { top: '#5b8df5' }) + box(-14, -14, 4, 28, 28, 2, '#9cc0ff', { top: '#d4e4ff' }),
    wafer: () => { const id = 'w' + (++uid); return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f0ff"/><stop offset=".35" stop-color="#5a7fd8"/><stop offset=".55" stop-color="#1c2f6e"/><stop offset=".8" stop-color="#8fb0ff"/><stop offset="1" stop-color="#2a3f86"/></linearGradient></defs>` + disc(0, 0, -2, 40, '#1b2a5a') + disc(0, 0, 0, 40, `url(#${id})`); },
    rainbow: () => { const id = 'r' + (++uid); return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1e8"/><stop offset=".3" stop-color="#9fd7ff"/><stop offset=".55" stop-color="#b59cff"/><stop offset=".8" stop-color="#9ff0c9"/><stop offset="1" stop-color="#ffc98f"/></linearGradient></defs>` + disc(0, 0, -2, 40, '#8b8fa3') + disc(0, 0, 0, 40, `url(#${id})`); },
    scanner: () => box(-40, -20, 0, 50, 40, 34, '#dfe5ee', { top: '#f3f6fa' }) + box(10, -20, 0, 30, 40, 26, '#2b4fa6', { top: '#4d74cf' }) + box(-30, -30, 34, 30, 22, 10, '#c9d2de') + box(-10, -6, 34, 6, 6, 18, '#8a96a8'),
    fab: (acc = '#c33') => box(-42, -32, 0, 84, 64, 26, '#e3e8ef', { top: '#f5f7fa' }) + box(-30, -20, 26, 60, 40, 8, '#cfd6df') + [0, 1, 2, 3].map(i => box(-26 + i * 14, -16, 34, 8, 32, 6, '#aab4c2')).join('') + poly([P(42, -10, 18), P(42, 10, 18), P(42, 10, 12), P(42, -10, 12)], acc),
    memfab: () => thumbs.fab('#7c4dd6'),
    die: () => box(-36, -26, 0, 72, 52, 5, '#2c5bd0', { top: 'url(#gDie)' }) + [0, 1, 2, 3, 4, 5].map(i => [0, 1, 2, 3].map(j => poly([P(-32 + i * 11.6, -22 + j * 11.6, 5), P(-23 + i * 11.6, -22 + j * 11.6, 5), P(-23 + i * 11.6, -13 + j * 11.6, 5), P(-32 + i * 11.6, -13 + j * 11.6, 5)], '#6c9af6', 'opacity=".5"')).join('')).join(''),
    hbm: () => [0, 1, 2, 3, 4, 5, 6, 7].map(i => box(-24, -24, i * 6, 48, 48, 5, '#23272d', { top: i === 7 ? '#3b6fd8' : '#3a3f47' })).join(''),
    substrate: () => box(-40, -40, 0, 80, 80, 5, '#2b7d66', { top: 'url(#gSub)' }),
    film: () => box(-40, -26, 0, 70, 52, 3, '#b86b1f', { top: '#e39a45' }) + box(-40, -26, 3, 70, 52, 2, '#2b7d66', { top: '#3a9a7c' }) + `<ellipse cx="${P(30, 0, 22)[0]}" cy="${P(30, 0, 22)[1]}" rx="14" ry="20" fill="#d9822f" stroke="#a85e17"/>`,
    interposer: () => box(-44, -44, 0, 88, 88, 4, COL.inter, { top: 'url(#gInter)' }),
    package: () => box(-44, -44, 0, 88, 88, 6, '#2b7d66', { top: 'url(#gSub)' }) + box(-32, -32, 6, 64, 64, 3, COL.inter, { top: 'url(#gInter)' }) + box(-12, -26, 9, 24, 52, 5, '#2c5bd0', { top: 'url(#gDie)' }) + [-28, 16].map(x => [0, 1, 2].map(j => box(x, -26 + j * 18, 9, 12, 16, 7, COL.hbm, { top: '#3a3f47' })).join('')).join(''),
    module: () => box(-56, -56, 0, 112, 112, 4, COL.board, { top: 'url(#gBoard)' }) + box(-30, -30, 4, 60, 60, 4, '#2b7d66', { top: 'url(#gSub)' }) + box(-12, -20, 8, 24, 40, 4, '#2c5bd0', { top: 'url(#gDie)' }) + [0, 1, 2, 3, 4, 5].map(i => box(-52, -44 + i * 15, 4, 8, 10, 4, '#22262c', { top: '#3a3f47' })).join(''),
    board: () => box(-56, -56, 0, 112, 112, 4, COL.board, { top: 'url(#gBoard)' }) + [0, 1, 2, 3, 4, 5, 6].map(i => box(-50, -48 + i * 13, 4, 8, 9, 4, '#22262c', { top: '#3a3f47' })).join(''),
    server: () => box(-50, -26, 0, 100, 52, 30, '#2a3140', { top: '#4a5568' }) + [0, 1, 2, 3].map(i => box(-44 + i * 24, -20, 30, 18, 40, 10, '#1e3d8a', { top: '#4b7ee0' })).join(''),
    sink: () => box(-46, -46, 0, 92, 92, 6, '#9aa6b5', { top: '#c7d0db' }) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => box(-42 + i * 11, -42, 6, 4, 84, 20, '#b9c3cf', { top: '#dfe5ec' })).join(''),
    vrm: () => box(-46, -30, 0, 92, 60, 3, COL.board, { top: 'url(#gBoard)' }) + [0, 1, 2, 3].map(i => box(-40 + i * 21, -20, 3, 14, 14, 9, '#1b1f24', { top: '#3a3f47' })).join(''),
    tray: () => box(-60, -30, 0, 120, 60, 10, '#3a4150', { top: '#566173' }) + [0, 1, 2, 3].map(i => box(-50 + i * 26, -18, 10, 20, 26, 6, '#1e3d8a', { top: '#4b7ee0' })).join(''),
    rack: () => box(-30, -22, 0, 60, 44, 80, '#232a36', { top: '#3c4657', left: '#1a2029' }) + [0, 1, 2, 3, 4, 5].map(i => poly([P(-30, 22, 8 + i * 12), P(30, 22, 8 + i * 12), P(30, 22, 15 + i * 12), P(-30, 22, 15 + i * 12)], i % 2 ? '#3d6fe0' : '#2a4fa8')).join(''),
    // minerals
    quartz: () => [[-16, 4, 34, '#c3cfe2'], [4, -8, 50, '#dde5f1'], [16, 8, 30, '#aebcd3'], [-4, 14, 24, '#cfd9e8'], [-20, -10, 22, '#b8c6da']].map(([x, y, h, c]) => { const [bx, by] = P(x, y, 0); return `<polygon points="${bx - 9},${by} ${bx + 9},${by} ${bx + 6},${by - h} ${bx},${by - h - 13} ${bx - 6},${by - h}" fill="${c}" stroke="#5d6e8a" stroke-width="1.1"/><line x1="${bx}" y1="${by}" x2="${bx}" y2="${by - h - 13}" stroke="#fff" stroke-width=".8" opacity=".7"/>`; }).join(''),
    poly: () => [[-16, -6, 10], [6, -12, 14], [12, 8, 9], [-6, 12, 12], [-2, -2, 18]].map(([x, y, h]) => box(x - 8, y - 8, 0, 16, 14, h, '#7d8796', { top: '#b9c1cc' })).join(''),
    copper: () => { let s = ''; for (let i = 0; i < 9; i++) s += `<ellipse cx="0" cy="${-22 + i * 6}" rx="22" ry="8" fill="none" stroke="${i % 2 ? '#a24f1d' : '#cf7a3d'}" stroke-width="4"/>`; return s; },
    cobalt: () => [[-12, 0], [8, -8], [12, 10], [-4, 12], [0, -2]].map(([x, y], i) => box(x - 6, y - 6, i === 4 ? 10 : 0, 12, 12, 10, '#3d4a7a', { top: '#6a79b8' })).join(''),
    tin: () => `<rect x="-20" y="-26" width="40" height="44" fill="#7f8ea8"/><ellipse cx="0" cy="18" rx="20" ry="8" fill="#6c7a93"/><ellipse cx="0" cy="-26" rx="20" ry="8" fill="#c9d3e3"/><rect x="-20" y="-6" width="40" height="4" fill="#5a677e"/>`,
    tantalum: () => `<ellipse cx="0" cy="6" rx="30" ry="12" fill="#2b2f36"/><rect x="-30" y="-6" width="60" height="12" fill="#3a3f47"/><ellipse cx="0" cy="-6" rx="30" ry="12" fill="#5d646f"/>`,
    tungsten: () => [0, 1, 2].map(i => box(-30, -12 + i * 4, i * 6, 60, 14, 5, '#5e6675', { top: '#9aa3b2' })).join(''),
    gold: () => box(-30, -12, 0, 26, 14, 9, '#b8862a', { top: '#f0c35a' }) + box(2, -6, 0, 26, 14, 9, '#b8862a', { top: '#f0c35a' }) + box(-14, -10, 9, 26, 14, 9, '#b8862a', { top: '#f7d67e' }),
    silver: () => box(-30, -12, 0, 26, 14, 9, '#8a919c', { top: '#d9dee5' }) + box(2, -6, 0, 26, 14, 9, '#8a919c', { top: '#d9dee5' }) + box(-14, -10, 9, 26, 14, 9, '#8a919c', { top: '#eef1f5' }),
    bauxite: () => box(-26, -26, 0, 52, 52, 22, '#7d6b62', { top: '#a8968b' }),
    aluminum: () => box(-30, -30, 0, 60, 60, 4, '#9aa6b5', { top: '#c7d0db' }) + [0, 1, 2, 3, 4, 5].map(i => box(-26 + i * 10, -26, 4, 3, 52, 18, '#b9c3cf', { top: '#e4e9ef' })).join(''),
    fluorspar: () => [[-10, 0, 22, '#7b5cd6'], [8, -4, 28, '#9c84ea'], [6, 12, 16, '#6246c2']].map(([x, y, h, c]) => box(x - 8, y - 8, 0, 16, 16, h, c, { top: shade(c, 1.25) })).join(''),
    // equipment
    etch: () => box(-36, -30, 0, 72, 60, 28, '#dfe5ee', { top: '#f3f6fa' }) + disc(0, 0, 28, 18, '#9aa6b5') + disc(0, 0, 28, 12, '#3b6fd8'),
    inspect: () => box(-36, -30, 0, 72, 60, 24, '#e6ebf2', { top: '#f6f8fb' }) + box(-8, -8, 24, 16, 16, 22, '#5c6b80') + disc(0, 0, 46, 8, '#86e1ff'),
    tester: () => box(-40, -26, 0, 80, 52, 30, '#2a3140', { top: '#4a5568' }) + box(-26, -16, 30, 52, 32, 4, '#3b6fd8', { top: '#6c9af6' }),
    deposit: () => box(-38, -28, 0, 76, 56, 26, '#dfe5ee', { top: '#f3f6fa' }) + [0, 1, 2].map(i => box(-30 + i * 22, -20, 26, 16, 16, 12, '#8a96a8', { top: '#b5bfcc' })).join(''),
    coat: () => box(-40, -26, 0, 80, 52, 22, '#e3e8ef', { top: '#f5f7fa' }) + disc(-14, 0, 22, 12, '#f2a33a') + disc(16, 0, 22, 12, '#9aa6b5'),
    clean: () => box(-34, -30, 0, 68, 60, 30, '#e3e8ef', { top: '#f5f7fa' }) + disc(0, 0, 30, 16, '#7fd0ff', 'opacity=".8"'),
    polish: () => disc(0, 0, 0, 40, '#7a8598') + disc(0, 0, 4, 38, '#c9d1dc') + disc(14, -6, 6, 12, '#3b6fd8'),
    dice: () => thumbs.wafer() + [0, 1, 2, 3, 4].map(i => line(P(-36 + i * 18, -36, 0), P(-36 + i * 18, 36, 0), '#fff', 0.8) + line(P(-36, -36 + i * 18, 0), P(36, -36 + i * 18, 0), '#fff', 0.8)).join(''),
    mask: () => box(-40, -40, 0, 80, 80, 3, '#9fb0c8', { top: '#e9eef6' }) + box(-24, -24, 3, 48, 48, 0.5, '#1c2f6e', { top: '#2b3f7a' }),
    tpu: () => box(-44, -44, 0, 88, 88, 5, '#2b7d66', { top: 'url(#gSub)' }) + box(-20, -20, 5, 40, 40, 5, '#d97b2c', { top: '#f0a15a' }) + [-36, 24].map(x => box(x, -16, 5, 12, 32, 7, COL.hbm, { top: '#3a3f47' })).join(''),
    gpu: () => thumbs.package(),
    lightning: () => '', blank: () => ''
  };
  function thumb(name, size = 64, cls = '') {
    const fn = thumbs[name] || thumbs.die;
    const small = /^(cobalt|tin|tantalum|tungsten|gold|silver|fluorspar|copper|bauxite|aluminum|quartz|poly)$/.test(name);
    return `<svg class="thumb ${cls}" width="${size}" height="${size}" viewBox="${small ? '-40 -36 80 80' : '-60 -60 120 120'}" aria-hidden="true">${defs()}<g transform="translate(0 ${name === 'rack' ? 30 : 8})">${fn()}</g></svg>`;
  }
  return { module, floorplan, smView, hbmStack, interposerX, substrateX, boardX, thumb, P, VB, VBX, box, disc, line, poly, shade, defs, COL };
})();
