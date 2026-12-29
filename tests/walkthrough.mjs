// Full walkthrough in a real browser: every row of docs/features.json, the live-demo tabs, the game, the quiz,
// the root redirect, reduced motion, phone width and Arabic. Exits non-zero if anything fails.
// usage: node tests/walkthrough.mjs [base-url] [--shots dir]
//   base-url defaults to http://127.0.0.1:8130/quartz-to-cloud/ (run `npm run serve:sub` first)
import { chromium, devices } from 'playwright';
import fs from 'node:fs';

const BASE = (process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'http://127.0.0.1:8130/quartz-to-cloud/').replace(/\/?$/, '/');
const SHOTS = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : 'tests/report';
fs.mkdirSync(SHOTS, { recursive: true });
const FEATURES = JSON.parse(fs.readFileSync(new URL('../docs/features.json', import.meta.url)));
const results = [], checks = [], miss = new Set();
const check = (name, ok, detail = '') => { checks.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' · ' + detail : ''}`); };

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function page(opts = {}, lang = null) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 860 }, ...opts });
  if (lang) await ctx.addInitScript(l => { try { localStorage.setItem('lang', l); } catch (e) {} }, lang); // ?lang= in a row's URL still wins
  ctx.setDefaultTimeout(90000); // a busy machine can make software rendering slow; slowness is not a failure
  const p = await ctx.newPage();
  p.errors = [];
  p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
  p.on('pageerror', e => p.errors.push('page error: ' + e.message));
  p.on('requestfailed', r => { if (!/ERR_ABORTED/.test(r.failure()?.errorText || '')) p.errors.push('request failed: ' + r.url()); }); // cancelled by leaving the page or removing a frame: not a failure
  p.on('response', r => { if (r.status() >= 400) p.errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  return p;
}
const collectMiss = async p => { try { (await p.evaluate(() => typeof I18N !== 'undefined' ? [...I18N.miss] : [])).forEach(m => miss.add(m)); } catch (e) {} };

// ---------- 1 · every feature, English then Arabic ----------
for (const lang of ['en', 'ar']) {
  const p = await page({}, lang);
  for (const f of FEATURES) {
    p.errors = [];
    const url = BASE + f.url;
    let ok = false, why = '';
    try {
      await p.goto('about:blank');
      await p.goto(url, { waitUntil: 'load' });
      await p.waitForTimeout(f.url.includes('zoom') || f.url.includes('trip') ? 900 : 500);
      if (f.action && f.action.click) { await p.click(f.action.click, { timeout: 4000 }); await p.waitForTimeout(700); }
      const sel = f.expect || f.check;
      ok = await p.locator(sel).first().waitFor({ state: 'attached', timeout: 8000 }).then(() => true, () => false); // some parts fill in after a fetch
      if (!ok) why = 'missing ' + sel;
      if (lang === 'ar') { const dir = await p.evaluate(() => document.documentElement.dir); if (dir !== 'rtl') { ok = false; why = 'not right-to-left'; } }
      const errs = p.errors.filter(e => !/favicon/.test(e));
      if (errs.length) { ok = false; why = errs.slice(0, 2).join(' | '); }
      const shot = `${SHOTS}/${lang}-${String(f.id).padStart(3, '0')}.jpg`;
      await p.screenshot({ path: shot, type: 'jpeg', quality: 70 });
      if (lang === 'ar') await collectMiss(p);
      results.push({ id: f.id, lang, ok, why, shot });
    } catch (e) { ok = false; why = e.message.split('\n')[0]; results.push({ id: f.id, lang, ok: false, why }); }
    if (!ok) console.log(`FAIL  feature ${f.id} (${lang}) ${f.feature} · ${why}`);
  }
  const n = results.filter(r => r.lang === lang && r.ok).length;
  check(`features (${lang}): ${n} / ${FEATURES.length} pass`, n === FEATURES.length);
  await p.context().close();
}

// ---------- 2 · live demo tabs (keyboard, one iframe, URL text) ----------
{
  const p = await page();
  await p.goto(BASE + 'preview.html?lang=en#live', { waitUntil: 'load' });
  await p.waitForTimeout(600);
  await p.focus('#tab-gpu');
  await p.keyboard.press('ArrowRight');
  const focused = await p.evaluate(() => document.activeElement.id);
  check('live demo: arrow key moves focus to the next tab', focused === 'tab-zoom', focused);
  await p.keyboard.press('Enter');
  check('live demo: Enter selects the tab', await p.getAttribute('#tab-zoom', 'aria-selected') === 'true');
  check('live demo: fake URL shows the real address', (await p.textContent('#live-url')).endsWith('quartz-to-cloud/app.html#zoom'), await p.textContent('#live-url'));
  check('live demo: no iframe before launch', await p.locator('#live iframe').count() === 0);
  await p.click('#panel-zoom .launch');
  await p.waitForTimeout(1500);
  check('live demo: launch creates exactly 1 iframe', await p.locator('#live iframe').count() === 1);
  check('live demo: focus moves into the demo after launch', await p.evaluate(() => document.activeElement.tagName) === 'IFRAME');
  await p.focus('#tab-zoom');
  await p.keyboard.press('End');
  await p.keyboard.press('Enter');
  await p.click('#panel-hbm .launch'); await p.waitForTimeout(1200);
  const frames = await p.locator('#live iframe').count(), src = await p.getAttribute('#live iframe', 'src');
  check('live demo: switching replaces the iframe', frames === 1 && src === 'app.html#hbm', `${frames} iframe, ${src}`);
  const title = await p.getAttribute('#live iframe', 'title');
  check('live demo: iframe has a title', !!title, title);
  check('live demo: no console errors', !p.errors.length, p.errors.slice(0, 2).join(' | '));
  await p.screenshot({ path: `${SHOTS}/live-demo.jpg`, type: 'jpeg', quality: 75 });
  await p.context().close();
}

// ---------- 3 · game: every mission blocks a wrong move, and it can be finished ----------
async function playGame(lang) {
  const p = await page();
  await p.goto(BASE + `preview.html?lang=${lang}#game`, { waitUntil: 'load' });
  await p.evaluate(() => localStorage.removeItem('q2c-game'));
  await p.reload({ waitUntil: 'load' });
  await p.evaluate(() => document.querySelector('#game').scrollIntoView());
  await p.waitForSelector('.gm-panel h3');
  const blocked = {};
  for (let guard = 0; guard < 80; guard++) {
    if (await p.locator('.gm-cmp').count()) break;
    const mission = await p.evaluate(() => document.querySelector('.gm-head .tag').textContent.trim());
    if (await p.locator('[data-gtest]').count()) {
      // the rule: no die can be picked before the test
      await p.click('[data-gtest]'); continue;
    }
    if (await p.locator('[data-gdie]').count()) {
      const fail = p.locator('.die.f[data-gdie]').first();
      if (await fail.count() && !blocked[mission]) { await fail.click(); if (await p.locator('.gm-note.no').count()) blocked[mission] = true; }
      await p.locator('.die.g[data-gdie]').first().click(); continue;
    }
    // options are shuffled; try a move that is always wrong first (copper is not the wafer, HBM never goes on first)
    for (const w of ['cu', 'hbm']) {
      if (blocked[mission] || !(await p.locator(`[data-gopt="${w}"]:not([disabled])`).count())) continue;
      const before = await p.textContent('.gm-ask');
      await p.click(`[data-gopt="${w}"]`); await p.waitForTimeout(60);
      if (await p.locator('.gm-note.no').count() && (await p.textContent('.gm-ask')) === before) blocked[mission] = true;
    }
    const opts = await p.locator('[data-gopt]:not([disabled])').all();
    let moved = false;
    for (const o of opts) {
      const before = await p.textContent('.gm-ask');
      await o.click(); await p.waitForTimeout(60);
      if (await p.locator('.gm-cmp').count()) { moved = true; break; }
      if (await p.locator('.gm-note.no').count()) { blocked[mission] = true; continue; }
      if ((await p.textContent('.gm-ask')) !== before || await p.locator('[data-gtest],[data-gdie]').count()) { moved = true; break; }
    }
    if (!moved && !(await p.locator('.gm-cmp').count())) break;
  }
  const finished = await p.locator('.gm-cmp').count() > 0;
  const learned = await p.evaluate(() => JSON.parse(localStorage.getItem('q2c-game')).learned.length);
  check(`game (${lang}): finished from mission 1 to the end`, finished, `${learned} concepts learned`);
  check(`game (${lang}): a rule blocked a wrong move in missions`, Object.keys(blocked).length >= 5, Object.keys(blocked).length + ' missions with a blocked move');
  // undo works
  await p.click('[data-grestart]'); await p.waitForTimeout(200);
  await p.click('[data-gopt="si"]'); // the right answer in mission 1
  const s1 = await p.textContent('.gm-ask');
  await p.keyboard.press('u'); await p.waitForTimeout(200);
  const s0 = await p.textContent('.gm-ask');
  check(`game (${lang}): undo goes back one step`, s1 !== s0);
  if (lang === 'ar') await collectMiss(p);
  check(`game (${lang}): no console errors`, !p.errors.length, p.errors.slice(0, 2).join(' | '));
  await p.screenshot({ path: `${SHOTS}/game-${lang}.jpg`, type: 'jpeg', quality: 75 });
  await p.context().close();
}
await playGame('en'); await playGame('ar');

