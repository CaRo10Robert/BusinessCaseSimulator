// Checks on files of the repo (page source, shipped data sets); run only in Node,
// because test/browser.html loads model.test.js alone.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const PL = require('../model.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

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
