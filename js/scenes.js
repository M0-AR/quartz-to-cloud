// Isometric scenes for the manufacturing trip, drawn in code with the Art helpers.
// Each scene returns { vb: [x, y, w, h], svg, spots: { id: [x, y] } } with spots in viewBox units.
const Scenes = (() => {
  const { P, box, disc, line, poly, shade } = Art;
  const COL = Art.COL;
  const at = (x, y, z) => P(x, y, z);
  // A flat rectangle on the plane y = const (seen as the left face), spanning x0..x1 and z0..z1.
  const faceY = (y, x0, x1, z0, z1, fill, extra = '') => poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], fill, extra);
  // A flat rectangle on the plane x = const (seen as the right face), spanning y0..y1 and z0..z1.
  const faceX = (x, y0, y1, z0, z1, fill, extra = '') => poly([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], fill, extra);
  const topRect = (x, y, z, w, d, fill, extra = '') => poly([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)], fill, extra);
  // Upright cylinder.
  function cyl(x, y, z, r, h, color) {
    const [cx, cy] = P(x, y, z), rx = r * 1.22, ry = r * 0.71;
    return `<path d="M${cx - rx} ${cy} L${cx - rx} ${cy - h} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy - h} L${cx + rx} ${cy} A${rx} ${ry} 0 0 1 ${cx - rx} ${cy} Z" fill="${shade(color, 0.75)}"/>` + disc(x, y, z + h, r, color);
  }
  function tree(x, y, s = 1) {
    const [bx, by] = P(x, y, 0);
    return `<ellipse cx="${bx}" cy="${by}" rx="${10 * s}" ry="${5 * s}" fill="#b9cbb4" opacity=".6"/><rect x="${bx - 1.5}" y="${by - 12 * s}" width="3" height="${12 * s}" fill="#8a6a4a"/><polygon points="${bx - 11 * s},${by - 10 * s} ${bx + 11 * s},${by - 10 * s} ${bx},${by - 46 * s}" fill="#4f9a6c"/><polygon points="${bx},${by - 46 * s} ${bx + 11 * s},${by - 10 * s} ${bx + 2 * s},${by - 10 * s}" fill="#3f8259"/>`;
  }
  const floorGrid = (x0, y0, w, d, z, step, color) => {
    let s = '';
    for (let x = x0 + step; x < x0 + w; x += step) s += line(P(x, y0, z), P(x, y0 + d, z), color, 0.5);
    for (let y = y0 + step; y < y0 + d; y += step) s += line(P(x0, y, z), P(x0 + w, y, z), color, 0.5);
    return s;
  };

  // ---------- 1 · Design studio ----------
  function design() {
    let s = '';
    s += faceY(-130, -170, 170, 0, 118, '#eef2f8') + faceX(-170, -130, 130, 0, 118, '#e3e9f3');
    s += box(-170, -130, -8, 340, 260, 8, '#d3dbe8', { top: '#eaeff6' }) + floorGrid(-170, -130, 340, 260, 0, 26, '#dde4ef');
    // wall screen with a chip layout
    s += faceY(-129.5, -120, 20, 46, 104, '#0f1e45');
    const blocks = [[-114, 52, 40, 22, '#3b71e6'], [-70, 52, 24, 22, '#2fb3c9'], [-42, 52, 56, 22, '#6a56a8'], [-114, 78, 64, 20, '#3b71e6'], [-46, 78, 60, 20, '#2fb3c9']];
    blocks.forEach(([x, z, w, h, c]) => { s += faceY(-129.4, x, x + w, z, z + h, c, 'opacity=".85"'); });
    for (let i = 0; i < 9; i++) s += line(P(-118 + i * 15, -129.3, 48), P(-118 + i * 15, -129.3, 102), '#9cc0ff', 0.4, 'opacity=".5"');
    // emulator racks
    for (let k = 0; k < 3; k++) {
      const y = -112 + k * 32;
      s += box(96, y, 0, 40, 28, 112, '#232a36', { top: '#3c4657', left: '#1a2029' });
      for (let r = 0; r < 9; r++) s += faceX(136, y + 4, y + 24, 10 + r * 11, 14 + r * 11, r % 3 ? '#3d6fe0' : '#5fd4f0', `class="blink" style="animation-delay:${(k * 9 + r) * 0.17 % 1.6}s"`);
    }
    // desk
    for (const [x, y] of [[-80, -8], [66, -8], [-80, 44], [66, 44]]) s += box(x, y, 0, 4, 4, 30, '#b8c1cf');
    s += box(-82, -10, 30, 152, 58, 4, '#dfe5ee', { top: '#f7f9fc' });
    // two monitors showing the layout
    for (const x of [-66, -6]) {
      s += box(x + 22, -4, 34, 6, 6, 10, '#3a4150') + box(x, -6, 44, 54, 4, 36, '#1b2230', { top: '#2a3140' });
      s += faceY(-1.9, x + 3, x + 51, 47, 77, '#0e1e45');
      [[3, 49, 18, 12, '#3b71e6'], [23, 49, 10, 12, '#2fb3c9'], [35, 49, 15, 12, '#6a56a8'], [3, 63, 28, 12, '#2fb3c9'], [33, 63, 17, 12, '#3b71e6']].forEach(([u, v, w, h, c]) => { s += faceY(-1.8, x + u, x + u + w, v, v + h, c, 'opacity=".9"'); });
    }
    s += box(-46, 22, 34, 46, 14, 1.6, '#cfd6e0', { top: '#eef1f5' }) + box(14, 26, 34, 10, 8, 1.4, '#cfd6e0');
    // chair
    s += box(-36, 62, 0, 4, 4, 20, '#4a5262') + box(-48, 50, 20, 28, 28, 5, '#2a3140', { top: '#3d4657' }) + box(-48, 76, 25, 28, 4, 30, '#2a3140', { top: '#3d4657' });
    s += tree(-140, 100, 0.8);
    // the outgoing design file
    const [fx, fy] = P(20, -2, 82);
    s += `<g class="packet" style="transform-origin:${fx}px ${fy}px"><rect x="${fx - 13}" y="${fy - 16}" width="26" height="32" rx="3" fill="#fff" stroke="#2558e6" stroke-width="2"/><path d="M${fx - 7} ${fy - 6}h14M${fx - 7} ${fy}h14M${fx - 7} ${fy + 6}h9" stroke="#2558e6" stroke-width="2"/></g>`;
    return { vb: [-340, -285, 680, 490], svg: s, spots: { send: P(-10, -4, 98), emu: P(116, -60, 128) } };
  }

  // ---------- 2 · Across the Pacific ----------
  function transfer() {
    const M = World.map, K = 1000 / 360, proj = (lon, lat) => [500 + ((((lon - M.lon0 + 540) % 360) + 360) % 360 - 180) * K, (M.top - lat) * K];
    const cx = 581, cy = 140, k = 1.05, R = 200, T = ([x, y]) => [(x - cx) * k, (y - cy) * k];
    const sc = T(proj(-121.95, 37.37)), tw = T(proj(120.98, 24.8));
    const mx = (sc[0] + tw[0]) / 2, my = Math.min(sc[1], tw[1]) - 120, arc = `M${tw[0]} ${tw[1]} Q${mx} ${my} ${sc[0]} ${sc[1]}`, back = `M${sc[0]} ${sc[1]} Q${mx} ${my} ${tw[0]} ${tw[1]}`;
    let s = `<defs><radialGradient id="ocean" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#b9d0f6"/><stop offset=".7" stop-color="#8fb0e8"/><stop offset="1" stop-color="#6487cf"/></radialGradient>
      <radialGradient id="shine" cx=".33" cy=".28" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="rim" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#1c3a7a" stop-opacity="0"/><stop offset="1" stop-color="#1c3a7a" stop-opacity=".28"/></radialGradient>
      <clipPath id="globe"><circle r="${R}"/></clipPath></defs>`;
    s += `<ellipse cx="0" cy="${R + 26}" rx="${R * 0.8}" ry="18" fill="#5c7bd6" opacity=".12"/>`;
    s += `<circle r="${R}" fill="url(#ocean)"/><g clip-path="url(#globe)"><g transform="scale(${k}) translate(${-cx} ${-cy})">`;
    s += World.countries.map(([n, d]) => `<path d="${d}" fill="${n === 'Taiwan' || n === 'United States of America' ? '#ffffff' : '#e4ecf8'}" stroke="#9fb6e2" stroke-width=".4"/>`).join('');
    s += `</g>`;
    for (let i = -3; i <= 3; i++) s += `<ellipse rx="${Math.abs(Math.cos(i / 4)) * R}" ry="${R}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".7" transform="translate(${i * 40} 0) scale(${i ? 0.98 : 1} 1)"/>`;
    for (let j = -2; j <= 2; j++) s += `<line x1="${-R}" x2="${R}" y1="${j * 70}" y2="${j * 70}" stroke="#fff" stroke-opacity=".25" stroke-width=".7"/>`;
    s += `</g><circle r="${R}" fill="url(#rim)"/><circle r="${R}" fill="url(#shine)"/><circle r="${R}" fill="none" stroke="#9fb6e2" stroke-width="1.2"/>`;
    s += `<path d="${arc}" fill="none" stroke="#2558e6" stroke-width="2.4" stroke-dasharray="6 5"><animate attributeName="stroke-dashoffset" from="0" to="-44" dur="1.4s" repeatCount="indefinite"/></path>`;
    s += `<g><rect x="-10" y="-12" width="20" height="24" rx="2.5" fill="#fff" stroke="#2558e6" stroke-width="2"/><path d="M-5 -4h10M-5 1h10M-5 6h7" stroke="#2558e6" stroke-width="1.6"/><animateMotion dur="4s" repeatCount="indefinite" path="${back}"/></g>`;
    for (const [x, y] of [sc, tw]) s += `<circle cx="${x}" cy="${y}" r="13" fill="#2558e6" opacity=".18"><animate attributeName="r" values="8;18;8" dur="2.4s" repeatCount="indefinite"/></circle><circle cx="${x}" cy="${y}" r="6" fill="#2558e6" stroke="#fff" stroke-width="2.5"/>`;
    s += `<g transform="translate(${tw[0] + 6} ${tw[1] + 70})">${Art.thumb('mask', 74).replace('<svg ', '<svg x="-37" y="-37" ')}</g>`;
    s += `<g transform="translate(${sc[0] - 10} ${sc[1] + 66})">${Art.thumb('design', 66).replace('<svg ', '<svg x="-33" y="-33" ')}</g>`;
    return { vb: [-330, -250, 660, 520], svg: s, spots: { sc: [sc[0] + 6, sc[1] - 34], tw: [tw[0] - 6, tw[1] - 34] } };
  }

  // ---------- 3 · Foundry exterior ----------
  function foundry() {
    let s = box(-250, -170, -6, 500, 340, 6, '#c9d9c6', { top: '#e2ecdf' });
    s += topRect(-250, 74, 0.2, 500, 34, '#c4cad4') + line(P(-250, 91, 0.4), P(250, 91, 0.4), '#fff', 1, 'stroke-dasharray="8 8"');
    s += topRect(-150, 50, 0.3, 120, 24, '#d3d8e0');
    for (const [x, y] of [[180, -150], [210, -110], [-220, -140], [-230, 40], [200, 30], [228, 140], [-200, 140]]) s += tree(x, y, 0.9);
    for (let i = 0; i < 3; i++) s += cyl(150, -150 + i * 34, 0, 12, 44, '#dfe5ee');
    // main fab
    s += box(-170, -130, 0, 250, 180, 66, '#e3e8ef', { top: '#f3f6f9' });
    s += faceY(50, -170, 80, 44, 50, '#2558e6') + faceX(80, -130, 50, 44, 50, '#1d47c4');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) s += box(-158 + i * 58, -120 + j * 24, 66, 38, 14, 9, '#c9d1dc', { top: '#dde3ea' });
    for (let i = 0; i < 4; i++) s += disc(-139 + i * 58, -113, 75, 5, '#8a96a8');
    // loading dock and door
    s += faceY(50.2, -150, -110, 0, 26, '#9aa6b5') + faceY(50.3, -146, -114, 0, 22, '#6b778a');
    for (let i = 0; i < 5; i++) s += line(P(-146, 50.4, 4 + i * 4), P(-114, 50.4, 4 + i * 4), '#8995a8', 0.7);
    s += faceY(50.2, -40, -10, 0, 24, '#8fb0ea') + faceY(50.3, -26, -24, 0, 24, '#5c7bd6');
    // office block with glass
    s += box(80, -40, 0, 70, 90, 92, '#8fa9d6', { top: '#dfe7f5', left: '#7392c8', right: '#5d7fbb' });
    for (let r = 0; r < 7; r++) { s += line(P(80, 50, 10 + r * 12), P(150, 50, 10 + r * 12), '#c8d7f0', 0.8); s += line(P(150, -40, 10 + r * 12), P(150, 50, 10 + r * 12), '#a9bfe6', 0.8); }
    // delivery truck
    s += box(-150, 96, 0, 64, 26, 28, '#f5f7fa', { top: '#fff' }) + box(-86, 98, 0, 18, 22, 20, '#2558e6', { top: '#4d74cf' }) + faceX(-67.9, 100, 118, 10, 18, '#bcd1f2');
    for (const x of [-140, -100, -78]) s += disc(x, 122, 3, 4, '#2a3140');
    return { vb: [-360, -240, 720, 420], svg: s, spots: { door: P(-25, 50, 40), truck: P(-120, 108, 44) } };
  }

  // ---------- 4 · Fab floor ----------
  const TOOLS = [['coat', -232], ['expose', -114], ['etch', 6], ['inspect', 124]];
  function fab(active) {
    let s = box(-260, -80, -6, 520, 160, 6, '#d3dbe8', { top: '#eef1f6' }) + floorGrid(-260, -80, 520, 160, 0, 20, '#dfe5ee');
    s += faceY(-80, -260, 260, 0, 150, '#f3f6fb') + faceX(-260, -80, 80, 0, 150, '#e6ecf5');
    for (let i = 0; i < 10; i++) s += faceY(-79.8, -240 + i * 52, -204 + i * 52, 128, 146, '#e0e7f2');
    const tool = (id, x) => {
      const hot = id === active;
      let t = '';
      if (id === 'coat') {
        t += box(x, -36, 0, 92, 72, 46, '#e3e8ef', { top: '#f6f8fb' }) + faceY(36, x + 10, x + 82, 12, 34, '#cfd6e0');
        t += disc(x + 26, 0, 46, 14, '#9aa6b5') + disc(x + 26, 0, 46.5, 10, hot ? '#f2a33a' : '#c9d1dc') + disc(x + 64, 0, 46, 14, '#9aa6b5') + disc(x + 64, 0, 46.5, 10, '#c9d1dc');
      } else if (id === 'expose') {
        t += box(x - 6, -46, 0, 104, 92, 70, '#dfe5ee', { top: '#f3f6fa' }) + faceY(46, x + 4, x + 54, 14, 56, '#2b4fa6') + faceX(x + 98, -36, 0, 14, 56, '#24468f');
        t += box(x + 20, -20, 70, 36, 40, 26, '#c9d2de', { top: '#e6ebf2' }) + disc(x + 38, 0, 96, 9, hot ? '#b59cff' : '#8a96a8');
      } else if (id === 'etch') {
        t += box(x, -36, 0, 92, 72, 34, '#e3e8ef', { top: '#f6f8fb' }) + faceY(36, x + 10, x + 82, 10, 26, '#cfd6e0');
        for (const [cx, cy] of [[22, -14], [70, -14], [22, 16], [70, 16]]) t += cyl(x + cx, cy, 34, 11, 16, hot ? '#c7b6ff' : '#dfe5ee');
        t += disc(x + 46, 0, 34, 12, '#9aa6b5');
      } else {
        t += box(x, -36, 0, 92, 72, 40, '#e6ebf2', { top: '#f6f8fb' }) + faceY(36, x + 10, x + 82, 12, 30, '#cfd6e0');
        t += box(x + 36, -10, 40, 20, 20, 30, '#5c6b80', { top: '#7a889c' }) + disc(x + 46, 0, 70, 9, hot ? '#86e1ff' : '#a9b6c8');
      }
      // control screen on the front
      t += faceX(x + (id === 'expose' ? 98 : 92) + 0.2, 4, 26, 26, 38, hot ? '#2558e6' : '#3a4150');
      return `<g class="tool${hot ? ' hot' : ''}" data-tool="${id}">${t}</g>`;
    };
    // overhead rail with hangers
    const rail = [P(-260, 0, 132), P(260, 0, 132)];
    s += TOOLS.map(([id, x]) => tool(id, x)).join('');
    TOOLS.forEach(([, x]) => { s += line(P(x + 46, 0, 132), P(x + 46, 0, 112), '#9aa6b5', 1.4); });
    s += line(rail[0], rail[1], '#8a96a8', 5) + line(rail[0], rail[1], '#c9d1dc', 2);
    // the wafer carrier rides the rail and stops above each tool
    const f = x => (x + 46 + 260) / 520;
    const kp = [0, f(-232), f(-232), f(-114), f(-114), f(6), f(6), f(124), f(124), 1].map(v => v.toFixed(3)).join(';');
    s += `<g class="foup">${box(-10, -9, -22, 20, 18, 18, '#e9731b', { top: '#f59a4f' })}${line(P(0, 0, -4), P(0, 0, 0), '#8a96a8', 2)}<animateMotion dur="14s" repeatCount="indefinite" path="M${rail[0][0]} ${rail[0][1]} L${rail[1][0]} ${rail[1][1]}" keyTimes="0;0.08;0.2;0.28;0.42;0.5;0.64;0.72;0.86;1" keyPoints="${kp}" calcMode="linear"/></g>`;
    const spots = {};
    TOOLS.forEach(([id, x]) => { spots[id] = P(x + 46, 0, id === 'expose' ? 150 : 100); });
    return { vb: [-320, -340, 640, 530], svg: s, spots };
  }
  // 2D cross-section of the wafer surface for each fab step.
  function crossSection(step) {
    const W = 300, H = 92;
    let s = `<svg class="xsec" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cross-section of the wafer surface after this step">`;
    s += `<rect x="0" y="58" width="${W}" height="34" fill="#9aa6b5"/><text x="8" y="80" class="xs">Silicon</text>`;
    const openings = [[40, 70], [120, 150], [200, 230]];
    const film = step === 'etch' || step === 'inspect' ? openings.reduce((a, [o0, o1]) => a.replace(`L${o0} 40`, `L${o0} 40 L${o0} 58 L${o1} 58 L${o1} 40`), `M0 40 L40 40 L120 40 L200 40 L${W} 40 L${W} 58 L0 58 Z`) : `M0 40 L${W} 40 L${W} 58 L0 58 Z`;
    s += `<path d="${film}" fill="#7fa0e6"/><text x="${W - 8}" y="53" text-anchor="end" class="xs w">Film</text>`;
    if (step !== 'inspect') {
      const resist = step === 'coat' ? `<rect x="0" y="26" width="${W}" height="14" fill="#f2a33a"/>` :
        `<path d="M0 26 H${W} V40 H0 Z" fill="#f2a33a"/>` + openings.map(([a, b]) => `<rect x="${a}" y="26" width="${b - a}" height="14" fill="${step === 'expose' ? '#ffd9a8' : '#fff'}"/>`).join('');
      s += resist + `<text x="8" y="37" class="xs">Resist</text>`;
    }
    if (step === 'expose') s += openings.map(([a, b]) => `<path d="M${a + 4} 2 L${a + 10} 26 M${(a + b) / 2} 2 V26 M${b - 4} 2 L${b - 10} 26" stroke="#8b5cf6" stroke-width="2.2"/>`).join('');
    if (step === 'etch') s += openings.map(([a, b]) => `<path d="M${a + 6} 6 V22 M${(a + b) / 2} 6 V22 M${b - 6} 6 V22" stroke="#d23c3c" stroke-width="1.6" stroke-dasharray="3 2"/>`).join('');
    if (step === 'inspect') s += `<circle cx="150" cy="30" r="18" fill="#86e1ff" fill-opacity=".25" stroke="#2558e6" stroke-width="2.4"/><path d="M163 43 L176 56" stroke="#2558e6" stroke-width="3" stroke-linecap="round"/><line x1="0" x2="${W}" y1="20" y2="20" stroke="#2fb3c9" stroke-width="1" stroke-dasharray="4 4"><animate attributeName="y1" values="10;56;10" dur="3s" repeatCount="indefinite"/><animate attributeName="y2" values="10;56;10" dur="3s" repeatCount="indefinite"/></line>`;
    return s + '</svg>';
  }

  // ---------- 5 · Wafer test ----------
  const R = 196, DW = 30, DH = 24;
  function dies() {
    const list = [];
    for (let j = 0; j * DH < 2 * R; j++) for (let i = 0; i * DW < 2 * R; i++) {
      const x = -R + i * DW, y = -R + j * DH;
      if ([[x, y], [x + DW, y], [x, y + DH], [x + DW, y + DH]].every(([a, b]) => Math.hypot(a, b) < R - 6)) {
        const edge = Math.hypot(x + DW / 2, y + DH / 2) / R, h = ((i * 7919 + j * 104729 + i * j * 31) % 97) / 97;
        list.push({ x, y, row: j, pass: h > 0.16 + Math.max(0, edge - 0.7) * 0.9 });
      }
    }
    return list;
  }
  function test() {
    let s = `<defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9d6f5"/><stop offset=".45" stop-color="#5a7fd8"/><stop offset=".7" stop-color="#2a3f86"/><stop offset="1" stop-color="#7f9fe6"/></linearGradient></defs>`;
    s += `<ellipse cx="0" cy="${R + 18}" rx="${R * 0.85}" ry="14" fill="#5c7bd6" opacity=".14"/><circle r="${R + 4}" fill="#c4ccd8"/><circle r="${R}" fill="url(#wg)"/><path d="M-8 ${R - 1} A8 8 0 0 1 8 ${R - 1}" fill="#c4ccd8"/>`;
    s += dies().map((d, k) => `<rect class="die" data-die="${k}" x="${d.x + 1}" y="${d.y + 1}" width="${DW - 2}" height="${DH - 2}" rx="1.5"/>`).join('');
    s += `<rect class="probe" x="${-R}" y="${-R}" width="${2 * R}" height="${DH}" fill="#86e1ff" opacity="0"/>`;
    return { vb: [-260, -230, 520, 470], svg: s, spots: {} };
  }

  // ---------- 6 · Packaging ----------
  function assembly() {
    const G = (cls, dy, inner) => `<g class="alayer ${cls}" style="--dy:${dy}px">${inner}</g>`;
    let s = Art.defs() + `<ellipse cx="0" cy="${P(0, 0, 0)[1] + 80}" rx="190" ry="40" fill="#5c7bd6" opacity=".12"/>`;
    s += G('sub', 0, box(-76, -76, 0, 152, 152, 8, '#2b7d66', { top: 'url(#gSub)' }) + Array.from({ length: 10 }, (_, i) => line(P(-70 + i * 15, -76, 8), P(-70 + i * 15, 76, 8), '#3f9a78', 0.5)).join(''));
    s += G('int', -95, `<g transform="translate(0 -8)">${box(-54, -54, 0, 108, 108, 5, COL.inter, { top: 'url(#gInter)' })}</g>`);
    // painter's order: the stacks behind the die (smaller x), the die, then the stacks in front
    const stacks = x => [0, 1, 2].map(j => box(x, -40 + j * 27, 0, 24, 25, 16, COL.hbm, { top: '#3a3f47' })).join('');
    const chips = `<g transform="translate(0 -13)">${stacks(-46)}${box(-16, -40, 0, 32, 80, 7, COL.die, { top: 'url(#gDie)', left: '#18305f', right: '#10234a' })}${stacks(22)}</g>`;
    s += G('chips', -205, chips);
    // labels sit beside each layer in the spread-out state
    return { vb: [-300, -320, 600, 490], svg: s, spots: { comp: [150, -250], hbm: [-175, -220], int: [180, -112], sub: [0, 105] } };
  }

  // ---------- 7 · AI server ----------
  function server() {
    let s = `<ellipse cx="${P(0, 0, 0)[0]}" cy="${P(0, 0, 0)[1] + 40}" rx="300" ry="60" fill="#5c7bd6" opacity=".1"/>`;
    s += box(-210, -96, 0, 420, 192, 6, '#3a4150', { top: '#4f586a' });
    s += box(-210, -96, 6, 420, 5, 22, '#4a5262', { top: '#6b7486' }) + box(-210, -96, 6, 5, 192, 22, '#4a5262', { top: '#6b7486' });
    // CPUs with heat sinks and memory
    for (let k = 0; k < 2; k++) {
      const y = -74 + k * 86;
      s += box(-190, y, 6, 52, 52, 4, '#2a3140', { top: '#3a4150' });
      for (let f = 0; f < 7; f++) s += box(-186 + f * 7, y + 4, 10, 3, 44, 22, '#9aa6b5', { top: '#d0d7e0' });
      for (let m = 0; m < 6; m++) s += box(-128 + m * 6, y - 2, 6, 3, 56, 14, '#1d6a52', { top: '#2a8a69' });
    }
    // eight GPU modules on the baseboard, with cold plates
    s += box(-76, -90, 6, 216, 180, 3, COL.board, { top: 'url(#gBoard)' });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = -70 + c * 52, y = -82 + r * 88;
      s += box(x, y, 9, 44, 74, 5, '#1e3d8a', { top: '#2c5bd0' }) + box(x + 6, y + 10, 14, 32, 54, 6, '#b9c3cf', { top: '#e3e8ee' }) + disc(x + 22, y + 37, 20, 6, '#8fb0ea');
    }
    // network cards at the back
    for (let n = 0; n < 8; n++) s += box(150, -88 + n * 22, 6, 46, 16, 26, '#2a5bd0', { top: '#4f7ee0' }) + faceX(196.2, -86 + n * 22, -74 + n * 22, 10, 22, '#d9a641');
    // coolant pipes over the cold plates
    const pipe = (y, c) => `<path d="M${P(-80, y, 34).join(' ')} L${P(140, y, 34).join(' ')}" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M${P(-80, y, 34).join(' ')} L${P(140, y, 34).join(' ')}" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="6 10" fill="none"><animate attributeName="stroke-dashoffset" from="0" to="${c === '#3b82f6' ? -32 : 32}" dur="1s" repeatCount="indefinite"/></path>`;
    s += pipe(-42, '#3b82f6') + pipe(-30, '#e8613d') + pipe(46, '#3b82f6') + pipe(58, '#e8613d');
    return { vb: [-360, -190, 720, 360], svg: s, spots: { gpus: P(30, -40, 70), cpus: P(-164, -20, 70), net: P(172, 0, 70), cool: P(150, 52, 44) } };
  }

  // ---------- 8 · Data center ----------
  function datacenter() {
    let s = box(-280, -190, -6, 560, 380, 6, '#d3dbe8', { top: '#eef1f6' }) + floorGrid(-280, -190, 560, 380, 0, 24, '#dfe5ee');
    s += faceY(-190, -280, 280, 0, 150, '#f3f6fb') + faceX(-280, -190, 190, 0, 150, '#e6ecf5');
    let n = 0;
    for (const y of [-150, -40, 70]) {
      for (let k = 0; k < 7; k++) {
        const x = -250 + k * 40;
        s += box(x, y, 0, 36, 44, 104, '#232a36', { top: '#3c4657', left: '#1a2029' });
        for (let r = 0; r < 12; r++) s += faceY(y + 44.2, x + 4, x + 32, 8 + r * 8, 12 + r * 8, r % 4 === 3 ? '#5fd4f0' : '#2a4fa8', r % 2 ? `class="blink" style="animation-delay:${(n++ * 0.23) % 1.6}s"` : '');
      }
      s += `<path d="M${P(-250, y + 22, 124).join(' ')} L${P(30, y + 22, 124).join(' ')}" stroke="#3b82f6" stroke-width="4" fill="none"/>`;
      s += line(P(-250, y + 22, 104), P(-250, y + 22, 124), '#8a96a8', 1.5) + line(P(30, y + 22, 104), P(30, y + 22, 124), '#8a96a8', 1.5);
    }
    s += cyl(170, -120, 0, 26, 60, '#dfe5ee') + cyl(170, -50, 0, 26, 60, '#dfe5ee') + `<path d="M${P(170, -120, 60).join(' ')} L${P(30, -128, 124).join(' ')}" stroke="#3b82f6" stroke-width="4" fill="none"/>`;
    return { vb: [-420, -395, 840, 645], svg: s, spots: { gpu: P(-110, 114, 112), cool: P(170, -85, 80) } };
  }

  const draw = (id, sub) => ({ design, transfer, foundry, fab: () => fab(sub), test, assembly, server, datacenter })[id]();
  return { draw, dies, crossSection };
})();
