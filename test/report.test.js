// Markdown export of the results for the slides (BC-69). Node only, like page.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');

const PL = require('../model.js');
const RP = require('../report.js');

const DATE = '2026-12-10';   // fixed, the tests read no clock
const report = (p, name = 'Base case (deck defaults)') => RP.markdown(p, { name, date: DATE });
const md = report(PL.clone(PL.DEFAULTS));

// The text under a heading, up to the next heading of the same or a higher level
function section(text, heading) {
  const lines = text.split('\n'), i = lines.indexOf(heading);
  assert.ok(i >= 0, `heading ${heading}`);
  const level = heading.match(/^#+/)[0].length;
  const end = lines.findIndex((l, j) => j > i && /^#+ /.test(l) && l.match(/^#+/)[0].length <= level);
  return lines.slice(i + 1, end < 0 ? undefined : end).join('\n');
}
const cells = (line) => line.slice(2, -2).split(' | ');
function row(text, label) {
  const line = text.split('\n').find((l) => l.startsWith(`| ${label} |`));
  assert.ok(line, `row ${label}`);
  return cells(line).slice(1);
}
const k = (x) => RP.thousands(x);

test('money and numbers in English, whatever the language of the page (BC-69)', () => {
  assert.equal(RP.eur(6659198.56), '€6.66m');
  assert.equal(RP.eur(-3330000), '−€3.33m');
  assert.equal(RP.eur(162345), '€162k');
  assert.equal(RP.eur(999600), '€1.00m');
  assert.equal(RP.eur(500), '€500');
  assert.equal(RP.eur(0), '€0');
  assert.equal(RP.thousands(-157400), '−157');
  assert.equal(RP.thousands(1531400), '1,531');
  assert.equal(RP.thousands(-300), '0');
  assert.ok(!/Mio|T€|\d,\d{1,2}\b ?%/.test(md), 'no German number format');
});

test('every table of the export is well formed (BC-69)', () => {
  const lines = md.split('\n');
  let tables = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('|') || (i && lines[i - 1].startsWith('|'))) continue;
    tables++;
    const n = cells(lines[i]).length;
    assert.match(lines[i + 1], /^\|( --- \|)+$/, `separator under ${lines[i]}`);
    for (let j = i + 1; j < lines.length && lines[j].startsWith('|'); j++) {
      assert.ok(lines[j].endsWith(' |') || /^\|( --- \|)+$/.test(lines[j]), `line ${j + 1} ends with |`);
      assert.equal(lines[j].split('|').length, lines[i].split('|').length, `line ${j + 1}: ${lines[j]}`);
    }
    assert.ok(n > 1);
  }
  assert.ok(tables >= 20, `${tables} tables`);
});

test('the head names the data set, the date, the plan shown and what differs from the defaults (BC-69)', () => {
  assert.ok(md.startsWith('# PowerLoop business case: results\n'));
  assert.ok(md.includes('Base case (deck defaults)') && md.includes(DATE));
  assert.match(section(md, '## Settings'), /Changed from the defaults: none\./);
  const p = PL.clone(PL.DEFAULTS); p.rate = 0.12; p.growth = true; p.sites[0].city = '  ';
  const other = report(p, 'Team | variant');
  assert.ok(other.includes('| Frankfurt Hbf | – | 493,000 |'), 'a city of blanks shows as –');
  assert.match(other, /Plan shown on the page: growth/);
  assert.match(section(other, '## Settings'), /Changed from the defaults: .*rate.*growth|growth.*rate/);
  assert.ok(other.includes('Team / variant'), 'a | in the name would break a table');
});

test('key figures and Monte Carlo of both plans equal the model (BC-69)', () => {
  for (const growth of [false, true]) {
    const p = PL.clone(PL.DEFAULTS); p.growth = growth;
    const sec = section(md, growth ? '## Growth plan' : '## Steady plan');
    const sc = ['worst', 'base', 'best'].map((s) => PL.simulate(PL.scenario(p, s)));
    const mc = PL.monteCarlo(p, 1000, 42);
    const key = section(sec, '### Key figures');
    assert.deepEqual(row(key, 'NPV'), [...sc.map((r) => RP.eur(r.npv)), `${RP.eur(mc.npvP[1])} (${RP.eur(mc.npvP[0])} to ${RP.eur(mc.npvP[2])})`]);
    assert.deepEqual(row(key, 'Funding need').slice(0, 3), sc.map((r) => RP.eur(r.fundingNeed)));
    assert.equal(row(key, 'Automats at the end of 2031')[1], String(sc[1].live[59]));
    const m = section(sec, '### Monte Carlo');
    assert.ok(m.includes(`NPV > 0 in ${Math.round(mc.pPositive * 100)} % of 1,000 runs`), m.split('\n')[1]);
    assert.ok(m.includes(`Funding need P10 ${RP.eur(mc.needP[0])}, P50 ${RP.eur(mc.needP[1])}, P90 ${RP.eur(mc.needP[2])}`));
    // The NPV distribution counts every run once
    const hist = section(sec, '### NPV distribution of the Monte Carlo');
    const runs = hist.split('\n').filter((l) => /^\| −?€/.test(l)).reduce((a, l) => a + Number(cells(l)[2]), 0);
    assert.equal(runs, 1000);
  }
});

