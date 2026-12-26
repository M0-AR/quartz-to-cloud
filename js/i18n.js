// Language switch (English / Arabic).
// The pages are written in English. In Arabic mode every text node, label and the page title is
// looked up in the AR dictionary (js/ar.js) as it appears, so the page code itself stays as it is.
// Lookup order: exact text → same text with its numbers as {0}, {1}… → parts split on " · ".
const I18N = {
  // ?lang=ar or ?lang=en in the address wins (deep links) and is remembered; otherwise the saved choice
  lang: (() => { const q = new URLSearchParams(location.search).get('lang'); try { if (q === 'ar' || q === 'en') localStorage.setItem('lang', q); return (q || localStorage.getItem('lang')) === 'ar' ? 'ar' : 'en'; } catch (e) { return q === 'ar' ? 'ar' : 'en'; } })(),
  miss: new Set(),
  done: new Set(),
  set(l) { try { localStorage.setItem('lang', l); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href); }
};
const NUM = /\d[\d,]*(?:\.\d+)?/g;
function tr(s) {
  if (I18N.lang !== 'ar' || !s || (!/[A-Za-z]/.test(s) && !/^\s*\d+ \/ \d+\s*$/.test(s)) || I18N.done.has(s)) return s;
  const t = s.replace(/\s+/g, ' ').trim();
  let out = lookup(t);
  if (out == null) { if (!/[\u0600-\u06FF]/.test(t)) I18N.miss.add(t); return s; } // Arabic text with Latin names (ZEISS, SK hynix) is already translated
  out = (/^\s/.test(s) ? ' ' : '') + out + (/\s$/.test(s) ? ' ' : '');
  I18N.done.add(out);
  return out;
}
function lookup(t, d = 0) {
  if (!t) return t;
  if (t in AR) return AR[t];
  if (!/[A-Za-z]/.test(t) || (d && /[\u0600-\u06FF]/.test(t))) return t; // a part that is already Arabic (or only digits), e.g. {x} in "Back to {x}"
  if (d > 4) return null;
  const up = t[0].toUpperCase() + t.slice(1);
  if (up !== t && up in AR) return AR[up]; // "wires and heat pipes" from "Wires and heat pipes"
  const nums = t.match(NUM);
  if (nums) { const k = t.replace(NUM, (() => { let i = 0; return () => `{${i++}}`; })()); if (k in AR) return AR[k].replace(/\{(\d)\}/g, (_, i) => nums[i]); }
  for (const [re, vars, out] of RULES) {
    const m = t.match(re); if (!m) continue;
    const vals = vars.map((v, i) => /\d/.test(v) ? m[i + 1] : lookup(m[i + 1], d + 1) ?? (KEEP.test(m[i + 1]) ? m[i + 1] : null));
    if (!vals.includes(null)) return out.replace(/\{(\w)\}/g, (_, v) => vals[vars.indexOf(v)]);
  }
  const join = (parts, sep) => { const r = parts.map(p => lookup(p, d + 1) ?? (/^[A-Z]/.test(p) && !/\s[a-z]{3,}.*\s[a-z]{3,}/.test(p) ? p : null)); return r.includes(null) ? null : r.join(sep); };
  const sent = t.split(/(?<=[.?!])(?<!\bvs\.)\s+(?=[A-Z“"(])/);
  if (sent.length > 1) { const r = join(sent, ' '); if (r != null) return r; }
  if (t.includes(' · ')) { const r = join(t.split(' · '), ' · '); if (r != null) return r; }
  if (/^[^:]+: \S/.test(t)) { const i = t.indexOf(': '); const r = join([t.slice(0, i), t.slice(i + 2)], ': '); if (r != null) return r; }
  if (t.includes(', ') && !/[.?!]$/.test(t)) { const r = join(t.split(', '), '، '); if (r != null) return r; }
  const m = t.match(/^(.*?)([:.…,?]|\s\(\d+\))$/); // trailing punctuation or a count, e.g. "Sources (3)"
  if (m && m[1]) { const r = lookup(m[1], d + 1); if (r != null) return r + m[2].replace(',', '،').replace('?', '؟'); }
  if (KEEP.test(t)) return t;
  return null;
}
// "Explore {x}" → /^Explore (.+)$/ ; {x},{y} are translated, {0},{1} are numbers copied as they are.
const RULES = (typeof AR_RULES === 'undefined' ? [] : AR_RULES).map(([en, ar]) => {
  const vars = []; const re = new RegExp('^' + en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w)\}/g, (_, v) => { vars.push(v); return /\d/.test(v) ? '([\\d,.]+)' : '(.+?)'; }) + '$');
  return [re, vars, ar];
});
// Names, units and codes that read the same in both languages.
const KEEP = /^(?:[A-Z0-9][A-Za-z0-9+\-–./&’']*(?:\s[A-Z0-9][A-Za-z0-9+\-–./&’']*)*|[\d.,]+\s?(?:GB|TB\/s|GiB|nm|mm|ms|W|V|t|%)|[A-Za-z]{1,2}\d*)$/;

const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
function translateNode(n) {
  if (n.nodeType === 3) { if (!n.parentElement || n.parentElement.closest('script,style,[translate=no]')) return; const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; return; }
  if (n.nodeType !== 1 || n.closest('[translate=no]')) return;
  for (const a of ATTRS) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t = tr(v); if (t !== v) n.setAttribute(a, t); }
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let c; while ((c = w.nextNode())) {
    if (c.nodeType === 3) { if (!c.parentElement.closest('script,style,[translate=no]')) { const v = tr(c.nodeValue); if (v !== c.nodeValue) c.nodeValue = v; } }
    else if (!c.closest('[translate=no]')) for (const a of ATTRS) if (c.hasAttribute(a)) { const v = c.getAttribute(a), t = tr(v); if (t !== v) c.setAttribute(a, t); }
  }
}
function translateTitle() { const t = tr(document.title); if (t !== document.title) document.title = t; }

if (I18N.lang === 'ar') {
  document.documentElement.lang = 'ar';
  document.documentElement.dir = 'rtl';
  // Arrows and chevrons point the other way in right-to-left text.
  const FLIP = new Set(['arrow-right', 'arrow-left', 'chevron-right', 'chevron-left', 'corner-up-left', 'skip-back', 'skip-forward', 'undo-2', 'redo-2', 'log-out']);
  const icon0 = icon;
  icon = (name, size, cls = '') => icon0(name, size, FLIP.has(name) ? cls + ' flip' : cls);
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') { m.addedNodes.forEach(translateNode); if (m.target.nodeName === 'TITLE') translateTitle(); }
      else if (m.type === 'characterData') { if (m.target.parentElement?.nodeName === 'TITLE') translateTitle(); else translateNode(m.target); }
      else if (m.type === 'attributes') translateNode(m.target);
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    translateNode(document.body); translateTitle();
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  });
}
// Header switch: shown in the target language so either reader can find it.
function langSwitch() {
  return I18N.lang === 'ar'
    ? `<button class="lang-btn" data-lang="en" lang="en" translate="no" aria-label="Switch to English" title="English">EN</button>`
    : `<button class="lang-btn" data-lang="ar" lang="ar" aria-label="التبديل إلى العربية" title="العربية">عربي</button>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) I18N.set(b.dataset.lang); });
