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
  const [c, d, e] = sets.map((s) => s.p);
  assert.deepEqual([c.convSteady, c.convY1, d.maxTurns, e.convSteady, e.convY1], [0.044, 0.022, 5 / 36, 0.0045, 0.0023]);
  sets.forEach((s) => PL.DRIVERS.forEach(({ key }) => {
    const [w, b] = s.p.ranges[key];
    assert.ok(Math.min(w, b) <= s.p[key] && s.p[key] <= Math.max(w, b), `${s.name}: ${key} ${s.p[key]} outside its range ${w}–${b}`);
  }));
  const npv = [PL.DEFAULTS, ...sets.map((s) => s.p)].map((p) => PL.simulate(PL.clone(p)).npv);
  assert.ok(npv[0] > npv[1] && npv[1] > npv[2] && npv[2] > npv[3], `NPV base > C > D > E, got ${npv.map(Math.round)}`);
});
