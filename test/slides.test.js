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

// Titles of the business-case slides; a new version of the slides changes this list on purpose
const TITLES = [
  'Business case: €6.6m NPV, funded with a €441k raise',
  'Method: from the business model to one cash-flow table',
  'Cash-in grows to €1.36m by year 5, four fifths from rentals',
  'Each €5 rental leaves €3.17 for sites, staff and automats',
  'Five-year cash flow: −€157k in year 1, positive from year 2',
  'Funding need €162k, P90 €368k – we raise €441k',
  'Valuation: €6.6m NPV, still positive at a 50\u00a0% VC hurdle',
  'Scenarios: if everything goes wrong at once, we lose €3.3m',
  'Tornado: demand and ad price move the NPV most',
  'Monte Carlo: 95\u00a0% of 1,000 runs end with a positive NPV',
  'Benchmark check: at industry utilisation the case is negative',
  'Recommendation: invest €441k, test demand in month 11',
  'Backup: assumptions and sources of the business case',
];

test('the slide file holds only the 13 business-case slides, each with speaker notes (BC-62)', () => {
  const slides = names.filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  const titles = slides.map((n) => (String(parts[n]).match(/<a:t>([^<]*)<\/a:t>/) || [])[1]);
  assert.deepEqual(titles.sort(), [...TITLES].sort());
  // The document inspector offers to remove the notes too; it empties the notes placeholder and keeps the page
  // (and a slide number field on it), so only text in the notes placeholder counts
  const hasNotes = (xml) => xml.split('</p:sp>').some((sp) => sp.includes('type="body"') && /<a:t>[^<]/.test(sp));
  const notes = names.filter((n) => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(n) && hasNotes(String(parts[n])));
  assert.equal(notes.length, TITLES.length);
});

test('the slide file names no author and carries no comments, preview or account data (BC-62)', () => {
  const personal = /^ppt\/(authors|commentAuthors|revisionInfo)\.xml$|^ppt\/comments\/|^ppt\/webextensions\/|^docProps\/(thumbnail\.\w+|custom\.xml)$|^docMetadata\//;
  assert.deepEqual(names.filter((n) => personal.test(n)), []);
  // Author fields also in the workbooks behind the charts
  const authors = [];
  for (const [name, data] of Object.entries(parts)) {
    const props = name.endsWith('.xlsx') ? [unzip(data)['docProps/core.xml']] : name === 'docProps/core.xml' ? [data] : [];
    for (const xml of props) if (/<(dc:creator|cp:lastModifiedBy)\b[^>]*>[^<]/.test(String(xml))) authors.push(name);
  }
  assert.deepEqual(authors, []);
  assert.doesNotMatch(String(parts['docProps/app.xml']), /<(Company|Manager)>[^<]/);
});
