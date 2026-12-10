/* Results for the slides (BC-69): the rows of the result tables, shared by the page and the export, and the export
   itself as Markdown. The page formats a row's kind in its own language; the export always in English, like the deck. */
(function (root) {
  'use strict';
  const PL = root.PL || require('./model.js');

  /* Rows: label, value of one simulation, kind of value. A missing value counts as the lowest (no IRR, no margin)
     or highest (no payback, no need, no break-even) so a Monte Carlo column can rank it (BC-60). */
  const ROW = {
    npv: ['NPV', (r) => r.npv, 'eur'],
    npv5: ['NPV, five years only', (r) => r.npv5, 'eur'],
    tv: ['Terminal value, discounted', (r) => r.tvPv, 'eur'],
    irr: ['IRR', (r) => r.irr ?? -Infinity, 'irr'],
    irr5: ['IRR without terminal value', (r) => PL.irr(r.cf, false) ?? -Infinity, 'irr'],
    payback: ['Discounted payback', (r) => r.payback ?? Infinity, 'years'],
    need: ['Funding need', (r) => r.fundingNeed, 'eur'],
    trough: ['Lowest cash month', (r) => r.troughMonth, 'n'],
    breakEven: ['Cash break-even', (r) => r.breakEvenMonth ?? Infinity, 'month'],
    burnAvg: ['Average burn until the lowest point', (r) => PL.burn(r).avg, 'perMonth'],
    burnPeak: ['Peak burn a month', (r) => PL.burn(r).peak, 'eurDash'],
    cashIn: ['Cash-in 2031', (r) => r.cashIn[4], 'eur'],
    cf: ['Cash flow 2031', (r) => r.cf[4], 'eur'],
    margin: ['Operating margin 2031', (r) => (r.cashIn[4] > 0 ? (r.cashIn[4] - r.cost[4]) / r.cashIn[4] : -Infinity), 'share'],
    cover: ['Cash flow 2031 ÷ funding need', (r) => (r.fundingNeed > 0 ? r.cf[4] / r.fundingNeed : Infinity), 'times'],
    contribution: ['Contribution per rental', (r) => r.u.contribution, 'cent'],
    rentals36: ['B2C rentals a day, month 36', (r) => r.perDay[35], 'num'],
    rentals60: ['B2C rentals a day, month 60', (r) => r.perDay[59], 'num'],
    automats: ['Automats at the end of 2031', (r) => r.live[59], 'num'],
    gate: ['KPI gate: B2C rentals a day in month 11', (r) => r.gate.perDay, 'num']
  };
  const pick = (keys) => keys.map((k) => ROW[k]);
  // Table "Scenarios side by side" of the page
  const SCENARIO_ROWS = pick(['npv', 'npv5', 'irr', 'payback', 'need', 'trough', 'cashIn', 'cf', 'margin', 'cover', 'contribution', 'burnAvg', 'rentals36']);
  // Table "Steady against growth" (BC-68); m is the Monte Carlo of the plan
  const PLAN_ROWS = [ROW.npv, ROW.irr, ROW.need, ['Funding need P90 (Monte Carlo)', (r, m) => m.needP[2], 'eur'],
    ROW.burnPeak, ROW.breakEven, ROW.automats, ROW.rentals60];
  // Key figures of the export: the scenario table and what else the slides quote
  const KEY_ROWS = pick(['npv', 'npv5', 'tv', 'irr', 'irr5', 'payback', 'need', 'trough', 'breakEven', 'burnAvg', 'burnPeak',
    'cashIn', 'cf', 'margin', 'cover', 'contribution', 'rentals36', 'rentals60', 'automats', 'gate']);

  /* Rows of the business case table. Group header rows (cls 'h') fold their item rows on the page; sum is the group's
     total by year. cls: i item, t total, k cash flow, c cumulated, b burn, m memo (not in € thousand). */
  function yearRows(R) {
    const rows = [], Yr = R.yearly, add = (label, vals, cls, grp) => rows.push({ label, vals, cls, grp });
    const head = (label, grp, lines) => rows.push({ label, vals: null, cls: 'h', grp, head: true,
      sum: lines ? [0, 1, 2, 3, 4].map((y) => lines.reduce((a, [k]) => a + Yr[k][y], 0)) : null });
    head('Cash-in', 'in', null); PL.LINES.in.forEach(([k, l]) => add(l, Yr[k], 'i', 'in')); add('= Total cash-in', R.cashIn, 't');
    head('Non-recurrent cost (invest)', 'invest', PL.LINES.invest); PL.LINES.invest.forEach(([k, l]) => add(l, Yr[k], 'i', 'invest'));
    head('Recurrent cost', 'cost', PL.LINES.cost); PL.LINES.cost.forEach(([k, l]) => add(l, Yr[k], 'i', 'cost'));
    add('= Total cash-out', R.invest.map((v, y) => v + R.cost[y]), 't');
    add('⇒ Cash flow', R.cf, 'k'); add('⇒ Cumulated cash flow', R.cumY, 'c'); add('Burn rate per month (net)', PL.burnByYear(R), 'b');
    head('Discounting and memo', 'val', null);
    add('Discounted cash flow', R.dcf, '', 'val'); add('Cumulated discounted cash flow', R.cumD, 'c', 'val');
    add('Memo: B2C rentals a day, average', [0, 1, 2, 3, 4].map((y) => R.perDay.slice(12 * y, 12 * y + 12).reduce((a, b) => a + b, 0) / 12), 'm', 'val');
    add('Memo: automats live, year end', [0, 1, 2, 3, 4].map((y) => R.live[12 * y + 11]), 'm', 'val');
    return rows;
  }

  // English formats of the deck
  const sign = (x, s) => (x < 0 && /[1-9]/.test(s) ? '−' : '') + s;
  const num = (x, d = 0) => sign(x, Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: d }));
  const pct = (x, d = 0) => num(+(x * 100).toFixed(d), d) + ' %';
  function eur(x) {
    const a = Math.abs(x);
    return sign(x, a >= 999500 ? '€' + (a / 1e6).toFixed(2) + 'm' : a >= 999.5 ? '€' + Math.round(a / 1e3) + 'k' : '€' + Math.round(a));
  }
  const thousands = (x) => num(Math.round(x / 1000));
  const months = (x) => `${num(x)} month${Math.round(x) === 1 ? '' : 's'}`;
  const FMT = {
    eur, num: (x) => num(x), n: (x) => (x ? String(x) : '–'),
    irr: (x) => (x === -Infinity ? 'n/a' : pct(x)),
    years: (x) => (x === Infinity ? 'after year 5' : x === 0 ? 'within year 1' : `${num(x, 1)} year${+x.toFixed(1) === 1 ? '' : 's'}`),
    month: (x) => (x === Infinity ? '–' : 'month ' + x),
    share: (x) => (x === -Infinity ? '–' : pct(x)),
    times: (x) => (x === Infinity ? '–' : num(x, 1) + '×'),
    cent: (x) => sign(x, '€' + Math.abs(x).toFixed(2)),
    perMonth: (x) => eur(x) + ' a month',
    eurDash: (x) => (x ? eur(x) : '–')
  };
  const DRIVER_FMT = { pct: (x) => pct(x, 1), eur: (x) => '€' + num(x, 2), x: (x) => num(x, 2) + '×', num2: (x) => num(x, 2) };
  const driverValue = (d, x) => (DRIVER_FMT[d.fmt] || ((v) => num(v, 1)))(x);

  const SCENARIOS = ['worst', 'base', 'best'];
  const RATES = [0.04, 0.08, 0.12, 0.2, 0.3, 0.5, 0.7];
  const MC_RUNS = 1000, MC_SEED = 42;   // as on the page
  const clean = (s) => String(s).replace(/\|/g, '/').replace(/\s+/g, ' ').trim();

  /* One plan: its three scenarios, a Monte Carlo around base with every key figure, and the tornado. */
  function planResults(p, growth) {
    const q = PL.clone(p); q.growth = growth;
    const sc = Object.fromEntries(SCENARIOS.map((s) => [s, PL.simulate(PL.scenario(q, s))]));
    const mc = PL.monteCarlo(q, MC_RUNS, MC_SEED, Object.fromEntries(KEY_ROWS.map(([l, v]) => [l, v])));
    return { q, growth, sc, mc, tornado: PL.tornado(q) };
  }

  /* The export: p is the data set's settings; name and date (YYYY-MM-DD) are given, so the text depends on nothing else. */
  function markdown(p, { name, date }) {
    const out = [];
    const text = (...lines) => out.push(...lines, '');
    const table = (head, rows) => text(`| ${head.join(' | ')} |`, '|' + ' --- |'.repeat(head.length), ...rows.map((r) => `| ${r.join(' | ')} |`));
    const plans = [planResults(p, false), planResults(p, true)];
    const base = plans[0].sc.base;

    text('# PowerLoop business case: results', `Data set: ${clean(name)} · exported ${date} · PowerLoop business case simulator. Money in €, cash-in net of VAT where B2C prices include it; € thousand where a table says so.`);
    const changed = PL.changes(p).map((k) => (typeof PL.DEFAULTS[k] === 'number' || typeof PL.DEFAULTS[k] === 'boolean' ? `${k} ${p[k]} (default ${PL.DEFAULTS[k]})` : k));
    text('## Settings',
      `- Plan shown on the page: ${p.growth ? 'growth' : 'steady'}. The export holds both plans.`,
      `- Discount rate ${pct(p.rate, 1)}, ${p.tv ? 'with' : 'without'} terminal value; B2C prices ${p.vatIncl ? 'include 19 % VAT, cash-in is net of it' : 'treated as net'}; go-live in month ${base.goLive}.`,
      `- Monte Carlo: ${num(MC_RUNS)} runs (seed ${MC_SEED}) around the base case, correlation of drivers ${num(p.mcCorr, 2)}.`,
      `- Growth plan: the sites and event venues marked growth only, and the growth clusters below; each cluster station with ${p.growthAutomats} automat${p.growthAutomats === 1 ? '' : 's'} and rent ${eur(p.growthRent)} per automat a month.`,
      `- Changed from the defaults: ${changed.length ? changed.join(', ') : 'none'}.`);
    text('### Sites');
    const yes = (x) => (x ? 'yes' : 'no');
    table(['Site', 'City', 'Passengers a day', 'Automats', 'Go-live month', 'Rent per automat a month', 'On', 'Growth only'],
      p.sites.map((s) => [clean(s.name), clean(s.city || '') || '–', num(s.footfall), num(s.automats), s.live, '€' + num(s.rent), yes(s.on), yes(s.growth)]));
    text('### Event venues');
    table(['Venue', 'Event automats', 'Go-live month', 'On', 'Growth only'], p.venues.map((v) => [clean(v.name), num(v.automats), v.live, yes(v.on), yes(v.growth)]));
    text('### Growth clusters');
    table(['Cluster', 'Go-live month', 'Stations', 'Passengers a day per station'], p.growthClusters.map((c) => [clean(c.name), c.live, num(c.stations), num(c.footfall)]));

    text('## Unit economics per rental (base case)');
    table(['Step', '€ per rental'], PL.waterfall(p).map((s) => [s.label, FMT.cent(s.v)]));
    const be = PL.siteBreakEven(p);
    text('## Break-even per site (base case)', 'Steady state with year-3 footfall and steady conversion; break-even covers the site cost per automat. Event automats per venue: event days in year 3 against the days that cover running cost and depreciation.');
    table(['Site', 'Served a day', 'Break-even a day', 'Per automat a day', 'Utilisation', 'Payback per automat', 'Unserved a day'],
      be.rows.map((r) => [clean(r.name), num(r.forecast), isFinite(r.breakEven) ? num(r.breakEven) : 'never', num(r.perAutomat), pct(r.utilisation),
        isFinite(r.paybackMonths) ? months(r.paybackMonths) : 'never', num(r.demand - r.forecast)])
        .concat([['Network incl. founders and overhead', num(be.network.served), isFinite(be.network.breakEven) ? num(be.network.breakEven) : 'never', '', '', '', '']])
        // Event automats per venue (BC-72), as on the page
        .concat(be.events.map((e) => [`Event automats, ${clean(e.name)} (${e.automats}), event days a year each`, num(e.plannedDays),
          isFinite(e.breakEvenDays) ? num(e.breakEvenDays) : 'never', '', '',
          isFinite(e.paybackMonths) ? months(e.paybackMonths) : 'never', ''])));

    text('## Steady against growth (base case)', 'The Monte Carlo P90 of each plan comes from its own runs around base.');
    table(['', 'Steady', 'Growth'], PLAN_ROWS.map(([l, v, kind]) => [l, ...plans.map((x) => FMT[kind](v(x.sc.base, x.mc)))]));

    for (const x of plans) planSection(x, text, table);
    return out.join('\n');
  }

  function planSection({ q, growth, sc, mc, tornado }, text, table) {
    const R = sc.base;
    text(growth ? '## Growth plan' : '## Steady plan', growth ? 'All sites and event venues switched on, the growth-only ones included, plus the growth clusters.' : 'The sites and event venues switched on without the growth-only ones: the go-live in Frankfurt.');
    text('### Key figures');
    table(['', 'Worst', 'Base', 'Best', 'Monte Carlo median (P10 to P90)'], KEY_ROWS.map(([l, v, kind]) => {
      const [lo, med, hi] = mc.q[l], f = FMT[kind];
      return [l, ...SCENARIOS.map((s) => f(v(sc[s]))), `${f(med)} (${f(lo)} to ${f(hi)})`];
    }));
    // One target for every scenario: 70 % of the base case's plan, as on the page
    const target = 0.7 * R.gate.plan;
    const and = (a) => (a.length > 2 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a.join(' and '));
    const met = SCENARIOS.filter((s) => sc[s].gate.perDay >= target), missed = SCENARIOS.filter((s) => !met.includes(s));
    const outcome = [met.length ? 'met in ' + and(met) : '', missed.length ? 'missed in ' + and(missed) : ''].filter(Boolean).join('; ');
    text(R.gate.plan > 0
      ? `KPI gate in month 11: target ≥ ${num(target)} B2C rentals a day (70 % of the base plan); ${outcome}.`
      : 'KPI gate in month 11: no plan (no launch site on, or zero conversion).');

    text('### Monte Carlo',
      `- NPV > 0 in ${pct(mc.pPositive)} of ${num(MC_RUNS)} runs. NPV P10 ${eur(mc.npvP[0])}, P50 ${eur(mc.npvP[1])}, P90 ${eur(mc.npvP[2])}.`,
      `- Funding need P10 ${eur(mc.needP[0])}, P50 ${eur(mc.needP[1])}, P90 ${eur(mc.needP[2])}; with the buffer of ${pct(q.fundBuffer)} on the P90: ${eur(mc.needP[2] * (1 + q.fundBuffer))}.`);
    text('### NPV distribution of the Monte Carlo');
    const bin = (v) => Math.floor(v / 1e6), lo = bin(Math.min(...mc.npv)), hi = bin(Math.max(...mc.npv));
    const m = (b) => sign(b, `€${Math.abs(b)}m`);
    table(['NPV from', 'to', 'Runs'], Array.from({ length: hi - lo + 1 }, (_, j) => [m(lo + j), m(lo + j + 1), mc.npv.filter((v) => bin(v) === lo + j).length]));

    for (const s of SCENARIOS) {
      text(`### Business case table, ${s} case (€ thousand)`);
      const rows = yearRows(sc[s]).map((r) => {
        if (r.head) return [`**${r.label}**`, '', '', '', '', '', ''];
        const cell = (v) => (r.cls === 'm' ? num(v) : r.cls === 'b' && !v ? '–' : thousands(v));
        const total = ['c', 'm', 'b'].includes(r.cls) ? '' : cell(r.vals.reduce((a, b) => a + b, 0));
        return [r.label.replace(/^(=|⇒)\s*/, ''), ...r.vals.map(cell), total];
      });
      table(['€ thousand', '2027', '2028', '2029', '2030', '2031', '5 years'], rows);
    }

    text('### Months (€ thousand)', `Month 1 is January 2027. Cumulated cash flow by scenario and the ${num(MC_RUNS)} Monte Carlo runs around base by percentile; automats, B2C rentals, cash-in and rental revenue (smartphone and laptop rentals, net) of the base case.`);
    const cashIn = (i) => PL.LINES.in.reduce((a, [k]) => a + R.lines[k][i], 0);
    table(['Month', 'Cash flow, base', 'Cumulated, worst', 'Cumulated, base', 'Cumulated, best', 'Monte Carlo P10', 'Monte Carlo P50', 'Monte Carlo P90', 'Automats live', 'B2C rentals a day', 'Cash-in', 'Rental revenue'],
      R.cum.map((_, i) => [i + 1, thousands(R.monthlyCf[i]), ...SCENARIOS.map((s) => thousands(sc[s].cum[i])),
        ...['p10', 'p50', 'p90'].map((k) => thousands(mc.fan[k][i])), num(R.live[i]), num(R.perDay[i]), thousands(cashIn(i)), thousands(R.lines.rentals[i])]));

    text('### NPV by discount rate (base case)');
    const rates = [...new Set(RATES.concat(q.rate))].sort((a, b) => a - b);
    table(['Discount rate', q.tv ? 'NPV incl. terminal value' : 'NPV', 'Five years only'],
      rates.map((i) => [pct(i, 1) + (i === q.rate ? ' (set)' : ''), eur(PL.npvAt(R.cf, i, q.tv)), eur(PL.npvAt(R.cf, i, false))]));

    text('### Tornado (base case)', `Each driver alone at its worst or best value, all others at base (NPV ${eur(R.npv)}); largest swing first.`);
    table(['Driver', 'Worst value', 'Base value', 'Best value', 'NPV at worst', 'NPV at best', 'Change at worst', 'Change at best'],
      tornado.map((t) => [t.label, driverValue(t, t.worstVal), driverValue(t, q[t.key]), driverValue(t, t.bestVal), eur(t.worst), eur(t.best),
        (t.worst >= t.base ? '+' : '') + eur(t.worst - t.base), (t.best >= t.base ? '+' : '') + eur(t.best - t.base)]));
  }

  root.PL_REPORT = { SCENARIO_ROWS, PLAN_ROWS, KEY_ROWS, FMT, yearRows, markdown, eur, thousands, driverValue };
  if (typeof module !== 'undefined') module.exports = root.PL_REPORT;
})(typeof window !== 'undefined' ? window : globalThis);
