// Showcase hero: one 3D object per step of the journey, quartz → data center, with the matching fact from js/data.js.
// Pauses when off-screen or when the tab is hidden; shows a still when reduced motion is on; falls back to an image.
import { FORMS, stage } from './forms.js';

const LABELS = ['Quartz', 'Silicon crystal', 'Wafer', 'GPU package', 'AI server', 'Data center'];
const facts = () => [SILICON_TRACE[0].text, SILICON_TRACE[3].text, SILICON_TRACE[4].text, TRIP.assembly.body[1], TRIP.server.body[0], TRIP.datacenter.body[0]];

export function hero(root) {
  const canvas = root.querySelector('canvas'), img = root.querySelector('.hero-still'), steps = root.querySelector('.hero-steps'),
    fact = root.querySelector('.hero-fact'), pauseBtn = root.querySelector('.hero-pause');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = facts();
  steps.innerHTML = LABELS.map((l, i) => `<li><button type="button" data-hstep="${i}" aria-pressed="false"><b>${i + 1}</b><span>${l}</span></button></li>`).join('');
  const S = stage(canvas);
  if (!S) { canvas.hidden = true; img.hidden = false; pauseBtn.hidden = true; }
  const objs = S ? FORMS.map(f => { const o = f.make([3, 11, 17, 30]); o.visible = false; o.userData.base = o.rotation.y; S.scene.add(o); return o; }) : [];
  let cur = reduce ? 3 : 0, from = -1, t0 = performance.now(), last = t0, paused = reduce, onScreen = true, raf = 0, spin = 0;
  const show = (i, user) => {
    if (i === cur && from < 0) return;
    from = cur; cur = i; t0 = performance.now(); last = t0;
    paint();
    if (user && !paused) last = performance.now();
    if (!raf) frame(performance.now());
  };
  const paint = () => {
    steps.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === cur));
    fact.innerHTML = `<b>${LABELS[cur]}.</b> ${F[cur]}`;
  };
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
  function frame(now) {
    raf = 0;
    if (!S) return;
    const k = ease((now - t0) / 700);
    objs.forEach((o, i) => {
      const on = i === cur, off = i === from;
      o.visible = on || (off && k < 1);
      const s = on ? .6 + .4 * k : off ? 1 - .6 * k : 1;
      o.scale.setScalar(s * 1.15);
      o.position.y = .5 + (on ? (1 - k) * -.4 : off ? k * .4 : 0);  // sit above the fact card
      if (!paused) o.rotation.y = o.userData.base + spin;
    });
    if (k >= 1) from = -1;
    S.render();
    if (!paused) {
      spin += .004;
      if (now - last > 4200) show((cur + 1) % objs.length);
    }
    if ((!paused || from >= 0) && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  steps.addEventListener('click', e => { const b = e.target.closest('[data-hstep]'); if (b) show(+b.dataset.hstep, true); });
  const setPaused = p => {
    paused = p;
    pauseBtn.setAttribute('aria-pressed', p);
    pauseBtn.querySelector('span').textContent = p ? 'Play' : 'Pause';
    pauseBtn.querySelector('.ic-pause').hidden = p; pauseBtn.querySelector('.ic-play').hidden = !p;
    last = performance.now();
    if (!p && !raf) frame(last);
  };
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen && !raf) frame(performance.now()); }).observe(root);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) frame(performance.now()); });
  paint();
  if (S) { objs[cur].visible = true; frame(performance.now()); }
  setPaused(paused);
  return { show };
}
