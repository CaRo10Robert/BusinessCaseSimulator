// Checks on the CI setup (BC-75, BC-77): run only in Node, like test/page.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (f) => (fs.existsSync(path.join(__dirname, '..', f)) ? fs.readFileSync(path.join(__dirname, '..', f), 'utf8') : '');

test('GitHub Actions: checkout and setup-node on a Node 24 major, and Dependabot checks the actions every week (BC-75)', () => {
  // v5 is the first major of both actions that runs on Node 24; every use counts, and each action must be found
  const flow = read('.github/workflows/test.yml');
  for (const a of ['checkout', 'setup-node']) {
    const vs = [...flow.matchAll(new RegExp(`uses:\\s*['"]?actions/${a}@v(\\d+)`, 'g'))].map((m) => +m[1]);
    assert.ok(vs.length && vs.every((v) => v >= 5), `actions/${a}: ${vs.length ? vs.map((v) => 'v' + v).join(', ') : 'not found as @vN'}`);
  }
  // The entry for the actions alone, so another ecosystem's schedule does not count
  const entry = read('.github/dependabot.yml').split(/\n\s*-\s+/).find((e) => /^package-ecosystem:\s*['"]?github-actions\b/m.test(e)) || '';
  assert.match(entry, /^\s*directory:\s*['"]?\/['"]?\s*$/m, 'Dependabot entry for github-actions with directory /');
  assert.match(entry, /^\s*interval:\s*['"]?weekly\b/m, 'Dependabot entry for github-actions, weekly');
});

test('browser checks: pages report the virtual time they used, and the workflow fails above half the budget (BC-77)', () => {
  // Chrome dumps the page when the budget runs out, mid-test: the result line then still says "Running…"
  for (const page of ['test/browser.html', 'test/i18n.html']) {
    assert.match(read(page), /const s = `[^\n]* \(\$\{Math\.round\(performance\.now\(\)\)\} ms\)`;/, `${page} reports its time`);
  }
  const flow = read('.github/workflows/test.yml');
  const step = flow.slice(flow.indexOf('- name: Browser checks'), flow.indexOf('\n  image:'));
  assert.ok(flow.includes('- name: Browser checks') && flow.indexOf('\n  image:') > flow.indexOf('- name: Browser checks'),
    'step Browser checks before the job image');
  const budget = +(step.match(/^\s*budget=(\d+)\s*$/m) || [])[1];
  assert.ok(budget >= 120000, `budget ${budget} ms`);
  assert.match(step, /--virtual-time-budget=\$budget /);
  assert.match(step, /\[\[ \$sum == Running\* \]\] && \{/, 'a budget that ran out is named');
  assert.match(step, /\[\[ \$sum =~ [^\n]*\]\] \|\| \{ echo "\$page: no time in the result"; exit 1; \}/, 'a missing time fails');
  assert.match(step, /\(\( BASH_REMATCH\[1\] \* 2 <= budget \)\) \|\| \{/, 'more than half the budget fails');
});
