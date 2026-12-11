// The section "Ergebnisse mit den Startwerten" of STATUS.md, computed from the model so no number is typed by hand.
// test/status.test.js fails when STATUS.md no longer matches: after a change of a default, run
//   node tools/status-results.js --write
// which replaces the section in STATUS.md, stamped with the system clock. Without --write it prints the section.
// The fixed text (the line on the state before the expansion clusters) is not checked against anything: change it here by hand.
const fs = require('node:fs');
const path = require('node:path');
const PL = require('../model.js');

const ROOT = path.join(__dirname, '..');
const de = (x, d = 0) => x.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/^-/, '−');
const mio = (x) => de(x / 1e6, 2) + ' Mio. €';
const tsd = (x) => de(x / 1e3) + ' T€';
const money = (x) => (Math.abs(x) >= 1e6 ? mio(x) : tsd(x));
const pct = (x) => de(x * 100) + ' %';
const sign = (x) => (x >= 0 ? '+' : '−') + de(Math.abs(x) / 1e6, 2);
// German driver names from the page's own text map (de.js: one "English": "German" pair per line)
const DE = Object.fromEntries([...fs.readFileSync(path.join(ROOT, 'de.js'), 'utf8').matchAll(/^ "(.+?)": "(.+?)",?\r?$/gm)].map((m) => [m[1], m[2]]));
const german = (t) => {
  if (!DE[t]) throw new Error(`no German text for "${t}" in de.js`);
  return DE[t];
};
// The section names sites of the defaults; stop with a clear message instead of a TypeError when one is renamed
const must = (x, what) => {
  if (!x || (Array.isArray(x) && !x.length)) throw new Error(`STATUS section: ${what} not in the defaults (adapt tools/status-results.js)`);
  return x;
};
const HEADING = '## Ergebnisse mit den Startwerten\n';
const STAMP = /^\d\d\.\d\d\.\d{4}, \d\d:\d\d$/;
// Start and end of the section in STATUS.md (text with \n line ends): the heading at the start of a line,
// up to the line break before the next heading of level 1 or 2 (# or ##), or the end of the file
function locate(status) {
  const head = new RegExp('^' + HEADING, 'm').exec(status);
  if (!head) return null;
  const rest = status.slice(head.index + 1).search(/\n##? /);
  return [head.index, rest < 0 ? status.length : head.index + 1 + rest];
}

const irr = (r) => {
  if (r.irr == null) return '– (kein Vorzeichenwechsel)';
  // Above 1,000 % the first year is almost balanced; the rate says little
  return pct(r.irr) + (r.irr > 10 ? ` (Jahr 1 nur ${tsd(r.cf[0])}, nicht aussagekräftig)` : '');
};
const payback = (r) => (r.payback == null ? 'nicht in 5 Jahren' : Math.round(r.payback * 10) === 10 ? '1 Jahr' : de(r.payback, 1) + ' Jahre');
const need = (r) => money(r.fundingNeed) + ` (Monat ${r.troughMonth}${r.troughMonth === PL.MONTHS ? ', fällt weiter' : ''})`;
const breakEven = (r) => (r.breakEvenMonth == null ? 'nicht in 5 Jahren' : 'Monat ' + r.breakEvenMonth);
const three = (p) => ['worst', 'base', 'best'].map((s) => PL.simulate(s === 'base' ? p : PL.scenario(p, s)));

// One table of key figures for a plan: worst, base, best
function table(sc) {
  const B = sc[1];
  return `| Kennzahl | Worst | Base | Best |
| --- | --- | --- | --- |
| NBW gesamt | ${sc.map((r) => mio(r.npv)).join(' | ')} |
| davon 5 Jahre | ${sc.map((r) => mio(r.npv5)).join(' | ')} |
| IKV | ${sc.map(irr).join(' | ')} |
| Abgezinste Amortisation | ${sc.map(payback).join(' | ')} |
| Finanzierungsbedarf (max. negativer kum. CF) | ${sc.map(need).join(' | ')} |
| Cash-Break-even | ${sc.map(breakEven).join(' | ')} |
| KPI-Gate Monat 11 (Ausleihen/Tag) | ${de(sc[0].gate.perDay)} | ${de(B.gate.perDay)} (Ziel ≈ ${de(0.7 * B.gate.plan)}) | ${de(sc[2].gate.perDay)} |
| Automaten Ende 2031 | ${sc.map((r) => de(r.live[59])).join(' | ')} |`;
}
const monteCarlo = (m, p) => `P(NBW > 0) = ${pct(m.pPositive)}; NBW P10 ${de(m.npvP[0] / 1e6, 2)} / P50 ${de(m.npvP[1] / 1e6, 2)} / P90 ${de(m.npvP[2] / 1e6, 2)} Mio. €; Finanzierungsbedarf P50 ${tsd(m.needP[1])}, P90 ${tsd(m.needP[2])}, mit ${pct(p.fundBuffer)} Sicherheitszuschlag ${tsd(m.needP[2] * (1 + p.fundBuffer))}`;

function section(stamp) {
  const p = PL.clone(PL.DEFAULTS), g = PL.clone(p);
  g.growth = true;
  const ss = three(p), gs = three(g), S = ss[1], G = gs[1];
  const ms = PL.monteCarlo(p, 1000, 42), mg = PL.monteCarlo(g, 1000, 42);
  const rates = (r, q) => [0.15, 0.25, 0.5].map((x) => mio(PL.npvAt(r.cf, x, q.tv))).join(' / ');
  const tornado = (q, B) => PL.tornado(q).slice(0, 3).map((t) => `${german(t.label)} (${sign(t.worst - B.npv)} / ${sign(t.best - B.npv)} Mio. €)`).join(', ');
  const start = must(p.sites.filter((x) => x.on && !x.growth), 'a go-live site');
  const be = PL.siteBreakEven(g), hbf = must(be.rows.find((r) => r.name === 'Frankfurt Hbf'), 'Frankfurt Hbf');
  const thin = be.rows.filter((r) => r.forecast >= r.breakEven && r.forecast < 1.3 * r.breakEven)
    .map((r) => `${r.name} (${de(r.forecast)} zu ${de(r.breakEven)}, Amortisation ${de(r.paybackMonths)} Monate)`).join(', ');
  const below = be.rows.filter((r) => r.forecast < r.breakEven).map((r) => r.name).join(', ');
  const ev = must(be.events, 'an event venue of the growth plan');
  const months = (x) => (isFinite(x) ? de(x) + ' Monate' : 'nie');
  // Growth starts in the order of the table: one line per go-live month after the launch, with what starts then
  const clusters = p.growthClusters.filter((x) => x.stations > 0);
  const starts = [...new Set([...p.sites.filter((x) => x.on && x.growth), ...p.venues.filter((x) => x.on && x.growth), ...clusters].map((x) => x.live))].sort((x, y) => x - y);
  const what = (m) => [...p.sites.filter((x) => x.on && x.growth && x.live === m).map((x) => x.name),
    ...p.venues.filter((x) => x.on && x.growth && x.live === m).map((x) => `${x.automats} Event-Automaten ${x.name}`),
    ...clusters.filter((x) => x.live === m).map((x) => `${x.name} mit ${x.stations} Stationen à ${de(x.footfall)}`)].join(', ');
  const sets = PL.sanitizeStore(JSON.parse(fs.readFileSync(path.join(ROOT, 'datasets', 'kapazitaet-varianten.json'), 'utf8'))).sets;
  const variants = sets.map((x) => ({ name: x.name[0], r: PL.simulate(x.p), m: PL.monteCarlo(x.p, 1000, 42) }));
  // Before the clusters (22:46): airport, Messe, Mannheim and SAP Arena in the steady plan; here the growth plan without clusters 3 and 4
  const noClusters = PL.clone(g); noClusters.growthClusters = [];

  return `${HEADING}
Diskontsatz ${pct(p.rate)}, ${p.tv ? 'mit' : 'ohne'} Endwert (Terminal Value). Stand ${stamp}, Rollout in Clustern (BC-67, BC-70 bis BC-72). Steady ist der Go-live in ${[...new Set(start.map((x) => x.city))].join(' und ')} in Monat ${start[0].live} (${start.length} Standorte, ${de(S.live[start[0].live - 1])} Automaten). Growth hat dazu: ${starts.map((m) => `Monat ${m} ${what(m)}`).join('; ')}. Event-Pakete je Ort ${p.events.join(', ')} im Jahr, gezählt in 12-Monats-Abschnitten ab seinem Start. Erzeugt mit \`node tools/status-results.js --write\`; \`test/status.test.js\` meldet, wenn der Abschnitt nicht mehr zum Modell passt.

Steady-Plan:

${table(ss)}

Growth-Plan:

${table(gs)}

- Vor den Expansionsclustern (Stand 10.12.2026, 22:46; Flughafen und Messe ab Monat 12, Mannheim mit SAP Arena ab Monat 25 im Steady-Plan, Growth mit 4 Stationen im Jahr): Steady NBW Base 5,07 Mio. €, Growth 8,79 Mio. €. Gegenprobe heute: Growth ohne Cluster 3 und 4 ${mio(PL.simulate(noClusters).npv)}.
- Monte-Carlo (1.000 Läufe, Seed 42, ρ = ${de(p.mcCorr, 1)}): Steady ${monteCarlo(ms, p)}. Growth ${monteCarlo(mg, g)}.
- NBW Base bei 15 % / 25 % / 50 %: Steady ${rates(S, p)}; Growth ${rates(G, g)}. Bei ${pct(p.rate)} stammen im Steady-Plan ${pct(S.tvPv / S.npv)}, im Growth-Plan ${pct(G.tvPv / G.npv)} des NBW aus dem Endwert.
- Größte Hebel im Tornado (Worst / Best gegen Base): Steady ${tornado(p, S)}; Growth ${tornado(g, G)}.
- Growth 2031: Werbung ${tsd(G.yearly.ads[4])} (${pct(G.yearly.ads[4] / G.cashIn[4])} des Cash-in), Event-Pakete ${tsd(G.yearly.events[4])}. B2C-Ausleihen im Monat 60: Growth ${de(G.perDay[59])}, Steady ${de(S.perDay[59])} am Tag.
- Break-even je Standort im Growth-Plan: Deckungsbeitrag je B2C-Ausleihe ${de(be.contribution, 2)} €. Frankfurt Hbf: Nachfrage ${de(hbf.demand)}/Tag, bedient ${de(hbf.forecast)}/Tag (Kapazitätsgrenze). Netz-Break-even: ${de(be.network.breakEven)} Ausleihen/Tag, bedient ${de(be.network.served)}/Tag. Unter dem Break-even: ${below || 'keiner'}. Knapp darüber (weniger als 30 %): ${thin || 'keiner'}.
- Event-Automaten (BC-72): Break-even bei ${de(ev[0].breakEvenDays, 1)} Event-Tagen im Jahr je Automat. Geplant in den Monaten 25 bis 36: ${ev.map((e) => `${e.name} ${de(e.plannedDays)} Tage, Amortisation ${months(e.paybackMonths)}`).join('; ')}.
- Monatlicher Cash-flow im Growth-Plan in den Kaufmonaten: ${starts.map((m) => `Monat ${m - 1} ${tsd(G.monthlyCf[m - 2])}`).join(', ')}.
- Vergleichsdatensätze (Entscheidung 1, Steady-Plan) mit Werbepreis ${de(p.adPricePerDay)} €: ${variants.map(({ name, r, m }) => `${name} ${mio(r.npv)} NBW, Bedarf ${money(r.fundingNeed)}, ${r.breakEvenMonth ? 'Break-even Monat ' + r.breakEvenMonth : 'kein Break-even'}, Monte-Carlo ${pct(m.pPositive)}`).join('; ')}.
`;
}

// "10.12.2026, 22:13" from the system clock
function now() {
  const d = new Date(), two = (n) => String(n).padStart(2, '0');
  return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()}, ${two(d.getHours())}:${two(d.getMinutes())}`;
}

// Replaces the section in STATUS.md, keeping the file's line ends
function write(stamp) {
  const file = path.join(ROOT, 'STATUS.md');
  const raw = fs.readFileSync(file, 'utf8'), nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const status = raw.replace(/\r\n/g, '\n'), at = locate(status);
  if (!at) throw new Error('STATUS.md has no section ' + HEADING.trim());
  // section() ends with a line break; the rest starts with the one before the next heading, so a blank line stays
  const text = status.slice(0, at[0]) + section(stamp) + status.slice(at[1]);
  fs.writeFileSync(file, text.replace(/\n/g, nl));
}

module.exports = { section, locate, STAMP };
// node tools/status-results.js [--write] ["10.12.2026, 22:13"]; without a stamp the system clock
if (require.main === module) {
  const args = process.argv.slice(2), stamp = args.find((a) => a !== '--write') || now();
  if (!STAMP.test(stamp)) throw new Error(`"${stamp}" is no stamp like "10.12.2026, 22:13"`);
  if (args.includes('--write')) write(stamp);
  else process.stdout.write(section(stamp));
}
