// Run: node --test   (checks the engine against the lecture example and the PowerLoop deck)
const test = require('node:test');
const assert = require('node:assert/strict');
const PL = require('../model.js');

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} not within ${tol} of ${b}`);
const launchOnly = () => {
  const p = PL.clone(PL.DEFAULTS);
  // The six launch sites of the deck's market model with the deck's passengers (the defaults changed with BC-70);
  // automats and rent do not matter here, the test lifts the capacity limit
  p.sites = [['Frankfurt Hbf', 493000], ['Frankfurt Hauptwache', 93000], ['Frankfurt Konstablerwache', 98000],
    ['Mannheim Hbf', 100000], ['MyZeil mall', 35890], ['Q 6 Q 7 mall', 19726]]
    .map(([name, footfall]) => ({ name, city: '', footfall, automats: 1, live: 1, rent: 0, on: true }));
  return p;
};

test('deck slide 3/7: launch cluster gives about 274 rentals a day and 100,100 a year at 5 %', () => {
  const p = launchOnly();
  assert.equal(p.sites.reduce((a, s) => a + s.footfall, 0), 839616);   // the deck's passengers a day, not today's defaults
  p.convSteady = p.convY1; p.footfallGrowth = 0; p.vatIncl = false; p.maxTurns = 1e9;
  const r = PL.simulate(p);
  near(r.perDay[0], 274, 1);
  const rentalsY1 = r.yearly.rentals[0] / p.priceS;
  near(rentalsY1, 100100, 100100 * 0.005);
  near(r.topDown.sam, 10.0e6, 0.05e6);              // deck: SAM about €10.0m
});

test('default sites: Frankfurt and Mannheim Q6/Q7 mall at go-live, airport terminals 1 and 3 in month 13 and four Mannheim nodes in month 25 only in the growth plan (BC-70)', () => {
  const at = (m) => PL.DEFAULTS.sites.filter((s) => s.on && s.live === m);
  // The go-live with the deck's values (decisions of 11 Dec 2026: Frankfurt sites from the deck, Q6/Q7 added)
  assert.deepEqual(at(8).map((s) => [s.name, s.city, s.footfall, s.automats, s.rent, s.growth]), [['Frankfurt Hbf', 'Frankfurt', 493000, 2, 800, false],
    ['Frankfurt Hauptwache', 'Frankfurt', 93000, 1, 400, false], ['Frankfurt Konstablerwache', 'Frankfurt', 98000, 1, 400, false],
    ['MyZeil mall', 'Frankfurt', 35890, 1, 300, false], ['Mannheim Q6/Q7 mall', 'Mannheim', 19726, 1, 300, false]]);
  assert.deepEqual(at(13).map((s) => [s.name, s.city, s.footfall, s.automats, s.rent, s.growth]),
    [['Frankfurt Airport Terminal 1', 'Frankfurt', 87300, 1, 1000, true], ['Frankfurt Airport Terminal 3', 'Frankfurt', 23700, 1, 1000, true]]);
  assert.deepEqual(at(25).map((s) => [s.name, s.city, s.footfall, s.automats, s.rent, s.growth]), [['Mannheim Hbf', 'Mannheim', 101100, 1, 500, true],
    ['Mannheim Wasserturm', 'Mannheim', 15890, 1, 400, true], ['Mannheim Paradeplatz', 'Mannheim', 44910, 1, 400, true],
    ['Mannheim Neckartor (stop Abendakademie)', 'Mannheim', 24450, 1, 400, true]]);
  assert.equal(PL.DEFAULTS.sites.length, 11);
  const g = PL.clone(PL.DEFAULTS); g.growth = true;
  const S = PL.simulate(PL.clone(PL.DEFAULTS)), G = PL.simulate(g);
  assert.deepEqual([S.goLive, S.live[11], S.live[12], S.live[24]], [8, 6, 6, 6]);
  assert.deepEqual([G.goLive, G.live[11], G.live[12], G.live[23], G.live[24]], [8, 6, 8, 8, 12]);
  // The KPI gate plans only the go-live sites, in both plans
  near(S.gate.plan, at(8).reduce((a, s) => a + s.footfall * PL.funnel(PL.DEFAULTS) * PL.DEFAULTS.convY1, 0), 1e-9);
  assert.equal(G.gate.plan, S.gate.plan);
});

test('event venues: own event automats bought a month before the start, packages in 12-month steps from the start, by default only in the growth plan (BC-71)', () => {
  const p = PL.clone(PL.DEFAULTS);
  assert.deepEqual(p.venues, [{ name: 'Messe Frankfurt', automats: 2, live: 13, on: true, growth: true }, { name: 'SAP Arena Mannheim', automats: 2, live: 25, on: true, growth: true }]);
  assert.deepEqual(p.events, [1, 2, 4, 6, 8]);   // the deck funnel, per venue
  // Steady has no event venue: no event revenue, cost or event automat
  const S = PL.simulate(p);
  assert.ok(S.lines.events.every((x) => x === 0) && S.lines.eventOps.every((x) => x === 0));
  p.growth = true;
  const R = PL.simulate(p), none = PL.clone(p);
  none.venues = [];
  const R0 = PL.simulate(none);
  // Messe buys its two event automats in month 12, SAP Arena in month 24; nothing else changes in the investment
  assert.deepEqual(R.lines.automats.map((x, i) => x - R0.lines.automats[i]), R.lines.automats.map((_, i) => (i === 11 || i === 23 ? 2 * p.eventAutomat : 0)));
  assert.ok(R.lines.events.slice(0, 12).every((x) => x === 0), 'no event before month 13');
  const run = p.platformPerAutomat + p.simPerAutomat + p.maintPct * p.eventAutomat / 12;   // a month, per event automat
  const rev = (n) => n * p.eventDays * p.eventPricePerDay * 2;                               // n events on 2 automats
  const cost = (n, months) => n * p.eventDays * p.eventCostPerDay * 2 + 2 * months * run;
  // A twelfth of the year's packages each month: Messe months 13–24 are its first year (1 event), 25–36 its second
  near(R.lines.events[12], rev(1 / 12), 1e-9);
  near(R.lines.eventOps[12], cost(1 / 12, 1), 1e-9);
  near(R.yearly.events[1], rev(1), 1e-6);
  near(R.yearly.eventOps[1], cost(1, 12), 1e-6);
  // Year 3 (months 25–36): Messe 2, SAP Arena 1 in its first year; year 5: Messe 6, SAP Arena 4
  near(R.yearly.events[2], rev(2) + rev(1), 1e-6);
  near(R.yearly.eventOps[2], cost(2, 12) + cost(1, 12), 1e-6);
  near(R.yearly.events[4], rev(6) + rev(4), 1e-6);
  // A venue switched off, without automats, or only in growth while steady runs has neither events nor cost
  const off = PL.clone(p); off.venues[1].on = false;
  const zero = PL.clone(p); zero.venues[1].automats = 0;
  for (const q of [off, zero]) near(PL.simulate(q).yearly.eventOps[2], cost(2, 12), 1e-6);
  const both = PL.clone(PL.DEFAULTS); both.venues[0].growth = false;   // Messe in both plans
  near(PL.simulate(both).yearly.events[1], rev(1), 1e-6);
  // A go-live delay moves start and purchase, and the year steps with them: no jump for one month
  const d = PL.clone(p); d.delay = 1;
  const Rd = PL.simulate(d);
  assert.equal(Rd.lines.automats[12] - PL.simulate(Object.assign(PL.clone(d), { venues: [] })).lines.automats[12], 2 * p.eventAutomat);
  near(Rd.lines.events[13], rev(1 / 12), 1e-9);
  near(Rd.yearly.events[1], rev(11 / 12), 1e-6);
  // Venues start at the earliest after the KPI gate in month 11, in whole months, or the purchase never happens
  assert.deepEqual(PL.sanitize({ version: 1, venues: [{ name: 'X', automats: 2.6, live: 5, growth: 'yes' }, { name: 'Y', live: 12.4, on: false, growth: true }, null] }).venues,
    [{ name: 'X', automats: 3, live: 12, on: true, growth: false }, { name: 'Y', automats: 1, live: 12, on: false, growth: true }]);
});

test('event automat break-even per venue: days a year to cover running cost and depreciation, planned days in months 25 to 36, payback (BC-72)', () => {
  const p = PL.clone(PL.DEFAULTS);
  assert.deepEqual(PL.siteBreakEven(p).events, []);   // steady: no event venue
  p.growth = true;
  const ev = PL.siteBreakEven(p).events;
  const day = p.eventPricePerDay - p.eventCostPerDay;                                       // €350
  const runYear = 12 * (p.platformPerAutomat + p.simPerAutomat + p.maintPct * p.eventAutomat / 12);
  assert.deepEqual(ev.map((e) => [e.name, e.automats]), [['Messe Frankfurt', 2], ['SAP Arena Mannheim', 2]]);
  for (const e of ev) near(e.breakEvenDays, (runYear + p.eventAutomat / p.automatLife) / day, 1e-9);   // about 5.8 days a year
  // Months 25–36 are the Messe's second year (2 events) and the first of SAP Arena (1 event), 5 days each
  assert.deepEqual(ev.map((e) => e.plannedDays), [10, 5]);
  ev.forEach((e) => near(e.paybackMonths, p.eventAutomat / ((e.plannedDays * day - runYear) / 12), 1e-9));
  const q = PL.clone(p); q.eventPricePerDay = q.eventCostPerDay;
  assert.ok(PL.siteBreakEven(q).events.every((e) => e.breakEvenDays === Infinity && e.paybackMonths === Infinity));
  // The B2B factor scales the planned days; the row counts the automats of the venue
  const half = PL.clone(p); half.b2bFactor = 0.5; half.venues[0].automats = 3;
  assert.deepEqual(PL.siteBreakEven(half).events.map((e) => [e.plannedDays, e.automats]), [[5, 3], [2.5, 2]]);
  // A start within months 25–36 counts only its months there; none after month 36, go-live delay included
  const mid = PL.clone(p); mid.venues = [{ name: 'Mid', automats: 2, live: 31, on: true, growth: false }];
  near(PL.siteBreakEven(mid).events[0].plannedDays, 6 / 12 * 5, 1e-9);
  const off = PL.clone(p); off.venues[0].on = false; off.venues[1].automats = 0;
  assert.deepEqual(PL.siteBreakEven(off).events, []);
  const late = PL.clone(p); late.venues = [{ name: 'Late', automats: 2, live: 37, on: true, growth: false }];
  const delayed = PL.clone(p); delayed.venues = [{ name: 'Delayed', automats: 2, live: 34, on: true, growth: false }]; delayed.delay = 4;   // starts in month 38
  assert.deepEqual([late, delayed].map((x) => PL.siteBreakEven(x).events[0].plannedDays), [0, 0]);
  assert.deepEqual([late, delayed].map((x) => PL.simulate(x).yearly.events[2]), [0, 0]);
  // The site rows follow the plan: steady the go-live, growth adds the clusters as one row each
  assert.deepEqual(PL.siteBreakEven(PL.DEFAULTS).rows.map((r) => r.name), ['Frankfurt Hbf', 'Frankfurt Hauptwache', 'Frankfurt Konstablerwache', 'MyZeil mall', 'Mannheim Q6/Q7 mall']);
  assert.deepEqual(PL.siteBreakEven(p).rows.map((r) => r.name).slice(-3), ['Mannheim Neckartor (stop Abendakademie)', 'Cluster 3', 'Cluster 4']);
});

test('lecture slide 13: cash flow -350 … 3000 has max. negative cumulated cash flow -2800', () => {
  const cf = [-350, -1750, -700, 1050, 3000];
  const v = PL.valuation(cf, 0.10, false);
  assert.equal(Math.min(...v.cumD.map((_, t) => cf.slice(0, t + 1).reduce((a, b) => a + b, 0))), -2800);
  const manual = cf.reduce((a, c, t) => a + c / 1.1 ** (t + 1), 0);
  near(v.npv, manual, 1e-9);
  near(PL.npvAt(cf, v.irr, false), 0, 1e-6);
  const d = cf.map((c, t) => c / 1.1 ** (t + 1));
  const cum4 = d.slice(0, 4).reduce((x, y) => x + y, 0);
  near(v.payback, 4 + -cum4 / d[4], 1e-9);          // reached during year 5
});

test('slide 14: terminal value CF_const / (i (1+i)^n)', () => {
  near(PL.npvAt([100], 0.1, true), 100 / 1.1 + 100 / (0.1 * 1.1), 1e-9);
  const cf = [-500, 100, 100, 100, 100];
  near(PL.npvAt(cf, PL.irr(cf, true), true), 0, 1e-6);   // IRR uses the same formula
});

test('IRR does not exist without a sign change (slide 15 footnote)', () => {
  assert.equal(PL.irr([-1, -2, -3], false), null);
});

test('yearly and monthly cash flows add up to the same total', () => {
  const r = PL.simulate(PL.clone(PL.DEFAULTS));
  near(r.cf.reduce((a, b) => a + b, 0), r.monthlyCf.reduce((a, b) => a + b, 0), 1e-6);
  near(r.cumY[4], r.cum[59], 1e-6);
  assert.ok(r.fundingNeed > 0 && r.troughMonth > 0);
});

test('funding need is the deepest point of the monthly cumulated cash flow', () => {
  const r = PL.simulate(PL.clone(PL.DEFAULTS));
  const min = Math.min(...r.cum);
  near(r.fundingNeed, -min, 1e-6);
  assert.equal(r.cum[r.troughMonth - 1], min);
});

test('worst < base < best for NPV and funding need', () => {
  const p = PL.clone(PL.DEFAULTS);
  const [w, b, x] = ['worst', 'base', 'best'].map((k) => PL.simulate(PL.scenario(p, k)));
  assert.ok(w.npv < b.npv && b.npv < x.npv);
  assert.ok(w.fundingNeed > b.fundingNeed && b.fundingNeed > x.fundingNeed);
});

test('a go-live delay moves the first rental revenue by the same months', () => {
  const p = PL.clone(PL.DEFAULTS);
  const first = (r) => r.lines.rentals.findIndex((x) => x > 0) + 1;
  const a = PL.simulate(p); p.delay = 3; const d = PL.simulate(p);
  assert.equal(first(d) - first(a), 3);
  assert.ok(d.fundingNeed > a.fundingNeed);
});

test('Monte Carlo is reproducible for a seed and its percentiles are ordered', () => {
  const p = PL.clone(PL.DEFAULTS);
  const a = PL.monteCarlo(p, 200, 7), b = PL.monteCarlo(p, 200, 7);
  assert.deepEqual(a.npvP, b.npvP);
  assert.ok(a.npvP[0] <= a.npvP[1] && a.npvP[1] <= a.npvP[2]);
  assert.ok(a.fan.p10.every((v, i) => v <= a.fan.p90[i]));
});

test('tornado holds every driver once and is sorted by swing', () => {
  const t = PL.tornado(PL.clone(PL.DEFAULTS));
  assert.equal(t.length, PL.DRIVERS.length);
  for (let i = 1; i < t.length; i++) assert.ok(Math.abs(t[i - 1].best - t[i - 1].worst) >= Math.abs(t[i].best - t[i].worst));
});

test('every driver has a worst/best range in the defaults', () => {
  for (const d of PL.DRIVERS) assert.equal(PL.DEFAULTS.ranges[d.key].length, 2, d.key);
});

test('capacity caps rentals per automat; the rest shows as unserved demand', () => {
  const p = PL.clone(PL.DEFAULTS);
  p.maxTurns = 1;
  const r = PL.simulate(p);
  const hbf = PL.siteBreakEven(p).rows[0];
  assert.equal(hbf.forecast, 2 * p.banksPerAutomat * 1);
  assert.ok(hbf.demand > hbf.forecast);
  assert.ok(r.demand[20] > r.perDay[20]);
});

test('network break-even adds company overhead to the site cost', () => {
  const b = PL.siteBreakEven(PL.clone(PL.DEFAULTS));
  near(b.network.breakEven * b.contribution, b.network.fixedDay + b.overheadDay, 1e-6);
  assert.ok(b.contribution > 0);
});

test('conversion: 12 months at year-1 rate, then linear, steady from month 24', () => {
  const p = PL.clone(PL.DEFAULTS);
  for (let k = 0; k < 12; k++) assert.equal(PL.convAt(p, k), p.convY1);
  near(PL.convAt(p, 12), p.convY1 + (p.convSteady - p.convY1) / 12, 1e-12);
  assert.equal(PL.convAt(p, 23), p.convSteady);
});

test('a very high IRR is found (9,900 %, the model about 650 %), and it is missing when the sign changes twice', () => {
  near(PL.irr([-1, 100], false), 99, 1e-6);
  // A high IRR of the model itself is found too (since BC-70 about 650 % with laptops only)
  const p = PL.clone(PL.DEFAULTS); p.laptopShare = 1;
  const r = PL.simulate(p);
  assert.ok(r.irr > 5, 'IRR ' + r.irr);
  near(PL.npvAt(r.cf, r.irr, p.tv), 0, 1e-6);
  assert.equal(PL.irr([-100, 150, -200, 10, 10], false), null);
});

test('payback counts the last time the cumulated discounted cash flow turns positive', () => {
  assert.equal(PL.valuation([-100, 150, -200, 10, 10], 0, false).payback, null);
  near(PL.valuation([10, -50, 100], 0, false).payback, 2 + 40 / 100, 1e-9);
});

test('pasted settings are sanitised: markup and strings never reach the inputs', () => {
  const s = PL.sanitize({ version: 1, priceS: '"><img src=x onerror=alert(1)>', convY1: '0.05', events: ['x', 2],
    sites: [{ name: '<b>x</b>', footfall: '1e5', automats: 'two' }], ranges: { need: ['a', 0.03] }, bankCycles: 0 });
  assert.equal(s.priceS, PL.DEFAULTS.priceS);
  assert.equal(s.convY1, 0.05);
  assert.deepEqual(s.events.slice(0, 2), [PL.DEFAULTS.events[0], 2]);
  assert.equal(s.sites[0].footfall, 1e5);
  assert.equal(s.sites[0].automats, 1);
  assert.deepEqual(s.ranges.need, [PL.DEFAULTS.ranges.need[0], 0.03]);
  assert.equal(s.bankCycles, PL.DEFAULTS.bankCycles);
  assert.ok(Number.isFinite(PL.simulate(s).npv));
});

test('edge inputs stay finite: no sites, zero automats, zero capacity', () => {
  const p = PL.clone(PL.DEFAULTS);
  p.sites[0].automats = 0; p.maxTurns = 0;
  const b = PL.siteBreakEven(p);
  assert.ok(b.rows.every((r) => Number.isFinite(r.perAutomat)));
  p.sites.forEach((s) => { s.on = false; });
  assert.ok(Number.isFinite(PL.simulate(p).npv));
});

test('one bound for typed and pasted values: overflow, shares above 100 %, fractions of counts', () => {
  assert.ok(Number.isNaN(PL.bound('priceS', 1e308)));
  assert.ok(Number.isNaN(PL.bound('laptopShare', 5)));
  assert.equal(PL.bound('automats', 1.5), 2);
  assert.ok(Number.isNaN(PL.bound('delay', -1)));
  const s = PL.sanitize({ version: 1, priceS: 1e308, events: [1e308, 2], laptopShare: 5, tv: 1,
    sites: [{ name: 'x', automats: 1.5, on: 'false' }], ranges: { delay: [6, -1] } });
  assert.equal(s.priceS, PL.DEFAULTS.priceS);
  assert.equal(s.laptopShare, PL.DEFAULTS.laptopShare);
  assert.equal(s.tv, PL.DEFAULTS.tv);
  assert.equal(s.sites[0].automats, 2);
  assert.equal(s.sites[0].on, true);
  assert.deepEqual(s.ranges.delay, [6, PL.DEFAULTS.ranges.delay[1]]);
  assert.ok(Number.isFinite(PL.simulate(s).npv));
});

test('corporate rentals carry smartphone wear even when B2C rents only laptops', () => {
  const p = PL.clone(PL.DEFAULTS); p.laptopShare = 1;
  const q = PL.clone(PL.DEFAULTS);
  near(PL.unitEconomics(p).varCorp, PL.unitEconomics(q).varCorp, 1e-12);
});

test('pasted values of the wrong type fall back to the default', () => {
  const s = PL.sanitize({ version: 1, priceS: null, convY1: '', rate: true, laptopShare: [0.5],
    sites: [{ name: 'a', footfall: 100000, automats: null, live: 8, rent: 400, on: true }] });
  assert.equal(s.priceS, PL.DEFAULTS.priceS);
  assert.equal(s.convY1, PL.DEFAULTS.convY1);
  assert.equal(s.rate, PL.DEFAULTS.rate);
  assert.equal(s.laptopShare, PL.DEFAULTS.laptopShare);
  assert.equal(s.sites[0].automats, 1);
  assert.equal(PL.bound('priceS', '7.5'), 7.5);
});

test('changes lists the settings that differ from the defaults', () => {
  const p = PL.clone(PL.DEFAULTS);
  assert.deepEqual(PL.changes(p), []);
  p.priceS = 6; p.events[2] = 9; p.sites[0].rent = 900; p.venues[1].live = 30; p.ranges.need[1] = 0.05; p.tv = false;
  assert.deepEqual(PL.changes(p).sort(), ['events', 'priceS', 'ranges.need', 'sites', 'tv', 'venues']);
  assert.deepEqual(PL.changes(PL.sanitize(JSON.parse(JSON.stringify(PL.DEFAULTS)))), []);
});

test('stored data sets are sanitised, keep unique ids and never end up empty', () => {
  assert.deepEqual(PL.sanitizeStore(null).sets.map((s) => s.name), [PL.DEFAULT_SET]);
  assert.deepEqual(PL.sanitizeStore({ sets: [] }).sets.length, 1);
  const s = PL.sanitizeStore({ active: 'b', sets: [
    { id: 'a', name: '<b>x</b>', p: { version: 1, priceS: 7 } },
    { id: 'a', name: 5, note: { x: 1 }, p: 'junk' },
    'junk', { id: 'b', name: 'B', p: { priceS: 1e308 } }] });
  assert.equal(s.sets.length, 3);
  assert.equal(new Set(s.sets.map((x) => x.id)).size, 3);
  assert.equal(s.active, 'b');
  assert.equal(s.sets[0].name, '<b>x</b>');           // kept as text; the page escapes it
  assert.equal(s.sets[0].p.priceS, 7);
  assert.equal(s.sets[1].name, 'Data set');
  assert.equal(s.sets[1].note, '');
  assert.deepEqual(PL.changes(s.sets[1].p), []);
  assert.equal(s.sets[2].p.priceS, PL.DEFAULTS.priceS);
  assert.equal(PL.sanitizeStore({ active: 'zz', sets: [{ id: 'q' }] }).active, 'q');
});

test('waterfall: the steps from price paid add up to the contribution per rental', () => {
  for (const ls of [0, 0.3]) {
    const p = PL.clone(PL.DEFAULTS); p.laptopShare = ls;
    const w = PL.waterfall(p);
    const sum = w.slice(0, -1).reduce((a, s) => a + s.v, 0);
    near(sum, PL.unitEconomics(p).contribution, 1e-9);
    near(w[w.length - 1].v, PL.unitEconomics(p).contribution, 1e-12);
  }
});

test('burn: average burn times months to the trough equals the funding need', () => {
  const r = PL.simulate(PL.clone(PL.DEFAULTS));
  const b = PL.burn(r);
  near(b.avg * r.troughMonth, r.fundingNeed, 1e-6);
  assert.ok(b.peak >= b.avg);
});

test('two-way grid: NPV never falls when steady conversion rises', () => {
  const p = PL.clone(PL.DEFAULTS);
  const g = PL.grid(p, 'convSteady', 'maxTurns', 5);
  assert.equal(g.z.length, g.ys.length);
  assert.equal(g.z[0].length, g.xs.length);
  for (const row of g.z) for (let j = 1; j < row.length; j++) assert.ok(row[j] >= row[j - 1] - 1e-6);
  const d = PL.grid(p, 'delay', 'need', 7);
  assert.deepEqual(d.xs, [0, 1, 2, 3, 4]);           // whole months, no duplicates
});

test('payback per automat is its investment over its monthly cash margin', () => {
  const p = PL.clone(PL.DEFAULTS);
  const r = PL.siteBreakEven(p).rows[0];
  const u = PL.unitEconomics(p);
  near(r.paybackMonths * r.margin, p.automatPrice + p.install + p.banksPerAutomat * u.bankCost, 1e-6);
  assert.ok(r.utilisation > 0 && r.utilisation <= 1);
});

test('Monte Carlo: a higher correlation of drivers widens the spread', () => {
  assert.equal(PL.DEFAULTS.mcCorr, 0.5);
  const set = (rho) => { const p = PL.clone(PL.DEFAULTS); p.mcCorr = rho; return p; };
  const [r0, r5, r1] = [0, 0.5, 1].map((rho) => PL.monteCarlo(set(rho), 400, 7));
  // With ρ = 1 low draws put every driver on its worst side, so the lowest run comes close to the worst scenario.
  assert.ok(Math.min(...r1.npv) < PL.simulate(PL.scenario(set(1), 'worst')).npv / 2, 'low draws must lean to the worst side');
  assert.ok(r1.npvP[0] < r5.npvP[0] && r5.npvP[0] < r0.npvP[0], `P10 of NPV should fall: ${[r0, r5, r1].map((r) => Math.round(r.npvP[0]))}`);
  assert.ok(r1.needP[2] > r5.needP[2] && r5.needP[2] > r0.needP[2], `P90 of funding need should rise: ${[r0, r5, r1].map((r) => Math.round(r.needP[2]))}`);
  assert.ok(Number.isNaN(PL.bound('mcCorr', 1.5)) && Number.isNaN(PL.bound('mcCorr', -0.2)), 'ρ outside 0–1 is rejected');
  assert.equal(PL.bound('mcCorr', 0.3), 0.3);
});


test('Monte Carlo draws: quantiles of triangle, uniform and normal', () => {
  // draw(shape, z, a, c, b): z standard normal from the copula, a ≤ c ≤ b the limits and the base value
  near(PL.draw('tri', -8, 1, 2, 4), 1, 1e-6);
  near(PL.draw('tri', 8, 1, 2, 4), 4, 1e-6);
  near(PL.draw('uni', 0, 1, 2, 4), 2.5, 1e-6);
  near(PL.draw('uni', -8, 1, 2, 4), 1, 1e-6);
  near(PL.draw('norm', 0, 1, 2, 4), 2, 1e-9);                 // median at base
  near(PL.draw('norm', -1.6449, 1, 2, 4), 1, 1e-3);           // limits are the 5 % and 95 % quantiles
  near(PL.draw('norm', 1.6449, 1, 2, 4), 4, 1e-3);
  assert.ok(PL.draw('norm', -3, 1, 2, 4) < 1 && PL.draw('norm', 3, 1, 2, 4) > 4, 'normal draws may leave the limits');
});

test('Monte Carlo with default limits and shapes gives the earlier result', () => {
  const p = PL.clone(PL.DEFAULTS);
  assert.deepEqual(p.mcRanges, p.ranges);
  assert.ok(PL.DRIVERS.every((d) => p.mcDist[d.key] === 'tri'));
  const m = PL.monteCarlo(p, 1000, 42);
  // Values since Q6/Q7 in Mannheim joined the go-live on 11 Dec 2026 (before: 0.912, 93839, 2068859, 4286988);
  // since the expansion clusters of 10 Dec 2026, night, steady is the go-live only (before, with the
  // airport, Mannheim and both event venues in steady: 0.964, 1041194, 4651728, 8738373; with SAP Arena on the Messe
  // automats: 0.975, 1252008, 4905394, 8969446; before the SAP Arena: 0.964, 1029163, 4612554, 8637702; before BC-70:
  // 0.964, 1355701, 6147437, 11632014; before BC-66: 0.954, 1097252, 6015800, 12050750)
  assert.equal(m.pPositive, 0.919);
  assert.deepEqual(m.npvP.map(Math.round), [166822, 2286399, 4701505]);
  // Monte Carlo limits are separate: narrowing them changes the Monte Carlo, not the worst scenario
  const q = PL.clone(p);
  q.mcRanges.need = [0.019, 0.021];
  assert.notDeepEqual(PL.monteCarlo(q, 1000, 42).npvP, m.npvP, 'limits');
  assert.equal(PL.simulate(PL.scenario(q, 'worst')).npv, PL.simulate(PL.scenario(p, 'worst')).npv);
  // The shape alone changes the draws
  const u = PL.clone(p);
  u.mcDist.need = 'uni';
  assert.notDeepEqual(PL.monteCarlo(u, 1000, 42).npvP, m.npvP, 'shape');
});

test('pasted Monte Carlo limits and shapes are sanitised', () => {
  const s = PL.sanitize({ mcDist: { need: 'norm', pass: 'foo', nope: 'uni' }, mcRanges: { need: [0.005, 2], pass: 'x' } });
  assert.equal(s.mcDist.need, 'norm');
  assert.equal(s.mcDist.pass, 'tri');
  assert.ok(!('nope' in s.mcDist));
  assert.deepEqual(s.mcRanges.need, [0.005, PL.DEFAULTS.mcRanges.need[1]]);
  assert.deepEqual(s.mcRanges.pass, PL.DEFAULTS.mcRanges.pass);
  assert.deepEqual(PL.changes(PL.clone(PL.DEFAULTS)), []);
  assert.deepEqual(PL.changes(s).sort(), ['mcDist.need', 'mcRanges.need']);
  // Without own limits the Monte Carlo starts at the pasted worst/best
  assert.deepEqual(PL.sanitize({ ranges: { need: [0.04, 0.2] } }).mcRanges.need, [0.04, 0.2]);
  assert.deepEqual(PL.sanitize({ ranges: { need: [0.04, 0.2] }, mcRanges: { need: ['x', 0.3] } }).mcRanges.need, [0.04, 0.3]);
});

test('Monte Carlo reports median and P10–P90 for extra metrics', () => {
  const p = PL.clone(PL.DEFAULTS);
  const m = PL.monteCarlo(p, 300, 7, { npv: (s) => s.npv, irr: (s) => s.irr ?? -Infinity });
  assert.deepEqual(m.q.npv, m.npvP);
  assert.equal(m.q.irr.length, 3);
  assert.ok(m.q.irr[0] <= m.q.irr[1] && m.q.irr[1] <= m.q.irr[2]);
});

test('Monte Carlo limits that do not include base are widened to base', () => {
  // Uniform draws of 'need' (base 2 %) between the given limits; returns the lowest and highest draw
  const span = (limits) => {
    const p = PL.clone(PL.DEFAULTS), need = [];
    p.mcRanges.need = limits;
    p.mcDist.need = 'uni';
    PL.monteCarlo(p, 200, 5, { need: (s) => { need.push(s.p.need); return 0; } });
    return [Math.min(...need), Math.max(...need)];
  };
  const [lo1, hi1] = span([0.005, 0.01]);   // base above both limits: uniform from 0.5 % to 2 %
  assert.ok(lo1 >= 0.005 && hi1 <= 0.02 && hi1 > 0.015, `below base: ${lo1}–${hi1}`);
  const [lo2, hi2] = span([0.05, 0.1]);     // base below both limits: uniform from 2 % to 10 %
  assert.ok(lo2 >= 0.02 && lo2 < 0.025 && hi2 <= 0.1, `above base: ${lo2}–${hi2}`);
});

test('a normal Monte Carlo draw outside the allowed values is set to the nearest allowed value', () => {
  const p = PL.clone(PL.DEFAULTS);
  p.mcDist.need = 'norm';
  p.mcRanges.need = [0.001, 0.9];          // wide: a few per cent of the draws fall below 0 % or above 100 %
  p.mcDist.delay = 'norm';
  p.mcRanges.delay = [12, 0];
  const need = [], delay = [];
  PL.monteCarlo(p, 300, 3, { need: (s) => need.push(s.p.need), delay: (s) => delay.push(s.p.delay) });
  assert.ok(Math.min(...need) >= 0 && Math.max(...need) <= 1, `need ${Math.min(...need)}–${Math.max(...need)}`);
  assert.ok(delay.every((x) => Number.isInteger(x) && x >= 0), 'delay');
});

test('burn rate per month: negative yearly cash flow over 12, zero in years without burn (BC-64)', () => {
  const r = PL.simulate(PL.clone(PL.DEFAULTS)), b = PL.burnByYear(r);
  assert.equal(b.length, 5);
  r.cf.forEach((cf, y) => near(b[y], cf < 0 ? -cf / 12 : 0, 1e-9));
  assert.ok(b[0] > 0, 'the plan burns cash in its first year');
  assert.ok(b.some((x) => x === 0), 'and stops burning in a later year');
});

// Two sites of 1 automat each; the second goes live in month 13 in the city given
const twoSites = (cityB) => {
  const p = PL.clone(PL.DEFAULTS);
  p.sites = [{ name: 'A', city: 'X', footfall: 100000, automats: 1, live: 1, rent: 0, on: true },
    { name: 'B', city: cityB, footfall: 100000, automats: 1, live: 13, rent: 0, on: true }];
  p.maxTurns = 1e9; p.footfallGrowth = 0; p.convY1 = p.convSteady = 0.05;
  return p;
};
const demandAt = (p, e, i) => { const q = PL.clone(p); q.netEffect = e; return PL.simulate(q).demand[i]; };

test('network effect: conversion grows with n·log n of the automats live in the site\'s city (BC-66)', () => {
  const same = twoSites('X');
  near(demandAt(same, 0.1, 11) / demandAt(same, 0, 11), 1, 1e-12);                     // month 12: one automat in X
  near(demandAt(same, 0.1, 12) / demandAt(same, 0, 12), 1 + 0.1 * Math.log(2), 1e-12);  // month 13: two
  const other = twoSites('Y'), own = twoSites('');                                       // '' = a city of its own
  near(demandAt(other, 0.1, 12) / demandAt(other, 0, 12), 1, 1e-12);
  near(demandAt(own, 0.1, 12) / demandAt(own, 0, 12), 1, 1e-12);
  const none = twoSites(''); none.sites[0].city = '';                                    // two sites without a city
  near(demandAt(none, 0.1, 12) / demandAt(none, 0, 12), 1, 1e-12);
  const named = twoSites(''); named.sites[1].name = 'X';                                 // site “X” is not city X
  near(demandAt(named, 0.1, 12) / demandAt(named, 0, 12), 1, 1e-12);
  const big = twoSites('X'); big.sites[0].automats = 2;                                  // from 2 to 3 automats
  near(demandAt(big, 0.1, 12) / demandAt(big, 0, 12), 1 + 0.1 * Math.log(3 / 2), 1e-12);
  const late = twoSites('X'); late.delay = 2;                                            // the effect moves with go-live
  near(demandAt(late, 0.1, 13) / demandAt(late, 0, 13), 1, 1e-12);
  near(demandAt(late, 0.1, 14) / demandAt(late, 0, 14), 1 + 0.1 * Math.log(2), 1e-12);
  const spaced = twoSites('X '); near(demandAt(spaced, 0.1, 12) / demandAt(spaced, 0, 12), 1 + 0.1 * Math.log(2), 1e-12);
  // A driver like the others: base 0.05, worst 0, best 0.1
  assert.deepEqual([PL.DEFAULTS.netEffect, PL.DEFAULTS.ranges.netEffect], [0.05, [0, 0.1]]);
  assert.ok(PL.DRIVERS.some((d) => d.key === 'netEffect'));
  assert.deepEqual(['worst', 'best'].map((k) => PL.scenario(PL.DEFAULTS, k).netEffect), [0, 0.1]);
  assert.ok(Number.isNaN(PL.bound('netEffect', 1.5)), 'at most 1');
});

test('sites keep their city; sets saved without one take it from the default site of the same name (BC-66)', () => {
  const s = PL.sanitize({ version: 1, sites: [{ name: 'Mannheim Hbf', footfall: 1, automats: 1, live: 1, rent: 0 },
    { name: 'Elsewhere', city: 'Köln', footfall: 1, automats: 1, live: 1, rent: 0 }, { name: 'Unknown' }] });
  assert.deepEqual(s.sites.map((x) => x.city), ['Mannheim', 'Köln', '']);
  const saved = { version: 1, sites: PL.DEFAULTS.sites.map(({ city, ...x }) => x) };   // stored before BC-66
  assert.deepEqual(PL.changes(PL.sanitize(saved)), []);
  assert.deepEqual(PL.changes(PL.sanitize(PL.clone(PL.DEFAULTS))), []);
});

test('growth plan: Frankfurt 2 in month 13, Mannheim in month 25, clusters 3 and 4 in months 37 and 49; steady is the go-live (BC-67)', () => {
  const p = PL.clone(PL.DEFAULTS);
  assert.equal(p.growth, false);
  const plan = (q) => PL.planSites(q).map((s) => [s.name, s.live]);
  assert.deepEqual(plan(p), [['Frankfurt Hbf', 8], ['Frankfurt Hauptwache', 8], ['Frankfurt Konstablerwache', 8], ['MyZeil mall', 8], ['Mannheim Q6/Q7 mall', 8]]);
  p.growth = true;
  assert.deepEqual(plan(p).map(([, live]) => live), [8, 8, 8, 8, 8, 13, 13, 25, 25, 25, 25, 37, 49]);
  assert.deepEqual(p.growthClusters, [{ name: 'Cluster 3', live: 37, stations: 6, footfall: 50000 }, { name: 'Cluster 4', live: 49, stations: 6, footfall: 50000 }]);
  assert.deepEqual([p.growthAutomats, p.growthRent], [1, 400]);
  // A cluster counts as one site with the sum of its stations and is a city of its own
  const c3 = PL.planSites(p).find((s) => s.name === 'Cluster 3');
  assert.deepEqual([c3.footfall, c3.automats, c3.rent, c3.net, c3.growth], [300000, 6, 400, '\u0000cluster 0', true]);
  // Six stations of 50,000 give the same result as the cluster: demand and capacity add up
  const six = PL.clone(p); six.growthClusters = [p.growthClusters[1]];
  for (let k = 0; k < 6; k++) six.sites.push({ name: 'S' + k, city: 'Cluster 3', footfall: 50000, automats: 1, live: 37, rent: 400, on: true, growth: true });
  near(PL.simulate(six).npv, PL.simulate(p).npv, 1e-6);
  // A cluster without stations adds nothing
  const empty = PL.clone(p); empty.growthClusters[1].stations = 0;
  assert.deepEqual(plan(empty).map(([n]) => n).slice(-1), ['Cluster 3']);
  const steady = PL.simulate(PL.DEFAULTS), growth = PL.simulate(p);
  assert.deepEqual([steady.live[59], growth.live[59]], [6, 6 + 2 + 4 + 6 + 6]);
  assert.ok(growth.cashIn[4] > steady.cashIn[4]);
});

test('growth clusters: each station has the set automats and rent, each cluster is a network of its own, and growth-only sites never move the go-live (BC-67)', () => {
  const g = PL.clone(PL.DEFAULTS);
  g.growth = true; g.growthAutomats = 2; g.growthRent = 600;
  const c3 = PL.planSites(g).find((s) => s.name === 'Cluster 3');
  assert.deepEqual([c3.automats, c3.rent, c3.footfall], [12, 600, 300000]);
  // Rentals per automat: the network of the plan counts its own automats (6 steady, 24 growth)
  const s = PL.clone(PL.DEFAULTS), d = PL.clone(PL.DEFAULTS);
  d.growth = true;
  assert.deepEqual([PL.siteBreakEven(s).network.automats, PL.siteBreakEven(d).network.automats], [6, 24]);
  // A cluster named like a city stays a city of its own; two clusters of one name are two networks
  const named = PL.clone(d);
  named.growthClusters[0].name = 'Frankfurt'; named.growthClusters[1].name = 'Frankfurt';
  near(PL.simulate(named).npv, PL.simulate(d).npv, 1e-6);
  // A growth-only site before the go-live neither moves the go-live nor empties the target of the KPI gate
  const early = PL.clone(d);
  early.sites.find((x) => x.growth).live = 5;
  const r = PL.simulate(early), base = PL.simulate(s);
  assert.deepEqual([r.goLive, r.gate.plan], [base.goLive, base.gate.plan]);
  // Without a site of both plans the other starts of the plan set the go-live, and the KPI gate has no target
  const none = PL.clone(d);
  for (const x of none.sites) x.growth = true;
  const n = PL.simulate(none);
  assert.deepEqual([n.goLive, n.gate.plan], [8, 0]);
  assert.ok(base.gate.plan > 0);
});

test('growth clusters follow the go-live delay and their settings are bounded (BC-67)', () => {
  const p = PL.clone(PL.DEFAULTS); p.delay = 2; p.growth = true;
  const live = PL.simulate(p).live;
  assert.deepEqual([live[37] - live[36], live[38] - live[37]], [0, 6]);   // cluster 3 in month 39
  assert.ok(Number.isNaN(PL.bound('clusterLive', 11)) && PL.bound('clusterLive', 12) === 12, 'clusters only after the KPI gate');
  assert.ok(Number.isNaN(PL.bound('stations', 51)) && PL.bound('stations', 50) === 50 && PL.bound('stations', 2.6) === 3);
  const s = PL.sanitize({ version: 1, growth: 'yes', growthClusters: [{ name: 'X', live: 5, stations: 2.6, footfall: -1 }, null, { live: 40 }],
    sites: [{ name: 'A', growth: 'yes' }, { name: 'B', growth: true }] });
  assert.deepEqual(s.growthClusters, [{ name: 'X', live: 12, stations: 3, footfall: 0 }, { name: 'Cluster', live: 40, stations: 0, footfall: 0 }]);
  assert.deepEqual([s.growth, s.sites.map((x) => x.growth)], [false, [false, true]]);
  assert.equal(PL.sanitize({ version: 1, growth: true }).growth, true);
});
