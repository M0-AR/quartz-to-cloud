// Merge English→Arabic pairs into js/ar.js.
// usage: node tools/ar-merge.mjs pairs.tsv        (each line: English<TAB>Arabic; lines starting with # are skipped)
//        node tools/ar-merge.mjs --rule rules.tsv  (each line: pattern<TAB>Arabic, e.g. "Explore {x}<TAB>استكشف {x}")
import fs from 'node:fs';
const FILE = new URL('../js/ar.js', import.meta.url);
const src = fs.readFileSync(FILE, 'utf8');
const { AR, AR_RULES } = new Function(src + '; return { AR, AR_RULES };')();
const rule = process.argv[2] === '--rule';
const input = fs.readFileSync(process.argv[rule ? 3 : 2], 'utf8');
let n = 0;
for (const line of input.split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [en, ar] = line.split('\t').map(s => s && s.trim());
  if (!en || !ar) { console.error('skipped:', line); continue; }
  if (rule) { const i = AR_RULES.findIndex(r => r[0] === en); i < 0 ? AR_RULES.push([en, ar]) : (AR_RULES[i][1] = ar); } else AR[en] = ar;
  n++;
}
const keys = Object.keys(AR).sort();
fs.writeFileSync(FILE, '// English → Arabic dictionary for the language switch (see js/i18n.js). Keys are the exact English text.\n// Add entries with tools/ar-merge.mjs.\nconst AR = {\n'
  + keys.map(k => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(AR[k])).join(',\n')
  + '\n};\n// Patterns: {x} is translated, {0} is a number copied as it is.\nconst AR_RULES = [\n'
  + AR_RULES.map(r => '  ' + JSON.stringify(r)).join(',\n') + '\n];\n');
console.log(`merged ${n} · ${keys.length} entries · ${AR_RULES.length} rules`);
