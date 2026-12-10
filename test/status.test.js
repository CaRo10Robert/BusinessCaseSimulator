// STATUS.md states the results with the defaults; they must match the model, or the next deck takes old numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { section } = require('../tools/status-results.js');

test('the results in STATUS.md are those of the model with the defaults (run node tools/status-results.js after a change)', () => {
  const status = fs.readFileSync(path.join(__dirname, '..', 'STATUS.md'), 'utf8').replace(/\r\n/g, '\n');
  const start = status.indexOf('## Ergebnisse mit den Startwerten\n');
  assert.ok(start >= 0, 'section in STATUS.md');
  const end = status.indexOf('\n## ', start + 1);
  const written = status.slice(start, end).trimEnd() + '\n';
  const stamp = written.match(/Stand (.+?), nach dem Rollout/);
  assert.ok(stamp, 'date and time of the section');
  assert.equal(written, section(stamp[1]));
});
