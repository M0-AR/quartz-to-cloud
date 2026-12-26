// Reading pages: Inside HBM, the six stages, materials and their uses, the fab's tools, GPU vs TPU.
const Pages = (() => {
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = (tag, ic, title, lead, extra = '') => `<section class="pg-hero"><span class="tag caps">${icon(ic, 15)} ${tag}</span><h1>${title}</h1><p>${lead}</p>${extra}</section>`;
  let timer = null;
  function stop() { clearInterval(timer); timer = null; }

  // ---------- Inside HBM ----------
  const HBM_LAYERS = [
    ['dram', 'DRAM dies', 'Eight memory dies, each ground to about 30 µm. Every one stores bits as charge in billions of tiny capacitors.'],
    ['tsv', 'Vertical links', 'Through-silicon vias: copper pillars that pass straight through each die, so all eight layers share one short, wide bus.'],
    ['base', 'Base die', 'A logic die at the bottom. It buffers data, checks it and drives the 1024 data wires that leave the stack.'],
    ['inter', 'Interposer', 'Not part of the stack itself: the silicon wiring layer underneath that carries the data a few millimetres to the GPU.']
  ];
  const MEMS = [
    ['Cache', 'On the die', '50 MB', 'H100 L2 cache', 'Fastest of all, but tiny. It holds the numbers being worked on right now, never a whole model.', 4],
    ['HBM', 'Beside the die', '141 GB', 'H200 · 4.8 TB/s', 'Large and very fast. The usual home of a model’s weights while it runs on a data-center GPU.', 3],
    ['GDDR', 'On the card', '24 GB', 'RTX 4090 · GDDR6X, about 1 TB/s', 'Cheaper chips around a gaming GPU. Enough for small models; larger ones must be squeezed or split.', 2],
    ['System RAM', 'On the motherboard', 'Up to TBs', 'Server DDR5 · a few hundred GB/s', 'Huge but far away. Models load from here, but generating text from it is slow.', 1]
  ];
  const H200 = { gb: 141, tbs: 4.8 };
  const hst = { layer: 'dram', size: 7, bytes: 2 };

  function hbmArt() {
    const { box, disc, P, COL } = Art;
    let s = `<svg viewBox="-150 -230 300 330" class="hbm3d" role="img" aria-label="An HBM stack: eight DRAM dies on a base die, standing on the interposer">`;
    s += `<g class="ly inter">${box(-40, -40, -6, 180, 130, 6, COL.inter, { top: '#c98650' })}</g>`;
    s += `<g class="ly base">${box(0, 0, 0, 100, 70, 9, '#3d6e5e', { top: '#4d8a74' })}</g>`;
    s += '<g class="ly tsv">';
    for (let t = 0; t < 6; t++) { const [x, y] = P(20 + t * 12, 35, 9); s += `<rect x="${(x - 1).toFixed(1)}" y="${(y - 56).toFixed(1)}" width="2" height="56" fill="#d9a641"/>`; }
    s += '</g>';
    for (let i = 0; i < 8; i++) {
      const z = 9 + i * 7;
      s += `<g class="ly dram" style="--i:${i}">${box(0, 0, z, 100, 70, 5.5, COL.hbm, { top: '#41474f' })}`;
      for (let t = 0; t < 6; t++) s += disc(20 + t * 12, 35, z + 5.5, 1.6, '#d9a641', 'class="via"');
      s += '</g>';
    }
    return s + '</svg>';
  }
  function hbmCalc() {
    const gb = hst.size * hst.bytes, fits = gb <= H200.gb, ms = gb / (H200.tbs * 1000) * 1000, gpus = Math.ceil(gb / H200.gb);
    const fill = Math.min(100, gb / H200.gb * 100);
    return `<div class="seg" role="group" aria-label="Model size">${[7, 32, 70, 100].map(n => `<button data-size="${n}" aria-pressed="${hst.size === n}">${n}B</button>`).join('')}</div>
      <div class="seg" role="group" aria-label="Number format">${[[2, '16-bit · 2 bytes'], [1, '8-bit · 1 byte']].map(([b, l]) => `<button data-bytes="${b}" aria-pressed="${hst.bytes === b}">${l}</button>`).join('')}</div>
      <div class="cap-bar" role="img" aria-label="${gb} GB of weights in ${H200.gb} GB of HBM"><i class="${fits ? '' : 'over'}" style="width:${fill}%"></i><span>${gb} GB of weights</span><span>${H200.gb} GB</span></div>
      <dl class="calc-out">
        <div><dt>Weights</dt><dd>${hst.size}B × ${hst.bytes} byte${hst.bytes > 1 ? 's' : ''} = <b>${gb} GB</b></dd></div>
        <div><dt>${fits ? 'Left for the KV cache and activations' : 'Does it fit on one H200?'}</dt><dd><b>${fits ? (H200.gb - gb) + ' GB' : `No: it needs ${gpus} GPUs`}</b></dd></div>
        <div><dt>One full read of the weights at ${H200.tbs} TB/s</dt><dd><b>${ms.toFixed(1)} ms</b>${fits ? ` · at best about ${Math.floor(1000 / ms)} tokens a second for one user` : ' on each GPU’s share, if split evenly'}</dd></div>
      </dl>
      <p class="fine">An ideal estimate: each new token (a word or part of one) needs every weight read once. Real systems batch many users together and lose some speed to other work.</p>`;
  }
  function hbm(main) {
    const L = HBM_LAYERS.find(l => l[0] === hst.layer);
    main.innerHTML = `<div class="pg" data-pg="hbm">
      ${hero('Memory', 'memory-stick', 'Inside HBM', 'High-bandwidth memory is a tower of DRAM dies that stands right beside the GPU. It is the reason a large model can run at all, and often the reason it runs no faster.')}
      <section class="pg-two"><div class="pg-art hbm-stage${hst.layer ? ' sel-' + hst.layer : ''}">${hbmArt()}</div>
        <div><div class="seg" role="group" aria-label="Layer">${HBM_LAYERS.map(([id, n]) => `<button data-layer="${id}" aria-pressed="${hst.layer === id}">${n}</button>`).join('')}</div>
          <div class="pg-card" aria-live="polite"><b>${L[1]}</b><p>${L[2]}</p></div>
          <p class="count"><b>8</b> DRAM dies + <b>1</b> base die</p>
          <div class="chips"><button class="btn" id="stack-anim">${icon('layers', 17)} Stack the layers</button><button class="btn pale" data-go="gpu/hbm/stack">${icon('scan-search', 17)} See it in the GPU</button></div>
          <h3>Who makes HBM</h3><div class="chips">${['hynix', 'micron', 'samsung'].map(coChip).join('')}</div></div></section>
      <section><h2 class="ov-h">Which memory holds a model?</h2><div class="mem-grid">${MEMS.map(([n, where, cap, ex, t, speed]) => `<article class="mem-card${n === 'HBM' ? ' hi' : ''}"><span class="tag">${where}</span><h3>${n}</h3><div class="big">${cap}</div><small>${ex}</small><p>${t}</p><div class="spd" aria-label="Relative speed ${speed} of 4">${[1, 2, 3, 4].map(k => `<i class="${k <= speed ? 'on' : ''}"></i>`).join('')}<span>speed</span></div></article>`).join('')}</div></section>
      <section><h2 class="ov-h">Will a model fit on one H200?</h2><div class="pg-card hcalc" id="hbm-calc">${hbmCalc()}</div></section>
      <section class="pg-links"><button class="chip" data-go="stage/pack">${icon('package', 16)} How memory is packaged</button><button class="chip" data-go="trip/assembly">${icon('route', 16)} See it in the factory tour</button><button class="chip" data-go="made/risk/hynix/first">${icon('triangle-alert', 16)} What if SK hynix stopped?</button></section>
      ${srcBlock('hbm hynix micron h200 rtx4090 hopper')}</div>`;
    const pg = $('.pg', main);
    pg.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.layer) { hst.layer = t.dataset.layer; history.replaceState(null, '', '#hbm/' + hst.layer); hbm(main); return main.insertAdjacentHTML('beforeend', journeyStrip()); }
      if (t.dataset.size || t.dataset.bytes) { if (t.dataset.size) hst.size = +t.dataset.size; if (t.dataset.bytes) hst.bytes = +t.dataset.bytes; $('#hbm-calc', pg).innerHTML = hbmCalc(); }
      if (t.id === 'stack-anim') { const a = $('.hbm-stage', pg); a.classList.remove('building'); void a.offsetWidth; if (!calm()) a.classList.add('building'); }
    });
    document.title = `Inside HBM · ${SITE}`;
  }

  // ---------- six stages ----------
  const STAGE_LIST = [
    { id: 'raw', name: 'Raw materials', art: 'quartz', chain: 'wafers', trip: 'foundry', who: 'wacker sumco shin air aji',
      lead: 'Before any chip exists, someone has to dig up quartz, ores and minerals, and refine them to a purity few other industries ever need.',
      q: 'How does rock become a wafer?',
      steps: [['Mine quartz', 'Very pure quartz rock is quarried and crushed.', 'quartz'], ['Make silicon metal', 'An arc furnace strips the oxygen away, leaving silicon about 99% pure.', 'poly'], ['Purify it', 'Chemical refining raises purity to about eleven nines: one stray atom in a hundred billion.', 'poly'], ['Grow and slice', 'A single crystal is pulled from the melt, sliced into 300 mm wafers and polished mirror-flat.', 'wafer']],
      out: ['Polished silicon wafers', 'Blank 300 mm discs, plus ultrapure gases, chemicals and metals, delivered to fabs.', 'wafer'],
      links: [['made/minerals/trace/1', 'route', 'Trace silicon on the map'], ['uses', 'gem', 'Materials and their uses']] },
    { id: 'design', name: 'Chip design', art: 'design', chain: 'design', trip: 'design', who: 'nvidia amd google synopsys cadence',
      lead: 'A GPU is first a very large drawing. Teams spend years deciding what it should do and turning that into a layout a factory can print.',
      q: 'Who decides what a GPU can do?',
      steps: [['Set the goals', 'Architects pick the number of compute units, the memory, the links and the power budget.', 'design'], ['Write it as code', 'Engineers describe every block in a hardware description language.', 'design'], ['Test before building', 'Simulators and emulators run real software on the design long before any silicon exists.', 'server'], ['Lay it out', 'Software places billions of transistors and wires, checks the rules and writes the final files.', 'mask']],
      out: ['A finished layout', 'Design files are turned into a set of photomasks, one for each patterned layer.', 'mask'],
      links: [['trip/design', 'play', 'Visit design in the tour']] },
    { id: 'tools', name: 'Fab equipment', art: 'scanner', chain: 'tools', trip: 'fab/expose', who: 'asml zeiss trumpf tel lam applied kla',
      lead: 'Fabs do not build their own machines. A small group of equipment makers supply the tools, and one of them builds every EUV scanner.',
      q: 'What does ASML actually build?',
      steps: [['Make the light', 'A laser hits droplets of molten tin, which flash into a plasma that gives off 13.5 nm light.', 'tin'], ['Steer it with mirrors', 'No lens works at this wavelength, so curved mirrors guide the light through a vacuum.', 'mask'], ['Move mask and wafer', 'Stages scan the mask and the wafer in step, matching positions to a few nanometres.', 'scanner'], ['Print the pattern', 'The pattern is shrunk four times and printed field by field across the wafer.', 'wafer']],
      out: ['A working scanner', 'Shipped in pieces, rebuilt inside the fab and tuned for months before it prints chips.', 'scanner'],
      links: [['fab', 'wrench', 'Explore all the tools']] },
    { id: 'fab', name: 'Fabrication', art: 'fab', chain: 'logic', trip: 'fab/coat', who: 'tsmc samsung intel hynix micron',
      lead: 'A fab builds a chip one thin layer at a time. The same few steps repeat again and again until the wafer carries a complete circuit.',
      q: 'What happens inside a fab?',
      steps: [['Coat', 'A thin film of light-sensitive resist is spun onto the wafer.', 'coat'], ['Expose', 'A scanner prints one layer’s pattern into the resist.', 'scanner'], ['Etch and fill', 'Plasma carves the pattern; new films and metals are laid into it.', 'etch'], ['Check and repeat', 'The wafer is inspected, cleaned and polished, then the loop starts again for the next layer.', 'inspect']],
      out: ['Finished wafers', 'Each wafer holds dozens of large GPU dies. They are probed, and the good ones are marked.', 'rainbow'],
      links: [['trip/fab/coat', 'play', 'Walk the fab floor'], ['fab', 'wrench', 'Explore the fab’s tools']] },
    { id: 'pack', name: 'Packaging', art: 'package', chain: 'package', trip: 'assembly', who: 'tsmc hynix micron samsung ase amkor ibiden advantest',
      lead: 'An AI GPU is not one chip. The compute die and its memory are joined side by side on a slab of silicon, then mounted and tested as one package.',
      q: 'Why does memory sit beside the GPU?',
      steps: [['Keep only good dies', 'Dies are tested on the wafer and only working ones go forward.', 'dice'], ['Stack the memory', 'Thinned DRAM dies are stacked on a base die and joined with vertical links.', 'hbm'], ['Join on the interposer', 'Die and memory stacks are bonded to a silicon interposer, millimetres apart, so thousands of short wires can link them.', 'interposer'], ['Mount and test', 'The interposer goes onto a substrate, gets a lid, and the whole package is tested.', 'tester']],
      out: ['A tested GPU package', 'Compute die, memory, interposer and substrate as one part, ready for a board.', 'package'],
      links: [['hbm', 'memory-stick', 'See inside HBM'], ['gpu/interposer/wiring', 'scan-search', 'Follow one read']] },
    { id: 'servers', name: 'AI servers', art: 'server', chain: 'server', trip: 'datacenter', who: 'foxconn wistron dell super nvidia aws',
      lead: 'A package on its own does nothing. It needs power, cooling, a network and a building before anyone can use it.',
      q: 'When can the chip run a model?',
      steps: [['Build the module', 'The package goes onto a board with its power regulators.', 'module'], ['Fill a server', 'Eight modules, host CPUs, network cards and cooling share one chassis.', 'server'], ['Wire the racks', 'Racks join many servers with fast links, power and often liquid cooling.', 'rack'], ['Load a model', 'Weights are copied into HBM, and requests start to arrive.', 'hbm']],
      out: ['A running AI cluster', 'Usually rented by the hour, which is where most people meet the chip.', 'rack'],
      links: [['trip/datacenter', 'play', 'Visit the data center'], ['gpu', 'cpu', 'Take a GPU apart']] }
  ];
  function stage(main, id) {
    const k = Math.max(0, STAGE_LIST.findIndex(s => s.id === id)), s = STAGE_LIST[k], prev = STAGE_LIST[k - 1], next = STAGE_LIST[k + 1];
    main.innerHTML = `<div class="pg" data-pg="stage">
      <ol class="stage-rail" aria-label="Stages">${STAGE_LIST.map((x, j) => `<li><button data-go="stage/${x.id}" aria-current="${j === k ? 'step' : 'false'}" class="${j < k ? 'done' : ''}"><i>${j + 1}</i><span>${x.name}</span></button></li>`).join('')}</ol>
      <section class="pg-hero with-art"><div><span class="tag caps">${icon('factory', 15)} Stage ${k + 1} of ${STAGE_LIST.length}</span><h1>${s.name}</h1><p>${s.lead}</p>
        <h3>Who’s involved</h3><div class="chips">${s.who.split(' ').map(coChip).join('')}</div></div><div class="pg-art">${Art.thumb(s.art, 220)}</div></section>
      <section><h2 class="ov-h">${s.q}</h2><ol class="steps4">${s.steps.map(([t, x, a], j) => `<li>${Art.thumb(a, 76)}<span class="k">${j + 1}</span><b>${t}</b><p>${x}</p></li>`).join('')}</ol></section>
      <section class="pg-out"><div>${Art.thumb(s.out[2], 110)}</div><div><span class="tag">${icon('package', 15)} What comes out</span><h3>${s.out[0]}</h3><p>${s.out[1]}</p></div></section>
      <section class="pg-links">${s.links.map(([g, ic, l]) => `<button class="chip" data-go="${g}">${icon(ic, 16)} ${l}</button>`).join('')}<button class="chip" data-go="made/supply/${s.chain}">${icon('workflow', 16)} On the supply chain</button></section>
      <nav class="pg-pn">${prev ? `<button class="btn pale" data-go="stage/${prev.id}">${icon('chevron-left', 17)} ${prev.name}</button>` : '<span></span>'}${next ? `<button class="btn" data-go="stage/${next.id}">${next.name} ${icon('chevron-right', 17)}</button>` : `<button class="btn" data-go="overview">${icon('users', 17)} Who makes a GPU?</button>`}</nav></div>`;
    document.title = `${s.name} · ${SITE}`;
  }

  // ---------- materials and their uses ----------
  const USE_CATS = [['all', 'All'], ['compute', 'Compute die'], ['hbm', 'HBM'], ['pack', 'Packaging'], ['board', 'Board'], ['cool', 'Cooling'], ['fab', 'Fab process']];
  const MAT_USES = {
    si: [['compute', 'Compute die wafers', 'gpu/compute'], ['hbm', 'DRAM dies', 'gpu/hbm/stack'], ['pack', 'Interposer', 'gpu/interposer/wiring']],
    cu: [['compute', 'On-chip wiring', 'gpu/compute'], ['pack', 'Substrate layers', 'gpu/substrate/layers'], ['board', 'Board traces', 'gpu/board/power'], ['cool', 'Cold plates', 'trip/server']],
    co: [['compute', 'Smallest contacts', 'gpu/compute']],
    w: [['compute', 'Contact plugs', 'gpu/compute'], ['hbm', 'Plugs in DRAM', 'gpu/hbm/stack']],
    ta: [['compute', 'Barrier films', 'gpu/compute']],
    sn: [['pack', 'Solder bumps', 'gpu/interposer/wiring'], ['board', 'Solder balls', 'gpu/substrate/layers'], ['fab', 'EUV light source', 'stage/tools']],
    ag: [['pack', 'Solder alloy', 'gpu/substrate/layers'], ['board', 'Solder joints', 'gpu/board']],
    au: [['board', 'Connector fingers', 'gpu/board']],
    al: [['cool', 'Heat-sink fins and chassis', 'trip/server']],
    f: [['fab', 'Etch and clean chemicals', 'trip/fab/etch']]
  };
  function uses(main, cat) {
    cat = USE_CATS.some(c => c[0] === cat) ? cat : 'all';
    const rows = CHAIN_MATS.map(matByKey).filter(m => cat === 'all' || MAT_USES[m.key].some(u => u[0] === cat));
    main.innerHTML = `<div class="pg" data-pg="uses">
      ${hero('Materials', 'gem', 'Materials and their uses', 'Ten raw materials, where some of them are mined, and the part of the GPU each one ends up in. Pick a part to see only its materials.')}
      <div class="seg wrap" role="group" aria-label="Filter by part">${USE_CATS.map(([id, n]) => `<button data-cat="${id}" aria-pressed="${cat === id}">${n}</button>`).join('')}</div>
      <table class="uses"><thead><tr><th>Material</th><th>Selected origins</th><th>Used in</th></tr></thead><tbody>
      ${rows.map(m => `<tr><td><button class="mat-btn" data-open="mat:${m.key}">${Art.thumb(m.art, 40)}<span><b>${m.name}</b><small>${m.form}</small></span></button></td>
        <td><button class="chip" data-go="made/minerals/m/${m.key}">${icon('map-pin', 15)} ${m.producers.slice(0, 3).map(([cc]) => MINE_SITES[cc][0]).join(', ')}</button></td>
        <td><div class="chips">${MAT_USES[m.key].filter(u => cat === 'all' || u[0] === cat).map(([, l, g]) => `<button class="chip" data-go="${g}">${l}</button>`).join('')}</div></td></tr>`).join('')}
      </tbody></table>
      <p class="fine">Origins are the largest mine producers (USGS, 2025), not proof that a given chip’s metal came from there. For silicon they are example quartz sources.</p>
      <section class="pg-links"><button class="chip" data-open="matcmp">${icon('list', 16)} Compare materials</button><button class="chip" data-go="made/minerals">${icon('globe', 16)} Minerals map</button><button class="chip" data-go="stage/raw">${icon('factory', 16)} Stage 1: Raw materials</button></section>
      ${srcBlock('usgs')}</div>`;
    $('.pg', main).addEventListener('click', e => { const t = e.target.closest('[data-cat]'); if (t) go(t.dataset.cat === 'all' ? 'uses' : 'uses/' + t.dataset.cat); });
    document.title = `Materials and their uses · ${SITE}`;
  }

  // ---------- the fab's tools ----------
  const EUV_PARTS = [['trumpf', 'CO₂ drive laser', 'Ditzingen, Germany', 'Fires tens of thousands of pulses a second at the tin droplets.'],
    ['zeiss', 'Mirror optics', 'Oberkochen, Germany', 'Polished so smooth that, scaled up to the size of Germany, the largest bump would be about a tenth of a millimetre high.'],
    ['asml', 'Mask stage', 'Wilton, Connecticut, US', 'Holds the photomask and races it back and forth during each scan.'],
    ['asml', 'Tin droplet source', 'San Diego, California, US', 'Shoots tiny droplets of molten tin into the laser’s path to make the light.']];
  const ROUTE = ['mask', 'coat', 'expose', 'etch', 'deposit', 'polish', 'clean', 'inspect', 'dice', 'test'];
  const LOOP = ['coat', 'expose', 'etch', 'deposit', 'polish', 'clean', 'inspect'];
  const fst = { i: -1, layer: 0 };
  function loopArt() {
    const n = LOOP.length, R = 150;
    const pos = k => { const a = -Math.PI / 2 + k * 2 * Math.PI / n; return [Math.cos(a) * R, Math.sin(a) * R * 0.62]; };
    let s = `<svg viewBox="-210 -135 420 280" class="loop" role="img" aria-label="The wafer loops through seven tools, once for every layer">`;
    s += `<ellipse cx="0" cy="0" rx="${R}" ry="${R * 0.62}" fill="none" stroke="#c9d6f5" stroke-width="3" stroke-dasharray="6 6"/>`;
    LOOP.forEach((id, k) => { const [x, y] = pos(k), e = EQUIPMENT.find(q => q.id === id); s += `<g class="stn${fst.i % n === k ? ' on' : ''}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="24" fill="#fff" stroke="#b9c9f5" stroke-width="2"/><g transform="scale(.32) translate(0 -6)">${Art.thumb(e.art, 120).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><text y="40" text-anchor="middle" class="svgs">${e.name.split(' ')[0]}</text></g>`; });
    const [wx, wy] = pos(Math.max(0, fst.i) % n);
    s += `<g class="wafer-dot" style="transform:translate(${wx.toFixed(1)}px,${wy.toFixed(1)}px)"><circle r="9" fill="#2558e6" stroke="#fff" stroke-width="3"/></g>`;
    s += `<text x="0" y="-4" text-anchor="middle" class="svgt">Layer ${fst.layer}</text><text x="0" y="16" text-anchor="middle" class="svgs">${fst.i < 0 ? 'Press play' : EQUIPMENT.find(q => q.id === LOOP[fst.i % n]).name}</text>`;
    return s + '</svg>';
  }
  function stepLoop(pg) { fst.i++; if (fst.i % LOOP.length === 0) fst.layer++; $('#loop', pg).innerHTML = loopArt(); }
  function fab(main) {
    stop(); fst.i = -1; fst.layer = 0;
    main.innerHTML = `<div class="pg" data-pg="fab">
      ${hero('Fab equipment', 'wrench', 'Explore the fab', 'A leading-edge fab holds hundreds of machines from a handful of specialist makers. One of them, the EUV scanner, is made by only one company in the world.')}
      <section class="pg-two"><div class="pg-art">${Art.thumb('scanner', 260)}</div><div><span class="tag">${icon('sparkles', 15)} The hardest machine</span><h2>An EUV scanner</h2>
        <p>About the size of a bus and assembled from parts made across several countries. Four of the most important come from these places:</p>
        <ul class="contrib">${EUV_PARTS.map(([co, part, where, t]) => `<li><button data-open="co:${co}">${mark(co)}</button><div><b>${part}</b><small>${COMPANIES[co].name} · ${where}</small><p>${t}</p></div></li>`).join('')}</ul>
        <div class="chips"><button class="chip" data-go="stage/tools">${icon('factory', 16)} How a scanner prints</button><button class="chip" data-go="made/risk/zeiss/first">${icon('triangle-alert', 16)} What if ZEISS stopped?</button></div></div></section>
      <section><h2 class="ov-h">What else does a fab need?</h2><div class="tool-grid">${ROUTE.map((id, k) => { const e = EQUIPMENT.find(q => q.id === id); return `<button class="tool" data-open="eq:${id}">${Art.thumb(e.art, 72)}<span class="k">${k + 1}</span><b>${e.name}</b><small>${mark(e.company)} ${COMPANIES[e.company].name}</small></button>`; }).join('')}</div></section>
      <section class="pg-two"><div id="loop" class="pg-art">${loopArt()}</div><div><h2>Why does a wafer keep moving?</h2>
        <p>Each tool does one job. To build a single layer, the wafer visits the coater, the scanner, the etcher, deposition, polishing, cleaning and inspection, then starts again for the next layer.</p>
        <p>A leading-edge chip has dozens of patterned layers, so a wafer spends around three months travelling between machines, carried overhead in sealed pods.</p>
        <div class="chips"><button class="btn" id="loop-play">${icon('play', 17)} Play the route</button><button class="btn pale" id="loop-step">${icon('skip-forward', 17)} One step</button></div></div></section>
      ${srcBlock('euv asml lam kla amat tel disco adv')}</div>`;
    const pg = $('.pg', main);
    pg.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.id === 'loop-step') { stop(); $('#loop-play', pg).innerHTML = icon('play', 17) + ' Play the route'; stepLoop(pg); }
      if (t.id === 'loop-play') {
        if (timer) { stop(); t.innerHTML = icon('play', 17) + ' Play the route'; return; }
        t.innerHTML = icon('pause', 17) + ' Pause'; stepLoop(pg);
        timer = setInterval(() => { stepLoop(pg); if (fst.layer > 3) { stop(); t.innerHTML = icon('rotate-ccw', 17) + ' Play again'; fst.i = -1; fst.layer = 0; } }, calm() ? 1600 : 900);
      }
    });
    document.title = `Explore the fab · ${SITE}`;
  }

  // ---------- GPU vs TPU ----------
  const BOTH = [['silicon', 'Silicon', 'wafer', 'Both are made from the same 300 mm wafers on leading-edge processes at TSMC.'],
    ['hbm', 'HBM', 'hbm', 'Both keep their weights in HBM stacks beside the die, from the same three memory makers.'],
    ['package', 'Package', 'package', 'Both join die and memory on an interposer, using advanced packaging such as CoWoS.'],
    ['cooling', 'Cooling', 'sink', 'Both draw hundreds of watts per chip, and the newest racks of both are liquid cooled.']];
  const tst = { tab: 'silicon' };
  function arrays() {
    let g = '<svg viewBox="0 0 220 150" class="floor" role="img" aria-label="Many small independent lanes">';
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) g += `<rect x="${8 + i * 17.5}" y="${8 + j * 19}" width="13" height="14" rx="2" fill="${j === 6 ? '#2fb3c9' : '#6aa2f4'}"/>`;
    let t = '<svg viewBox="0 0 220 150" class="floor" role="img" aria-label="One large grid where data flows from cell to cell">';
    for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) t += `<rect class="sys" style="--d:${(i + j) * 0.12}s" x="${12 + i * 20}" y="${8 + j * 19}" width="16" height="16" rx="2" fill="#f0a15a"/>`;
    for (let i = 0; i < 10; i++) t += `<path d="M ${20 + i * 20} 0 v 6" stroke="#d97b2c" stroke-width="2"/>`;
    return [g + '</svg>', t + '</svg>'];
  }
  function tpu(main, tab) {
    if (BOTH.some(b => b[0] === tab)) tst.tab = tab;
    const B = BOTH.find(b => b[0] === tst.tab), [ga, ta] = arrays();
    main.innerHTML = `<div class="pg" data-pg="tpu">
      ${hero('Compare', 'arrow-left-right', 'GPU vs. TPU', 'NVIDIA sells general-purpose GPUs to everyone. Google designs its own TPUs and rents them through its cloud. Inside they are built quite differently, but they depend on the same supply chain.')}
      <section><h2 class="ov-h">What both need</h2><div class="seg" role="group" aria-label="Shared need">${BOTH.map(([id, n]) => `<button data-tab="${id}" aria-pressed="${tst.tab === id}">${n}</button>`).join('')}</div>
        <div class="pg-card row">${Art.thumb(B[2], 96)}<p>${B[3]}</p></div></section>
      <section><h2 class="ov-h">The same metals</h2><div class="chips">${['cu', 'co', 'w'].map(k => { const m = matByKey(k); return `<button class="chip" data-open="mat:${k}">${Art.thumb(m.art, 26)} ${m.name} · ${m.use.toLowerCase()}</button>`; }).join('')}</div></section>
      <section><h2 class="ov-h">What changes inside</h2><div class="vs2">
        <article class="pg-card"><h3>${icon('cpu', 18)} GPU: many lanes</h3>${ga}<p>Thousands of small, programmable lanes, plus tensor cores for matrix maths. Each lane can run different code, so the chip handles graphics, simulation and AI.</p><button class="chip" data-go="gpu/compute/sm">${icon('scan-search', 16)} Inside one SM</button></article>
        <article class="pg-card"><h3>${icon('layout-grid', 18)} TPU: one big grid</h3>${ta}<p>A large systolic array: numbers enter at the edges and pass from cell to cell, each cell adding its multiply to the sum. Very efficient for matrix maths, less flexible for anything else.</p><button class="chip" data-open="co:google">${mark('google')} Google</button></article></div></section>
      <section><h2 class="ov-h">Side by side</h2><table class="cmp"><thead><tr><th></th><th>GPU (NVIDIA)</th><th>TPU (Google)</th></tr></thead><tbody>${TPU_COMPARE.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></section>
      <section><h2 class="ov-h">Example accelerators</h2><div class="accels">${ACCELS.map(([co, n, kind, t, mem]) => `<article class="pg-card"><div class="acc-h">${mark(co)}<span class="tag">${kind}</span></div><h3>${n}</h3><p>${t}</p><p class="acc-m">${icon('layers', 16)} ${mem}</p></article>`).join('')}</div>
        <p class="pg-note">These chips come from different years and generations, so read them as examples of design choices, not as a ranking.</p></section>
      ${srcBlock('tpu tpupaper hopper cowos ' + ACCELS.map(a => a[5]).join(' '))}</div>`;
    $('.pg', main).addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) { history.replaceState(null, '', '#tpu/' + t.dataset.tab); tpu(main, t.dataset.tab); main.insertAdjacentHTML('beforeend', journeyStrip()); } });
    document.title = `GPU vs. TPU · ${SITE}`;
  }

  // ---------- module layers, cooling included ----------
  const LAYERS = [
    ['cool', 'Cold plate', 'Pulls the heat out', 'A metal plate sits on the package with a thin layer of thermal paste between them. Liquid flows through channels inside it; in air-cooled servers a finned heat sink does the same job.', 'A data-center GPU can turn around 700 watts into heat. If it runs too hot it slows itself down to stay safe.', 'super dell foxconn', ['trip/server', 'Server cooling']],
    ['compute', 'Compute die', 'Where the arithmetic happens', 'Silicon packed with arithmetic units, control logic and small, fast memories. Groups of units multiply and add blocks of numbers at the same time.', 'The H100 is a single large die with about 80 billion transistors.', 'nvidia tsmc', ['gpu/compute/inside', 'Zoom into the die']],
    ['hbm', 'HBM stacks', 'Memory beside the processor', 'Towers of DRAM dies joined by vertical links. The processor reads from all of them at once over thousands of short wires.', 'A model’s weights are usually far too big for the die itself, so they live here while the model runs.', 'hynix micron samsung', ['hbm', 'Inside HBM']],
    ['interposer', 'Interposer', 'Fine wiring between dies', 'A thin slab of silicon that joins the compute die to every memory stack, with wires far finer and shorter than any circuit board could hold.', 'Without it, the memory could not sit close enough to keep the arithmetic units fed.', 'tsmc', ['gpu/interposer/wiring', 'Follow one read']],
    ['substrate', 'Substrate', 'From tiny contacts to the board', 'Many layers of copper and insulating film that spread the fine contacts out to solder balls large enough to join a board, and bring power up to the chip.', 'Large AI packages need unusually large substrates with many layers.', 'ibiden aji', ['gpu/substrate/layers', 'Cut through the layers']],
    ['board', 'Module board', 'Power and connections', 'A circuit board with the voltage regulators that feed the chip and the connectors that link it to the rest of the server.', 'Eight such modules usually share one baseboard inside a server.', 'ti foxconn wistron', ['gpu/board/power', 'Follow the power']]
  ];
  function layersArt(sel) {
    const g = (id, body) => `<g class="lyr${sel === id ? ' on' : ''}" data-ly="${id}" tabindex="0" role="button" aria-label="${LAYERS.find(l => l[0] === id)[1]}">${body}</g>`;
    let fins = ''; for (let i = 0; i < 18; i++) fins += `<rect x="${134 + i * 19}" y="14" width="8" height="34" rx="2" fill="#c7d0db"/>`;
    let vr = '';
    for (let i = 0; i < 8; i++) vr += `<rect x="${36 + i * 18}" y="322" width="12" height="10" rx="1.5" fill="#22262c"/><rect x="${428 + i * 18}" y="322" width="12" height="10" rx="1.5" fill="#22262c"/>`;
    return `<svg viewBox="0 0 600 380" class="layers-art" role="group" aria-label="The layers of a GPU module, cold plate on top">
      ${g('cool', `<rect x="120" y="44" width="360" height="26" rx="5" fill="#9aa6b5"/>${fins}<rect x="150" y="54" width="300" height="6" rx="3" fill="#5fb6e8"/>`)}
      ${g('hbm', `<rect x="140" y="120" width="70" height="44" rx="3" fill="#2a2e35"/><rect x="390" y="120" width="70" height="44" rx="3" fill="#2a2e35"/>${[0, 1, 2, 3, 4].map(k => `<path d="M140 ${128 + k * 8}h70M390 ${128 + k * 8}h70" stroke="#4a5059"/>`).join('')}`)}
      ${g('compute', `<rect x="225" y="126" width="150" height="38" rx="3" fill="#2c5bd0"/>${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${233 + k * 23}" y="134" width="17" height="22" rx="2" fill="#4f86f0"/>`).join('')}`)}
      ${g('interposer', `<rect x="120" y="198" width="360" height="16" rx="3" fill="#b77440"/><path d="M150 206h300" stroke="#e9a76a" stroke-width="2" stroke-dasharray="10 6"/>`)}
      ${g('substrate', `<rect x="90" y="246" width="420" height="26" rx="4" fill="#2b7d66"/><path d="M90 255h420M90 263h420" stroke="#cf7a3d" stroke-width="2"/>`)}
      ${g('board', `<rect x="20" y="304" width="560" height="18" rx="4" fill="#1d6a52"/>${vr}`)}
      <path d="M300 78v34M300 172v20M300 220v20M300 278v20" stroke="#9db7ee" stroke-width="2" stroke-dasharray="4 4"/></svg>`;
  }
  function layers(main, id) {
    const L = LAYERS.find(l => l[0] === id) || LAYERS[0];
    main.innerHTML = `<div class="pg" data-pg="layers">
      ${hero('Inside a GPU', 'layers', 'Module and cooling', 'The layers of one accelerator module, from the cold plate on top to the board underneath. Pick a layer to see what it does and who makes it.', `<div class="chips"><button class="btn pale" data-go="gpu/compute">${icon('cpu', 17)} Take the GPU apart</button><button class="btn pale" data-go="tpu">${icon('arrow-left-right', 17)} GPU vs. TPU</button></div>`)}
      <section class="pg-two"><div class="pg-art">${layersArt(L[0])}<div class="chips ly-key">${LAYERS.map(([k, n]) => `<button class="chip${k === L[0] ? ' on' : ''}" data-ly="${k}" aria-pressed="${k === L[0]}">${n}</button>`).join('')}</div></div>
        <div aria-live="polite"><span class="tag">${icon('layers', 15)} ${L[1]}</span><h2>${L[2]}</h2><p>${L[3]}</p><p>${L[4]}</p>
          <h3>Who’s involved</h3><div class="chips">${L[5].split(' ').map(coChip).join('')}</div>
          <div class="chips" style="margin-top:16px"><button class="btn pale" data-go="${L[6][0]}">${icon('arrow-right', 16)} ${L[6][1]}</button></div></div></section>
      <section><h2 class="ov-h">What happens when a model runs?</h2><ol class="steps4 three">${[['Read the weights', 'Blocks of model weights leave the HBM stacks and cross the interposer to the compute die.', 'hbm'], ['Multiply and add', 'The die combines the weights with the input. Fast on-chip memory lets it reuse numbers instead of fetching them again.', 'die'], ['Pass the result on', 'Results stay on the chip, go back to HBM or travel to another GPU. The board feeds power the whole time, and the cold plate carries the heat away.', 'sink']].map(([t, x, a], j) => `<li>${Art.thumb(a, 70)}<span class="k">${j + 1}</span><b>${t}</b><p>${x}</p></li>`).join('')}</ol></section>
      ${srcBlock('h100 hbm cowos abf ti supermicro')}</div>`;
    const pg = $('.pg', main);
    const pickLy = e => { const t = e.target.closest('[data-ly]'); if (!t) return; history.replaceState(null, '', '#layers/' + t.dataset.ly); layers(main, t.dataset.ly); main.insertAdjacentHTML('beforeend', journeyStrip()); };
    pg.addEventListener('click', pickLy);
    pg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-ly]')) { e.preventDefault(); pickLy(e); } });
    document.title = `Module and cooling · ${SITE}`;
  }

  const ROUTES = { hbm, stage, uses, fab, tpu, layers };
  function render(main, room, args) {
    stop();
    if (room === 'hbm' && HBM_LAYERS.some(l => l[0] === args[0])) hst.layer = args[0];
    ROUTES[room](main, args[0]);
  }
  return { render, stop, rooms: Object.keys(ROUTES), STAGES: STAGE_LIST };
})();
