// STATUS.md states the results with the defaults; they must match the model, or the next deck takes old numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { section, locate } = require('../tools/status-results.js');

test('the results in STATUS.md are those of the model with the defaults (run node tools/status-results.js --write after a change)', () => {
  const status = fs.readFileSync(path.join(__dirname, '..', 'STATUS.md'), 'utf8').replace(/\r\n/g, '\n');
  const at = locate(status);
  assert.ok(at, 'section in STATUS.md');
  const written = status.slice(...at).trimEnd() + '\n';
  const stamp = written.match(/Stand (.+?), nach dem Rollout/);
  assert.ok(stamp, 'date and time of the section');
  assert.equal(written, section(stamp[1]));
});

test('the section is found up to the next heading or the end of the file', () => {
  const s = 'x\n## Ergebnisse mit den Startwerten\na\n';
  assert.deepEqual(locate(s), [2, s.length]);
  assert.deepEqual(locate(s + '\n## Next\n'), [2, s.length]);
  assert.equal(locate('## Other\n'), null);
});