test('business case tables and months equal the model (BC-69)', () => {
  const p = PL.clone(PL.DEFAULTS), R = PL.simulate(p);
  const sec = section(md, '## Steady plan');
  const table = section(sec, '### Business case table, base case (€ thousand)');
  assert.deepEqual(row(table, 'Total cash-in'), [...R.cashIn.map(k), k(R.cashIn.reduce((a, b) => a + b, 0))]);
  assert.deepEqual(row(table, 'Cash flow'), [...R.cf.map(k), k(R.cf.reduce((a, b) => a + b, 0))]);
  assert.deepEqual(row(table, 'Cumulated cash flow').slice(0, 5), R.cumY.map(k));
  ['worst', 'best'].forEach((s) => section(sec, `### Business case table, ${s} case (€ thousand)`));
  const months = section(sec, '### Months (€ thousand)').split('\n').filter((l) => /^\| \d+ \|/.test(l));
  assert.equal(months.length, 60);
  const mc = PL.monteCarlo(p, 1000, 42), m10 = cells(months[9]);
  assert.deepEqual(m10.slice(0, 3), ['10', k(R.monthlyCf[9]), k(PL.simulate(PL.scenario(p, 'worst')).cum[9])]);
  assert.equal(m10[3], k(R.cum[9]));
  assert.deepEqual(m10.slice(5, 8), [mc.fan.p10[9], mc.fan.p50[9], mc.fan.p90[9]].map(k));
  // Growth: more automats at the end than steady
  const g = section(md, '## Growth plan'), gp = PL.clone(p); gp.growth = true;
  const last = section(g, '### Months (€ thousand)').split('\n').find((l) => l.startsWith('| 60 |'));
  assert.equal(cells(last)[8], String(PL.simulate(gp).live[59]));
});

