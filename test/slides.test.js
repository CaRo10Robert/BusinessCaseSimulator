// The repo is public: the slide file holds only the business-case slides and no personal data (BC-62).
// Runs only in Node; reads the .pptx (a zip archive) with a small reader instead of a dependency.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const DECK = path.join(__dirname, '..', 'slides', 'PowerLoop-BusinessCase.pptx');

// Parts of a zip archive by name, read from its central directory
function unzip(buf) {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const parts = {};
  for (let i = 0, p = buf.readUInt32LE(end + 16); i < buf.readUInt16LE(end + 10); i++) {
    const nameLen = buf.readUInt16LE(p + 28), local = buf.readUInt32LE(p + 42);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + buf.readUInt32LE(p + 20));
    parts[buf.toString('utf8', p + 46, p + 46 + nameLen)] = buf.readUInt16LE(p + 10) === 8 ? zlib.inflateRawSync(data) : data;
    p += 46 + nameLen + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return parts;
}

const parts = unzip(fs.readFileSync(DECK));
const names = Object.keys(parts);

test('the slide file holds only the 13 business-case slides (BC-62)', () => {
  assert.equal(names.filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).length, 13);
});

test('the slide file names no author and carries no comments, preview or account data (BC-62)', () => {
  const personal = /^ppt\/(authors|commentAuthors|revisionInfo)\.xml$|^ppt\/comments\/|^ppt\/webextensions\/|^docProps\/(thumbnail\.\w+|custom\.xml)$|^docMetadata\//;
  assert.deepEqual(names.filter((n) => personal.test(n)), []);
  // Author fields also in the workbooks behind the charts
  const authors = [];
  for (const [name, data] of Object.entries(parts)) {
    const props = name.endsWith('.xlsx') ? [unzip(data)['docProps/core.xml']] : name === 'docProps/core.xml' ? [data] : [];
    for (const xml of props) if (/<(dc:creator|cp:lastModifiedBy)>[^<]/.test(String(xml))) authors.push(name);
  }
  assert.deepEqual(authors, []);
  assert.doesNotMatch(String(parts['docProps/app.xml']), /<(Company|Manager)>[^<]/);
});