// ---------- 4 · quiz: explanations, unlock at 6/8, review deck, progress kept after reload ----------
async function quiz(lang) {
  const p = await page();
  await p.goto(BASE + `preview.html?lang=${lang}#quiz`, { waitUntil: 'load' });
  await p.evaluate(() => localStorage.removeItem('q2c-quiz'));
  await p.reload({ waitUntil: 'load' });
  await p.evaluate(() => document.querySelector('#quiz').scrollIntoView());
  await p.waitForSelector('.qz-level');
  for (let lv = 0; lv < 4; lv++) {
    await p.click(`[data-qlv="${lv}"]`);
    for (let i = 0; i < 8; i++) {
      const a = await p.evaluate(([lv, i]) => Quiz2.LEVELS[lv].qs[i].a, [lv, i]);
      const wrong = lv === 0 && i === 0;   // miss one on purpose, for the review deck
      await p.click(wrong ? `[data-qopt]:not([data-qopt="${a}"])` : `[data-qopt="${a}"]`);
      if (lv === 0 && i === 0) check(`quiz (${lang}): an answer shows its explanation`, (await p.textContent('.qz-why')).length > 20);
      await p.click('[data-qnext]');
    }
    if (lv < 3) check(`quiz (${lang}): level ${lv + 2} unlocks after level ${lv + 1}`, await p.locator(`[data-qlv="${lv + 1}"]`).count() > 0);
    await p.click('[data-qhome]');
  }
  await p.reload({ waitUntil: 'load' });
  await p.evaluate(() => document.querySelector('#quiz').scrollIntoView());
  await p.waitForSelector('.qz-level');
  const unlocked = await p.locator('.qz-level:not([disabled])').count();
  check(`quiz (${lang}): progress kept after reload`, unlocked === 4, unlocked + ' levels open');
  const review = await p.textContent('[data-qreview]');
  check(`quiz (${lang}): missed question waits in the review deck`, /1/.test(review), review.trim());
  await p.click('[data-qreview]');
  check(`quiz (${lang}): review deck opens`, await p.locator('.qz-card').count() === 1);
  if (lang === 'ar') await collectMiss(p);
  check(`quiz (${lang}): no console errors`, !p.errors.length, p.errors.slice(0, 2).join(' | '));
  await p.screenshot({ path: `${SHOTS}/quiz-${lang}.jpg`, type: 'jpeg', quality: 75 });
  await p.context().close();
}
await quiz('en'); await quiz('ar');

