// Checks on files of the repo (page source, shipped data sets); run only in Node,
// because test/browser.html loads model.test.js alone.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const PL = require('../model.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('source directory: every default site and event venue and every source link of the page and the research (BC-73)', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const dir = read('docs/quellen.md');
  const method = html.slice(html.indexOf('id="m-h"'));
  const links = [...method.matchAll(/<a href="(http[^"]+)"/g), ...read('docs/recherche.md').matchAll(/\]\((http[^)]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 25, `found ${links.length} links`);
  const places = [...PL.DEFAULTS.sites, ...PL.DEFAULTS.venues].map((s) => s.name);
  assert.deepEqual([places.filter((n) => !dir.includes(`| ${n} |`)), [...new Set(links)].filter((u) => !dir.includes(`(${u})`))], [[], []]);
  // Every source has its number in order and a retrieval date, or – where there is none (the unpublished deck)
  const head = dir.indexOf('## Quellen'), rows = dir.slice(head, dir.indexOf('\n## ', head + 1)).split(/\r?\n/).filter((l) => l.startsWith('| Q'));
  assert.deepEqual(rows.filter((l, i) => !l.startsWith(`| Q${i + 1} | `) || !/ \| (\d\d\.\d\d\.\d{4}|–) \|$/.test(l)), []);
  assert.ok(rows.length >= 30, `found ${rows.length} sources`);
});

test('the page joins numbers and units only through its helpers (no line break before %, singular for 1)', () => {
  // A unit glued on with a plain space, in string concatenation or a template literal.
  const loose = html.match(/\+ ?' (%|days?|months?|years?)'|\} (%|(days?|months?|years?)\b)|' ' \+ \w+\.u\b/g) || [];
  assert.deepEqual(loose, [], 'use pct(), unit() or valText() instead of a plain space before the unit');
});

test('the browser test page knows every assert method the model tests use', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const used = new Set(read('model.test.js').match(/assert\.\w+/g).map((x) => x.slice(7)));
  const known = new Set(read('browser.html').match(/^ {4}(\w+): \(/gm).map((x) => x.trim().slice(0, -3)));
  assert.deepEqual([...used].filter((m) => !known.has(m)), []);
});

test('shipped capacity variants differ from the defaults only in their own drivers and rank below the base case (decision 1)', () => {
  const file = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'datasets', 'kapazitaet-varianten.json'), 'utf8'));
  const sets = PL.sanitizeStore(file).sets;
  assert.equal(sets.length, 3);
  // The file holds only each variant's own drivers (value and range); the import fills the rest
  // from the current defaults, so a later change of a default carries over to the variants.
  const own = [['convSteady', 'convY1'], ['maxTurns'], ['convSteady', 'convY1']];
  file.sets.forEach(({ name, p }, i) => {
    assert.deepEqual(Object.keys(p).sort(), [...own[i], 'ranges'].sort(), name);
    assert.deepEqual(Object.keys(p.ranges).sort(), own[i], name);
  });
  // The import starts the Monte Carlo limits at each set's own worst/best (BC-59)
  sets.forEach((s) => assert.deepEqual(s.p.mcRanges, s.p.ranges, s.name));
  const [c, d, e] = sets.map((s) => s.p);
  assert.deepEqual([c.convSteady, c.convY1, d.maxTurns, e.convSteady, e.convY1], [0.044, 0.022, 5 / 36, 0.0045, 0.0023]);
  sets.forEach((s) => PL.DRIVERS.forEach(({ key }) => {
    for (const r of ['ranges', 'mcRanges']) {
      const [w, b] = s.p[r][key];
      assert.ok(Math.min(w, b) <= s.p[key] && s.p[key] <= Math.max(w, b), `${s.name}: ${key} ${s.p[key]} outside its ${r} ${w}–${b}`);
    }
  }));
  const npv = [PL.DEFAULTS, ...sets.map((s) => s.p)].map((p) => PL.simulate(PL.clone(p)).npv);
  assert.ok(npv[0] > npv[1] && npv[1] > npv[2] && npv[2] > npv[3], `NPV base > C > D > E, got ${npv.map(Math.round)}`);
});

