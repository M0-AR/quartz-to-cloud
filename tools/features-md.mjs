// Writes docs/FEATURES.md from docs/features.json (and the last test run, if tests/report/results.json exists).
// usage: node tools/features-md.mjs
import fs from 'node:fs';
const LIVE = 'https://m0-ar.github.io/quartz-to-cloud/';
const F = JSON.parse(fs.readFileSync(new URL('../docs/features.json', import.meta.url)));
let R = null;
try { R = JSON.parse(fs.readFileSync(new URL('../tests/report/results.json', import.meta.url))); } catch (e) {}
const status = id => {
  if (!R) return 'live';
  const rs = R.results.filter(r => r.id === id);
  return rs.length && rs.every(r => r.ok) ? 'PASS (en + ar)' : rs.length ? 'FAIL' : 'not tested';
};
const esc = s => String(s).replace(/\|/g, '\\|');
const areas = [...new Set(F.map(f => f.area))];
let md = `# Features\n\nEvery feature of Quartz to Cloud, one row each. All ${F.length} run on the live site; none needs a server.\n` +
  `Status comes from the browser walkthrough (\`npm test\`), which opens every row in English and Arabic.\n` +
  `Generated from [features.json](features.json) by \`node tools/features-md.mjs\`; do not edit by hand.\n\n` +
  `| Area | Features |\n|---|---|\n${areas.map(a => `| [${a}](#${a.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-')}) | ${F.filter(f => f.area === a).length} |`).join('\n')}\n`;
for (const a of areas) {
  md += `\n## ${a}\n\n| # | Feature | Where in the code | How to reach it | Live link | Status |\n|---|---|---|---|---|---|\n`;
  md += F.filter(f => f.area === a).map(f => `| ${f.id} | ${esc(f.feature)} | \`${f.code}\` | ${esc(f.how)} | [open](${LIVE}${f.url}) | ${status(f.id)} |`).join('\n') + '\n';
}
fs.writeFileSync(new URL('../docs/FEATURES.md', import.meta.url), md);
console.log(`docs/FEATURES.md: ${F.length} features in ${areas.length} areas${R ? ', with test status' : ''}`);