// ---------- 5 · root redirect keeps query and hash ----------
{
  const p = await page();
  await p.goto(BASE + '?lang=en#gpu/compute'); await p.waitForURL(/app\.html/);
  check('root: app address opens the app with query and hash', p.url().endsWith('app.html?lang=en#gpu/compute'), p.url());
  await p.goto(BASE + '?lang=en#live'); await p.waitForURL(/preview\.html/);
  check('root: other addresses open the showcase with query and hash', p.url().endsWith('preview.html?lang=en#live'), p.url());
  await p.context().close();
}

// ---------- 6 · reduced motion gives a still hero ----------
{
  const p = await page({ reducedMotion: 'reduce' });
  await p.goto(BASE + 'preview.html?lang=en', { waitUntil: 'load' }); await p.waitForSelector('[data-hstep]'); await p.waitForTimeout(500); // the 3D module may still be on its way over the network
  check('reduced motion: hero is paused', await p.getAttribute('.hero-pause', 'aria-pressed') === 'true');
  await p.context().close();
}

// ---------- 7 · phone width (390×844, touch): no sideways scrolling ----------
{
  const p = await page({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const urls = ['preview.html?lang=en', 'preview.html?lang=ar', 'app.html?lang=en#gpu', 'app.html#zoom', 'app.html#made/journey/1', 'app.html#trip/design', 'app.html#library', 'app.html#hbm', 'app.html?lang=en#overview'];
  const bad = [];
  for (const u of urls) {
    await p.goto(BASE + u, { waitUntil: 'load' }); await p.waitForTimeout(700);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) bad.push(`${u} +${over}px`);
    await p.screenshot({ path: `${SHOTS}/phone-${u.replace(/[^a-z0-9]+/gi, '-')}.jpg`, type: 'jpeg', quality: 70 });
  }
  check('phone: no horizontal overflow', !bad.length, bad.join(', '));
  await p.goto(BASE + 'preview.html?lang=en#game', { waitUntil: 'load' });
  await p.evaluate(() => { localStorage.removeItem('q2c-game'); document.querySelector('#game').scrollIntoView(); });
  await p.waitForSelector('[data-gopt]');
  await p.tap('[data-gopt="si"]'); await p.waitForTimeout(200);
  check('phone: game works by touch', (await p.textContent('.gm-head .tag')).includes('2'));
  await p.context().close();
}

// ---------- 7b · map cards stay apart, and the "Back to" button can be pressed at every width ----------
for (const lang of ['en', 'ar']) {
  const hidden = [], stuck = [];
  for (const width of [360, 390, 768, 1280]) {
    const p = await page({ viewport: { width, height: 844 } });
    for (const h of ['made/countries', 'made/minerals', 'made/risk/asml/lasts', 'made/risk/TW/first']) {
      await p.goto(BASE + `app.html?lang=${lang}#${h}`, { waitUntil: 'load' }); await p.waitForSelector('.mcard');
      await p.evaluate(() => document.querySelector('.mapinner').parentElement.scrollIntoView({ block: 'center' })); await p.waitForTimeout(500);
      hidden.push(...(await p.evaluate(() => [...document.querySelectorAll('.mcard:not(.off)')].map(e => {
        const r = e.getBoundingClientRect(); let n = 0, seen = 0;
        for (let i = 1; i < 20; i++) for (let j = 1; j < 10; j++) { n++; if (e.contains(document.elementFromPoint(r.left + r.width * i / 20, r.top + r.height * j / 10))) seen++; }
        return [e.getAttribute('aria-label'), e.scrollWidth > e.clientWidth + 1 && !e.querySelector('.pz') ? 0 : Math.round(100 * seen / n)]; // text wider than its card counts as hidden
      }).filter(x => x[1] < 80))).map(x => `${width} ${h} ${x.join(' ')}%`));
      // cards may move aside, but not to another continent: the Americas stay right of everything else on this map
      if (/countries|minerals/.test(h) && !(await p.evaluate(() => {
        const mid = [...document.querySelectorAll('.mcard')].map(e => { const r = e.getBoundingClientRect(); return [/\/(US|MX|PE|CL)$/.test(e.dataset.go), r.left + r.width / 2]; });
        return Math.min(...mid.filter(m => m[0]).map(m => m[1])) > Math.max(...mid.filter(m => !m[0]).map(m => m[1]));
      }))) hidden.push(`${width} ${h} cards out of place`);
    }
    await p.context().close();
  }
  for (const width of [360, 390, 480, 540, 600, 700, 768, 900, 1280]) {
    const p = await page({ viewport: { width, height: 844 } });
    await p.goto(BASE + `app.html?lang=${lang}#library`, { waitUntil: 'load' });
    await p.click('main [data-go^="hbm"]'); // a cross-room link shows "Back to Library"
    try { await p.click('.detour', { timeout: 3000 }); await p.waitForFunction(() => location.hash === '#library', null, { timeout: 3000 }); } catch { stuck.push(width); }
    await p.context().close();
  }
  check(`maps (${lang}): every card readable and at least 80% visible, 360–1280 px`, !hidden.length, hidden.slice(0, 6).join(' | ') + (hidden.length > 6 ? ` … (+${hidden.length - 6})` : ''));
  check(`"Back to" button works, 360–1280 px (${lang})`, !stuck.length, stuck.length ? 'covered at ' + stuck.join(', ') : '');
}

// ---------- 8 · Arabic: nothing left untranslated ----------
check('Arabic: every string translated', miss.size === 0, miss.size ? [...miss].slice(0, 8).join(' | ') + (miss.size > 8 ? ` … (+${miss.size - 8})` : '') : '');
fs.writeFileSync(`${SHOTS}/missing-ar.txt`, [...miss].join('\n'));

await browser.close();
fs.writeFileSync(`${SHOTS}/results.json`, JSON.stringify({ base: BASE, checks, results }, null, 1));
const failed = checks.filter(c => !c.ok).length;
console.log(`\n${checks.length - failed} / ${checks.length} checks passed · base ${BASE}`);
process.exit(failed ? 1 : 0);
