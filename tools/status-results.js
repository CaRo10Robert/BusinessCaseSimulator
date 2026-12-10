// The section "Ergebnisse mit den Startwerten" of STATUS.md, computed from the model so no number is typed by hand.
// test/status.test.js fails when STATUS.md no longer matches: after a change of a default, run
//   node tools/status-results.js --write
// which replaces the section in STATUS.md, stamped with the system clock. Without --write it prints the section.
// The fixed texts (the earlier state, the rollout summary) are not checked against anything: change them here by hand.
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

function section(stamp) {
  const p = PL.clone(PL.DEFAULTS);
  const sc = three(p), B = sc[1];
  const mc = PL.monteCarlo(p, 1000, 42);
  const at = (rate) => PL.npvAt(B.cf, rate, p.tv);
  const mc50 = PL.monteCarlo(Object.assign(PL.clone(p), { rate: 0.5 }), 1000, 42);
  const tornado = PL.tornado(p).slice(0, 5).map((t) => `${german(t.label)} (${sign(t.worst - B.npv)} / ${sign(t.best - B.npv)} Mio. €)`).join(', ');
  const be = PL.siteBreakEven(p), hbf = must(be.rows.find((r) => r.name === 'Frankfurt Hbf'), 'Frankfurt Hbf');
  const thin = be.rows.filter((r) => r.forecast >= r.breakEven && r.forecast < 1.3 * r.breakEven)
    .map((r) => `${r.name} (${de(r.forecast)} zu ${de(r.breakEven)}, Amortisation ${de(r.paybackMonths)} Monate)`).join(', ');
  const below = be.rows.filter((r) => r.forecast < r.breakEven).map((r) => r.name).join(', ');
  const ev = must(be.events, 'an event venue');
  const messe = must(p.venues.find((v) => /Messe/.test(v.name)), 'Messe Frankfurt'), arena = must(p.venues.find((v) => /SAP Arena/.test(v.name)), 'SAP Arena');
  const months = (x) => (isFinite(x) ? de(x) + ' Monate' : 'nie');
  const sets = PL.sanitizeStore(JSON.parse(fs.readFileSync(path.join(ROOT, 'datasets', 'kapazitaet-varianten.json'), 'utf8'))).sets;
  const variants = sets.map((s) => ({ name: s.name[0], r: PL.simulate(s.p), m: PL.monteCarlo(s.p, 1000, 42) }));
  const g = PL.clone(p); g.growth = true;
  const gs = three(g), gm = PL.monteCarlo(g, 1000, 42);
  // Cross-checks against the assumptions before BC-70 (10 Dec 2026)
  const scaled = PL.clone(p), ma = must(scaled.sites.filter((s) => s.city === 'Mannheim'), 'a site in Mannheim'), people = ma.reduce((a, s) => a + s.footfall, 0);
  ma.forEach((s) => { s.footfall *= 420000 / people; });
  const arrivals = PL.clone(p);
  must(arrivals.sites.find((s) => /Terminal 1/.test(s.name)), 'Airport Terminal 1').footfall = 34900;
  must(arrivals.sites.find((s) => /Terminal 3/.test(s.name)), 'Airport Terminal 3').footfall = 9500;
  // Before the correction of the late evening: SAP Arena on the Messe automats from month 12, its packages added to the Messe's
  const arenaOnMesse = PL.clone(p); arenaOnMesse.venues = arenaOnMesse.venues.filter((v) => v.name !== arena.name);
  arenaOnMesse.events = p.events.map((x) => 2 * x);
  const g60 = PL.clone(g); g60.growthFootfall = 60000;
  const npv = (q) => mio(PL.simulate(q).npv);

  return `${HEADING}
Diskontsatz ${pct(p.rate)}, ${p.tv ? 'mit' : 'ohne'} Endwert (Terminal Value), Steady-Plan. Stand ${stamp}, nach dem Rollout BC-70 bis BC-72 (Start nur Frankfurt; Flughafen Terminal 1 und 3 und ${messe.automats} Event-Automaten der ${messe.name} ab Monat ${messe.live}; Mannheim mit ${ma.length} zentralen Knotenpunkten ab Monat ${ma[0].live} und ${arena.automats} Event-Automaten der ${arena.name} ab Monat ${arena.live}; Event-Pakete je Ort ${p.events.join(', ')} ab seinem Startjahr). Erzeugt mit \`node tools/status-results.js --write\`; \`test/status.test.js\` meldet, wenn der Abschnitt nicht mehr zum Modell passt.

| Kennzahl | Worst | Base | Best |
| --- | --- | --- | --- |
| NBW gesamt | ${sc.map((r) => mio(r.npv)).join(' | ')} |
| davon 5 Jahre | ${sc.map((r) => mio(r.npv5)).join(' | ')} |
| IKV | ${sc.map(irr).join(' | ')} |
| Abgezinste Amortisation | ${sc.map(payback).join(' | ')} |
| Finanzierungsbedarf (max. negativer kum. CF) | ${sc.map(need).join(' | ')} |
| Cash-Break-even | ${sc.map(breakEven).join(' | ')} |
| KPI-Gate Monat 11 (Ausleihen/Tag) | ${de(sc[0].gate.perDay)} | ${de(B.gate.perDay)} (Ziel ≈ ${de(0.7 * B.gate.plan)}) | ${de(sc[2].gate.perDay)} |

- Vorher (Stand 10.12.2026, 07:44; ein Cluster „Next city“ mit 420.000 Passanten ohne Quelle, Mannheim im Start-Cluster, Flughafen nur Ankünfte, Events nur Messe ab Monat 8): NBW Base 6,66 Mio. €, Bedarf 162 T€, Break-even Monat 27, Monte-Carlo 96 %. Weniger NBW, weil Mannheim später startet und weniger Personen hat; mehr bringen Flughafen und SAP Arena. Gegenproben Base: Mannheimer Knotenpunkte proportional auf 420.000 Personen skaliert ${npv(scaled)}; Flughafen nur Ankünfte (34.900 und 9.500) ${npv(arrivals)}.
- Vor der Korrektur am späten Abend des 10.12.2026 (SAP Arena auf den Messe-Automaten ab Monat 12, Pakete 2, 4, 8, 12, 16; Wachstumsstationen mit 60.000): NBW Base ${npv(arenaOnMesse)}, Monte-Carlo 98 %. Mit eigenen Event-Automaten ab Monat 25 kommen die Pakete der SAP Arena zwei Jahre später und ihre Automaten kosten zusätzlich.
- Monte-Carlo (1.000 Läufe, Seed 42, ρ = ${de(p.mcCorr, 1)}): P(NBW > 0) = ${pct(mc.pPositive)}. NBW P10 ${de(mc.npvP[0] / 1e6, 2)} / P50 ${de(mc.npvP[1] / 1e6, 2)} / P90 ${de(mc.npvP[2] / 1e6, 2)} Mio. €. Finanzierungsbedarf P50 ${tsd(mc.needP[1])}, P90 ${tsd(mc.needP[2])}, mit ${pct(p.fundBuffer)} Sicherheitszuschlag zu beschaffen ${tsd(mc.needP[2] * (1 + p.fundBuffer))}.
- NBW Base bei 15 %: ${mio(at(0.15))}; bei 25 %: ${mio(at(0.25))}; bei 50 %: ${mio(at(0.5))} (Monte-Carlo dort ${pct(mc50.pPositive)}). Bei ${pct(p.rate)} stammen ${pct(B.tvPv / B.npv)} des NBW aus dem Endwert.
- Werbung 2031: ${tsd(B.yearly.ads[4])}, ${pct(B.yearly.ads[4] / B.cashIn[4])} des Cash-in. Event-Pakete 2031: ${tsd(B.yearly.events[4])}.
- Größte Hebel im Tornado (Worst / Best gegen Base): ${tornado}.
- Deckungsbeitrag je B2C-Ausleihe: ${de(be.contribution, 2)} €. Frankfurt Hbf: Nachfrage ${de(hbf.demand)}/Tag, bedient ${de(hbf.forecast)}/Tag (Kapazitätsgrenze). Netz-Break-even: ${de(be.network.breakEven)} Ausleihen/Tag, bedient im Base-Fall ${de(be.network.served)}/Tag. Unter dem Break-even: ${below || 'keiner'}. Knapp darüber (weniger als 30 %): ${thin || 'keiner'}.
- Event-Automaten (BC-72): Break-even bei ${de(ev[0].breakEvenDays, 1)} Event-Tagen im Jahr je Automat. Im Jahr 3 geplant: ${ev.map((e) => `${e.name} ${de(e.plannedDays)} Tage, Amortisation ${months(e.paybackMonths)}`).join('; ')}.
- Monat ${messe.live - 1} (Kauf der Flughafen-Stationen und der Event-Automaten der Messe): ${tsd(B.monthlyCf[messe.live - 2])}. Monat ${ma[0].live - 1} (Kauf der Mannheimer Stationen und der Event-Automaten der SAP Arena): ${tsd(B.monthlyCf[ma[0].live - 2])}.
- Vergleichsdatensätze (Entscheidung 1) mit Werbepreis ${de(p.adPricePerDay)} €: ${variants.map(({ name, r, m }) => `${name} ${mio(r.npv)} NBW, Bedarf ${money(r.fundingNeed)}, ${r.breakEvenMonth ? 'Break-even Monat ' + r.breakEvenMonth : 'kein Break-even'}, Monte-Carlo ${pct(m.pPositive)}`).join('; ')}.${variants.slice(1).every((v) => v.r.npv < 0) ? ` Liegt die Auslastung auf Benchmark-Niveau (D, E), trägt sich das Geschäft mit ${de(p.adPricePerDay)} € Werbepreis nicht.` : ''}
- Growth-Plan (BC-67; ${p.growthPerYear} Stationen im Jahr ab Monat ${p.growthStart}, ${gs[1].live[59]} statt ${B.live[59]} Automaten Ende 2031): NBW Worst ${de(gs[0].npv / 1e6, 2)} / Base ${de(gs[1].npv / 1e6, 2)} / Best ${de(gs[2].npv / 1e6, 2)} Mio. €; IKV Base ${pct(gs[1].irr)}; Finanzierungsbedarf Base ${need(gs[1])}, Worst ${money(gs[0].fundingNeed)}; Cash-Break-even ${breakEven(gs[1])}. Monte-Carlo: P(NBW > 0) ${pct(gm.pPositive)}, NBW P10 ${de(gm.npvP[0] / 1e6, 2)} / P50 ${de(gm.npvP[1] / 1e6, 2)} / P90 ${de(gm.npvP[2] / 1e6, 2)} Mio. €, Finanzierungsbedarf P90 ${tsd(gm.needP[2])}. B2C-Ausleihen im Monat 60: ${de(gs[1].perDay[59])} statt ${de(B.perDay[59])} am Tag. Neue Stationen mit ${de(p.growthFootfall)} Passanten am Tag; mit 60.000 wie vorher NBW Base ${npv(g60)}.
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
