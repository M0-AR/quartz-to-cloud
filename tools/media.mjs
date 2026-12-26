// Records all images and the demo video from the running app (never mock-ups).
// usage: python3 tools/serve-sub.py 8130 &  then  node tools/media.mjs [base-url]
// writes assets/posters/*.jpg, assets/screenshots/*.jpg, assets/hero.jpg, assets/og.jpg, assets/social-preview.jpg,
//        assets/demo.mp4, assets/demo.gif, assets/demo-poster.jpg
import { chromium } from 'playwright';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2), ONLY = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const want = part => !ONLY || ONLY.includes(part);   // --only posters,screens,hero,cards,demo
const BASE = (args[0] && !args[0].startsWith('--') ? args[0] : 'http://127.0.0.1:8130/quartz-to-cloud/').replace(/\/?$/, '/');
const A = new URL('../assets/', import.meta.url).pathname;
for (const d of ['posters', 'screenshots']) fs.mkdirSync(A + d, { recursive: true });
const ff = (...a) => execFileSync('nice', ['-n', '19', 'ffmpeg', '-loglevel', 'error', '-y', ...a]);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctxFor = (lang, w = 1280, h = 800, extra = {}) => browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...extra })
  .then(async c => { await c.addInitScript(l => localStorage.setItem('lang', l), lang); return c; });
async function shot(ctx, url, out, wait = 1400, act) {
  const p = await ctx.newPage();
  await p.goto(BASE + url, { waitUntil: 'load' });
  await p.waitForTimeout(wait);
  if (act) { await act(p); await p.waitForTimeout(900); }
  await p.screenshot({ path: out, type: 'jpeg', quality: 82 });
  await p.close();
  console.log('saved', out.replace(A, 'assets/'));
}

// ---------- live-demo posters (same URLs as the tabs in assets/preview.js) ----------
const TABS = { gpu: 'app.html#gpu/compute', zoom: 'app.html#zoom/sm', journey: 'app.html#made/journey/1', risk: 'app.html#made/risk/asml/lasts', tour: 'app.html#trip/fab/expose', library: 'app.html#library', hbm: 'app.html#hbm' };
if (want('posters')) {
  const c = await ctxFor('en');
  for (const [id, url] of Object.entries(TABS)) await shot(c, url, `${A}posters/${id}.jpg`, 2200);
  await c.close();
}

// ---------- screenshots of every main screen, English and Arabic ----------
const SCREENS = [['gpu', 'app.html#gpu'], ['gpu-apart', 'app.html#gpu/compute'], ['sm', 'app.html#gpu/compute/sm'], ['zoom', 'app.html#zoom/fet'], ['journey', 'app.html#made/journey/3'],
  ['countries', 'app.html#made/countries/TW'], ['minerals', 'app.html#made/minerals/m/co'], ['supply', 'app.html#made/supply/logic'], ['risk', 'app.html#made/risk/TW/first'],
  ['tour', 'app.html#trip/test'], ['overview', 'app.html#overview'], ['library', 'app.html#library/companies'], ['hbm', 'app.html#hbm'], ['tpu', 'app.html#tpu'], ['fab', 'app.html#fab']];
if (want('screens')) {
  const en = await ctxFor('en', 1440, 900), ar = await ctxFor('ar', 1440, 900);
  for (const [id, url] of SCREENS) await shot(en, url, `${A}screenshots/${id}.jpg`, 2000);
  for (const [id, url] of [['gpu', 'app.html#gpu/compute'], ['journey', 'app.html#made/journey/3'], ['library', 'app.html#library'], ['preview', 'preview.html']]) await shot(ar, url, `${A}screenshots/${id}-ar.jpg`, 2200);
  await shot(en, 'preview.html', `${A}screenshots/preview.jpg`, 2500);
  await shot(en, 'preview.html#game', `${A}screenshots/game.jpg`, 3500, async p => { // play 10 right moves so the brain has grown
    await p.evaluate(() => localStorage.removeItem('q2c-game'));
    for (let k = 0; k < 10; k++) for (const id of await p.$$eval('[data-gopt]:not([disabled])', bs => bs.map(b => b.dataset.gopt))) {
      const before = await p.textContent('.gm-ask'); await p.click(`[data-gopt="${id}"]`); await p.waitForTimeout(80);
      if ((await p.textContent('.gm-ask')) !== before) break;
    }
    await p.evaluate(() => document.querySelector('#game').scrollIntoView());
  });
  await shot(en, 'preview.html#quiz', `${A}screenshots/quiz.jpg`, 1500, p => p.click('[data-qlv="0"]'));
  await en.close(); await ar.close();
}