test('settings: no KPI row, clusters in the agreed order (BC-58)', () => {
  assert.ok(!html.includes('id="live"') && !html.includes('function live('), 'the KPI row on the settings page is gone');
  const block = html.match(/const CLUSTERS = \[(.*)\];/);
  assert.ok(block, 'CLUSTERS defines the settings page order');
  const clusters = [...block[1].matchAll(/\['([^']+)', \[([^\]]*)\]\]/g)];
  assert.deepEqual(clusters.map((c) => c[1]), ['Costs', 'B2C', 'B2B', 'Best case / worst case', 'Monte Carlo', 'Valuation']);
  // every card of the page sits in exactly one cluster
  const inClusters = clusters.flatMap((c) => [...c[2].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  const groups = [...html.match(/const GROUPS = \[([\s\S]*?)\n\];/)[1].matchAll(/^ \{ t: '([^']+)'/gm)].map((x) => x[1]);
  assert.deepEqual([...inClusters].sort(), [...groups, 'ranges', 'mcRanges'].sort());
});

// German texts (BC-61): de.js assigns window.PL_DE; the page translates texts it builds with T('…', vars).
const loadDE = () => { const ctx = { window: {} }; require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'de.js'), 'utf8'), ctx); return ctx.window.PL_DE; };
// The string literals in the first argument of every T( … ) call, both arms of a ternary included
function tKeys(src) {
  const out = new Set();
  for (const m of src.matchAll(/\bT\(/g)) {
    let arg = '';
    for (let i = m.index + 2, depth = 0; i < src.length; i++) {
      const c = src[i];
      if (c === "'") { const j = src.indexOf("'", i + 1); arg += src.slice(i, j + 1); i = j; continue; }
      if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) { if (!depth) break; depth--; } else if (c === ',' && !depth) break;
      arg += c;
    }
    for (const s of arg.matchAll(/'([^']+)'/g)) out.add(s[1]);
  }
  return [...out];
}

test('every text the page translates in code has a German version (BC-61)', () => {
  const de = loadDE(), keys = tKeys(html);
  assert.ok(keys.length > 50, `found ${keys.length} texts`);
  assert.deepEqual(keys.filter((k) => !Object.prototype.hasOwnProperty.call(de, k)), []);
});

test('German texts keep the placeholders and tags of the English ones (BC-61)', () => {
  const marks = (s) => (s.match(/\{\w+\}|<\/?[a-z]+\b[^>]*>/g) || []).sort().join(' ');
  const bad = Object.entries(loadDE()).filter(([en, de]) => typeof de !== 'string' || !de.trim() || marks(en) !== marks(de) || en.startsWith(' ') !== de.startsWith(' '));
  assert.deepEqual(bad.map(([en]) => en), []);
});

test('no text file contains control characters (a backspace written by a script broke a command in the README)', () => {
  const root = path.join(__dirname, '..');
  const list = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name.startsWith('.') && e.name !== '.github' ? [] : list(path.join(d, e.name))) : [path.join(d, e.name)]));
  const files = list('.').filter((n) => /\.(md|js|html|json|ya?ml)$/.test(n));
  const bad = files.filter((n) => /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(fs.readFileSync(path.join(root, n), 'utf8')));
  assert.deepEqual(bad, []);
  // A lone carriage return keeps git from converting a file's line ends, so it goes in with CRLF (de.js, 10.12.2026)
  assert.deepEqual(files.filter((n) => /\r(?!\n)/.test(fs.readFileSync(path.join(root, n), 'utf8'))), []);
});

test('the page takes its table rows from report.js and defines none of its own (BC-69)', () => {
  assert.ok(html.includes('<script src="report.js"></script>'));
  assert.ok(!/\bhead\('|const (CMP|PLAN)_ROWS = \[/.test(html));
});

test('GitHub Actions: no action on the retired Node 20, and Dependabot keeps the actions current (BC-75)', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  // v5 is the first major of both actions that runs on Node 24
  const uses = [...read('.github/workflows/test.yml').matchAll(/uses: (actions\/[\w-]+)@v(\d+)/g)].map((m) => [m[1], +m[2]]);
  assert.deepEqual(uses.map(([a]) => a), ['actions/checkout', 'actions/setup-node']);
  assert.deepEqual(uses.filter(([, v]) => v < 5), []);
  const bot = fs.existsSync(path.join(__dirname, '..', '.github/dependabot.yml')) ? read('.github/dependabot.yml') : '';
  assert.match(bot, /package-ecosystem: "?github-actions"?[\s\S]*interval: "?weekly"?/);
});

test('the business case table has no minus sign before its group rows (BC-63)', () => {
  // The rows of the table are defined in report.js, which the page and the export share (BC-69)
  const src = fs.readFileSync(path.join(__dirname, '..', 'report.js'), 'utf8');
  const heads = [...src.matchAll(/\bhead\('([^']+)'/g)].map((m) => m[1]);
  assert.ok(heads.length >= 4, `found ${heads.length} group rows`);
  const de = loadDE();
  assert.deepEqual(heads.concat(heads.map((h) => de[h] || '')).filter((h) => /^[−-]/.test(h)), []);
});