test('every section of the export follows the model, in both plans (BC-69)', () => {
  const F = RP.FMT;
  const both = [false, true].map((growth) => {
    const p = PL.clone(PL.DEFAULTS); p.growth = growth;
    return { p, R: PL.simulate(p), mc: PL.monteCarlo(p, 1000, 42) };
  });
  // Steady against growth: every row, steady first
  const sg = section(md, '## Steady against growth (base case)');
  RP.PLAN_ROWS.forEach(([l, v, kind]) => assert.deepEqual(row(sg, l), both.map((x) => F[kind](v(x.R, x.mc))), l));
  // and against the model itself, not only through the shared rows
  assert.deepEqual(row(sg, 'Funding need P90 (Monte Carlo)'), both.map((x) => RP.eur(x.mc.needP[2])));
  assert.deepEqual(row(sg, 'NPV'), both.map((x) => RP.eur(x.R.npv)));
  // Unit economics and break-even per site, base case
  const ue = section(md, '## Unit economics per rental (base case)');
  PL.waterfall(PL.DEFAULTS).forEach((s) => assert.deepEqual(row(ue, s.label), [F.cent(s.v)], s.label));
  const be = PL.siteBreakEven(PL.DEFAULTS), bet = section(md, '## Break-even per site (base case)');
  assert.deepEqual(row(bet, 'Frankfurt Hbf').slice(0, 2), [be.rows[0].forecast, be.rows[0].breakEven].map(F.num));
  assert.deepEqual(row(bet, 'Network incl. founders and overhead').slice(0, 2), [be.network.served, be.network.breakEven].map(F.num));
  // Event automats per venue (BC-72), in the plan of the data set: none in steady, one row per venue in growth
  assert.ok(!bet.includes('| Event automats'), 'steady has no event venue');
  const gp = PL.clone(PL.DEFAULTS); gp.growth = true;
  const gbe = PL.siteBreakEven(gp), gbet = section(report(gp), '## Break-even per site (base case)');
  assert.equal(gbe.events.length, 2);
  for (const e of gbe.events) {
    assert.deepEqual(row(gbet, `Event automats, ${e.name} (${e.automats}), event days a year each`), [F.num(e.plannedDays), F.num(e.breakEvenDays), '', '',
      `${Math.round(e.paybackMonths)} months`, ''], e.name);
  }
  assert.deepEqual(row(gbet, 'Cluster 3').slice(0, 2), [gbe.rows.find((r) => r.name === 'Cluster 3').forecast, gbe.rows.find((r) => r.name === 'Cluster 3').breakEven].map(F.num));
  // Settings: the lists with their growth flags
  assert.deepEqual(PL.DEFAULTS.venues.map((v) => row(section(md, '### Event venues'), v.name)), PL.DEFAULTS.venues.map((v) => [String(v.automats), String(v.live), 'yes', 'yes']));
  assert.deepEqual(['Mannheim Hbf', 'Frankfurt Hbf'].map((n) => row(section(md, '### Sites'), n).slice(-2)), [['yes', 'yes'], ['yes', 'no']]);   // On, Growth only
  assert.deepEqual(PL.DEFAULTS.growthClusters.map((c) => row(section(md, '### Growth clusters'), c.name)), PL.DEFAULTS.growthClusters.map((c) => [String(c.live), F.num(c.stations), F.num(c.footfall)]));
  for (const { p, R } of both) {
    const sec = section(md, p.growth ? '## Growth plan' : '## Steady plan');
    const key = section(sec, '### Key figures');
    assert.equal(row(key, 'IRR without terminal value')[1], F.irr(PL.irr(R.cf, false) ?? -Infinity));
    // One gate target for all scenarios, from the plan of the base case, as on the page
    const target = 0.7 * R.gate.plan, met = ['worst', 'base', 'best'].filter((s) => PL.simulate(PL.scenario(p, s)).gate.perDay >= target);
    assert.deepEqual(met, ['base', 'best']);
    assert.ok(key.includes(`KPI gate in month 11: target ≥ ${F.num(target)} B2C rentals a day (70 % of the base plan); met in base and best; missed in worst.`), key.split('\n').pop());
    for (const s of ['worst', 'base', 'best']) {
      const t = section(sec, `### Business case table, ${s} case (€ thousand)`);
      assert.deepEqual(row(t, 'Cash flow').slice(0, 5), PL.simulate(PL.scenario(p, s)).cf.map(k), `${s}, growth ${p.growth}`);
    }
    // Cash-in and rental revenue by month, for the bridge to the market model (months 8 to 19)
    const months = section(sec, '### Months (€ thousand)').split('\n').filter((l) => /^\| \d+ \|/.test(l)).map(cells);
    assert.deepEqual(months.map((c) => c.slice(10)), R.cum.map((_, i) => [k(PL.LINES.in.reduce((a, [key]) => a + R.lines[key][i], 0)), k(R.lines.rentals[i])]));
    const rates = section(sec, '### NPV by discount rate (base case)');
    assert.deepEqual(row(rates, '50 %'), [PL.npvAt(R.cf, 0.5, p.tv), PL.npvAt(R.cf, 0.5, false)].map(RP.eur));
    const t0 = PL.tornado(p)[0], torSec = section(sec, '### Tornado (base case)'), tor = row(torSec, t0.label);
    assert.ok(torSec.includes('| Driver | Worst value | Base value | Best value | NPV at worst | NPV at best |'));
    assert.deepEqual(tor.slice(0, 5), [...[p.ranges[t0.key][0], p[t0.key], p.ranges[t0.key][1]].map((x) => RP.driverValue(t0, x)), RP.eur(t0.worst), RP.eur(t0.best)]);
  }
});

test('without a plan the KPI gate says so; the tornado shows the base value of the data set (BC-69)', () => {
  const p = PL.clone(PL.DEFAULTS); p.convY1 = 0; p.need = 0.025;
  const sec = section(report(p), '## Steady plan');
  assert.ok(section(sec, '### Key figures').endsWith('KPI gate in month 11: no plan (no launch site on, or zero conversion).\n'));
  const t = PL.tornado(p).find((x) => x.key === 'need');
  assert.equal(row(section(sec, '### Tornado (base case)'), t.label)[1], '2.5 %');
});

test('the tables of the page come from the same rows as the export (BC-69)', () => {
  const R = PL.simulate(PL.clone(PL.DEFAULTS));
  assert.deepEqual(RP.SCENARIO_ROWS.map((r) => r[0]).slice(0, 3), ['NPV', 'NPV, five years only', 'IRR']);
  assert.equal(RP.PLAN_ROWS.find((r) => r[0] === 'NPV')[1](R), R.npv);
  assert.ok(RP.yearRows(R).some((r) => r.label === '⇒ Cash flow' && r.vals === R.cf));
});
