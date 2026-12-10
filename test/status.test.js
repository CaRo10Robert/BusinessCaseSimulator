// STATUS.md states the results with the defaults; they must match the model, or the next deck takes old numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { section, locate, STAMP } = require('../tools/status-results.js');

test('the results in STATUS.md are those of the model with the defaults (run node tools/status-results.js --write after a change)', () => {
  const status = fs.readFileSync(path.join(__dirname, '..', 'STATUS.md'), 'utf8').replace(/\r\n/g, '\n');
  const at = locate(status);
  assert.ok(at, 'section in STATUS.md');
  const written = status.slice(...at).trimEnd() + '\n';
  // The first stamp of the section, found by its form, not by the words after it, which change with the scenario
  const stamp = written.match(/Stand (\d\d\.\d\d\.\d{4}, \d\d:\d\d)/);
  assert.ok(stamp && STAMP.test(stamp[1]), 'date and time of the section, like 10.12.2026, 22:13');
  assert.equal(written, section(stamp[1]));
});

test('the section is found from its heading at a line start up to the next heading of level 1 or 2 or the end of the file', () => {
  const s = 'x\n## Ergebnisse mit den Startwerten\na\n### b\n';
  assert.deepEqual(locate(s), [2, s.length]);
  assert.deepEqual(locate(s + '\n## Next\n'), [2, s.length]);
  assert.deepEqual(locate(s + '\n# Top\n'), [2, s.length]);
  assert.equal(locate('### Ergebnisse mit den Startwerten\n'), null);
  assert.equal(locate('## Other\n'), null);
});
