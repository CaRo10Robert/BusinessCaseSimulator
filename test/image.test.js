// Checks on the container image (BC-76) that need no Docker; tools/check-image.sh starts the image itself in CI.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (f) => (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : '');

test('container image: pinned nginx without root, with the page and every script it loads (BC-76)', () => {
  const docker = read('Dockerfile');
  assert.match(docker, /^FROM nginxinc\/nginx-unprivileged:[\w.-]+@sha256:[0-9a-f]{64}\s*$/m, 'base image pinned by digest');
  assert.match(docker, /^COPY index\.html \*\.js \/usr\/share\/nginx\/html\/\s*$/m, 'COPY of the page and the scripts');
  // COPY takes the scripts of the top folder only: every script of the page must be one of them
  const scripts = [...read('index.html').matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(scripts.length >= 5, `found ${scripts.length} scripts`);
  assert.deepEqual(scripts.filter((s) => !/^[\w.-]+\.js$/.test(s) || !fs.existsSync(path.join(root, s))), []);
  // Dependabot proposes a new base image like a new action (BC-75)
  const entry = read('.github/dependabot.yml').split(/\n\s*-\s+/).find((e) => /^package-ecosystem:\s*['"]?docker\b/m.test(e)) || '';
  assert.match(entry, /^\s*interval:\s*['"]?weekly\b/m, 'Dependabot entry for docker, weekly');
});

test('release: the image job checks the image on every run and pushes it only for a tag vX.Y.Z on main (BC-76)', () => {
  const flow = read('.github/workflows/test.yml');
  const job = flow.slice(flow.search(/^ {2}image:\s*$/m));
  assert.ok(flow.search(/^ {2}image:\s*$/m) > 0, 'job image');
  assert.match(job, /^\s*needs:\s*test\s*$/m);
  assert.match(job, /bash tools\/check-image\.sh /);
  // Every tag reaches the release step, whose check of the form fails for anything but vX.Y.Z
  assert.match(job, /^\s*if:\s*startsWith\(github\.ref, 'refs\/tags\/'\)\s*$/m);
  assert.match(job, /\[\[ \$GITHUB_REF_NAME =~ \^v\(\[0-9\]\+\\\.\[0-9\]\+\\\.\[0-9\]\+\)\$ \]\] \|\| \{/);
  assert.match(job, /git merge-base --is-ancestor "\$GITHUB_SHA" origin\/main/);
  assert.match(job, /^\s*fetch-depth:\s*0\s*$/m, 'full history for the check against main');
  assert.match(job, /image="ghcr\.io\/\$\{GITHUB_REPOSITORY,,\}:\$version"/);
});