// ---------- hero still (3D package), og image and social preview ----------
if (want('hero')) {
  const c = await ctxFor('en', 1280, 900, { reducedMotion: 'reduce', deviceScaleFactor: 2 });
  const p = await c.newPage();
  await p.goto(BASE + 'preview.html', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  await p.evaluate(() => { document.querySelectorAll('.hero-steps,.hero-fact,.hero-pause').forEach(e => e.style.visibility = 'hidden'); });
  await p.locator('.hero-3d').screenshot({ path: `${A}hero.jpg`, type: 'jpeg', quality: 85 });
  await c.close(); console.log('saved assets/hero.jpg');
}
if (want('cards')) {
  const card = (w, h) => `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:I;src:url(${BASE}vendor/inter.woff2)}
    body{margin:0;width:${w}px;height:${h}px;font-family:I,sans-serif;background:#f7f9fd;display:grid;grid-template-columns:1fr 1fr;align-items:center;overflow:hidden}
    .t{padding:0 0 0 64px}.b{display:flex;gap:12px;align-items:center;font-weight:750;font-size:30px;color:#0f172a;letter-spacing:-.03em}.b i{font-family:Georgia,serif;font-weight:400;color:#64748b}
    h1{font-size:${Math.round(w / 21)}px;line-height:1.08;letter-spacing:-.04em;color:#0f172a;margin:26px 0 18px}p{font-size:24px;color:#334155;margin:0}
    .chip{display:inline-block;margin-top:24px;background:#2558e6;color:#fff;border-radius:12px;padding:12px 20px;font-weight:650;font-size:22px}
    .shot{width:100%;height:${h}px;object-fit:cover;object-position:0 50%;border-left:1px solid #e3e8f0}</style></head><body><div class="t"><div class="b"><img src="${BASE}favicon.svg" style="width:44px;height:44px">Quartz <i>to</i> Cloud</div>
    <h1>Take an AI chip apart, from quartz rock to the cloud.</h1><p>Interactive · open source · English and Arabic</p><span class="chip">Try it live in your browser</span></div>
    <img class="shot" src="${BASE}assets/posters/gpu.jpg"></body></html>`;
  const c2 = await browser.newContext({ deviceScaleFactor: 1 });
  for (const [name, w, h] of [['og', 1200, 630], ['social-preview', 1280, 640]]) {
    const q = await c2.newPage(); await q.setViewportSize({ width: w, height: h });
    await q.route(BASE + '__card.html', r => r.fulfill({ contentType: 'text/html', body: card(w, h) }));
    await q.goto(BASE + '__card.html', { waitUntil: 'networkidle' }); await q.waitForTimeout(300);
    await q.screenshot({ path: `${A}${name}.jpg`, type: 'jpeg', quality: 86 }); await q.close(); console.log(`saved assets/${name}.jpg`);
  }
  await c2.close();
}

// ---------- demo video, frame by frame on a fake clock (smooth whatever the machine) ----------
if (want('demo')) {
  const FPS = 24, W = 1280, H = 800, dir = A + '../tests/report/demo-frames';
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const c = await ctxFor('en', W, H);
  const p = await c.newPage();
  await p.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  let n = 0;
  const seen = new Map();
  const frames = async k => {
    for (let i = 0; i < k; i++) {
      await p.clock.runFor(1000 / FPS);
      await p.evaluate(t => { for (const a of document.getAnimations()) { if (!a.__t0) a.__t0 = t; a.pause(); const ct = t - a.__t0; const end = a.effect.getComputedTiming().endTime; a.currentTime = end !== Infinity && ct > end ? end : ct; } }, n * 1000 / FPS);
      await p.screenshot({ path: `${dir}/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 88 });
    }
  };
  const go = async (url, k) => { await p.goto(BASE + url, { waitUntil: 'load' }); await frames(k); };
  await p.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
  await go('app.html#gpu', 60);
  await p.click('#apart'); await frames(54);
  await go('app.html#gpu/compute/sm', 42);
  await go('app.html#zoom', 12);
  const cv = await p.locator('.zm-stage canvas').boundingBox();
  await p.mouse.move(cv.x + cv.width / 2, cv.y + cv.height / 2);
  for (let i = 0; i < 26; i++) { await p.mouse.wheel(0, -260); await frames(3); }
  await frames(12);
  await go('app.html#made/journey/1', 30);
  for (const s of [2, 3, 4]) { await p.evaluate(s => { location.hash = 'made/journey/' + s; }, s); await frames(22); }
  await go('app.html#made/risk/asml/lasts', 40);
  await go('app.html#made/risk/TW/first', 36);
  await go('app.html#trip/fab/expose', 40);
  await go('app.html#library', 14);
  await p.fill('.lib input[type=search]', 'cobalt'); await frames(34);
  await go('app.html#hbm', 44);
  await c.close();
  ff('-framerate', String(FPS), '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', A + 'demo.mp4');
  ff('-ss', '4', '-i', A + 'demo.mp4', '-frames:v', '1', '-q:v', '3', A + 'demo-poster.jpg');
  ff('-i', A + 'demo.mp4', '-vf', 'fps=12,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', A + 'demo.gif');
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`saved assets/demo.mp4, demo.gif, demo-poster.jpg (${n} frames, ${(n / FPS).toFixed(1)} s)`);
}
await browser.close();
