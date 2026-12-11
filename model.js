/* PowerLoop business case engine.
   Method: Selchert, BMD "Draft the Business Case" – cash-in / cash-out by year,
   risk-adjusted DCF with terminal value, IRR, payback, max. negative cumulated cash flow.
   The engine runs monthly (go-live month, ramp, funding trough) and reports by year. */
(function (root) {
  'use strict';
  const DPM = 365 / 12;      // days per month
  const MONTHS = 60, YEARS = 5;
  const VAT = 0.19;

  const DEFAULTS = {
    version: 1,
    // Demand funnel (deck slides 3 and 7)
    pass: 0.50, smart: 0.86, noPB: 0.76, need: 0.02,
    convY1: 0.05, convSteady: 0.10, rampEnd: 24, footfallGrowth: 0.01,
    maxTurns: 2,                 // capacity: rentals per power bank per day an automat can serve
    netEffect: 0.05,             // network effect on conversion (BC-66)
    sites: [
      // Clusters of 10 Dec 2026 (BC-67, BC-70): the go-live (Frankfurt and, since 11 Dec, Q6/Q7 in Mannheim) is the steady plan;
      // the growth plan adds Frankfurt 2 (airport) in month 13 and Mannheim in month 25. Passengers and sources: docs/quellen.md.
      { name: 'Frankfurt Hbf', city: 'Frankfurt', footfall: 493000, automats: 2, live: 8, rent: 800, on: true, growth: false },
      { name: 'Frankfurt Hauptwache', city: 'Frankfurt', footfall: 93000, automats: 1, live: 8, rent: 400, on: true, growth: false },
      { name: 'Frankfurt Konstablerwache', city: 'Frankfurt', footfall: 98000, automats: 1, live: 8, rent: 400, on: true, growth: false },
      { name: 'MyZeil mall', city: 'Frankfurt', footfall: 35890, automats: 1, live: 8, rent: 300, on: true, growth: false },
      { name: 'Mannheim Q6/Q7 mall', city: 'Mannheim', footfall: 19726, automats: 1, live: 8, rent: 300, on: true, growth: false },
      { name: 'Frankfurt Airport Terminal 1', city: 'Frankfurt', footfall: 87300, automats: 1, live: 13, rent: 1000, on: true, growth: true },
      { name: 'Frankfurt Airport Terminal 3', city: 'Frankfurt', footfall: 23700, automats: 1, live: 13, rent: 1000, on: true, growth: true },
      { name: 'Mannheim Hbf', city: 'Mannheim', footfall: 101100, automats: 1, live: 25, rent: 500, on: true, growth: true },
      { name: 'Mannheim Wasserturm', city: 'Mannheim', footfall: 15890, automats: 1, live: 25, rent: 400, on: true, growth: true },
      { name: 'Mannheim Paradeplatz', city: 'Mannheim', footfall: 44910, automats: 1, live: 25, rent: 400, on: true, growth: true },
      { name: 'Mannheim Neckartor (stop Abendakademie)', city: 'Mannheim', footfall: 24450, automats: 1, live: 25, rent: 400, on: true, growth: true }
    ],
    // Event venues with their own event automats (BC-71): Messe Frankfurt with Frankfurt 2, SAP Arena with Mannheim, both growth only
    venues: [
      { name: 'Messe Frankfurt', automats: 2, live: 13, on: true, growth: true },
      { name: 'SAP Arena Mannheim', automats: 2, live: 25, on: true, growth: true }
    ],
    // Growth clusters (BC-67): stations of the same size in a city of their own, each with growthAutomats and growthRent
    growthClusters: [
      { name: 'Cluster 3', live: 37, stations: 6, footfall: 50000 },
      { name: 'Cluster 4', live: 49, stations: 6, footfall: 50000 }
    ],
    growth: false, growthAutomats: 1, growthRent: 400,
    // Prices (slides 4, 5, 9)
    priceS: 5, priceL: 10, laptopShare: 0, vatIncl: true,
    lateShare: 0.10, lateDays: 1, lateFeeS: 1, lateFeeL: 1.5, lossRate: 0.01, holdS: 15, holdL: 25,
    delay: 0,
    // Hardware and per-rental cost
    automatPrice: 3500, install: 800, banksPerAutomat: 36, bankCostS: 15, bankCostL: 30, bankCycles: 500,
    automatLife: 5, maintPct: 0.07,
    payPct: 0.015, payFix: 0.25, hostShare: 0.15, energyPerRental: 0.01, supportPerRental: 0.10,
    rentFactor: 1, platformPerAutomat: 25, simPerAutomat: 10, fieldPerAutomat: 300,
    // One-off set-up (lecture slide 7, "invest")
    legal: 8000, platformSetup: 5000, prototype: 10000, launchMkt: 31000, laterSiteMkt: 3000,
    eventAutomat: 6000,
    // Company running cost
    founders: 3, founderCost: 3500, automatsPerFTE: 12, fteCost: 5000,
    adminPerMonth: 1500, insurancePerYear: 6000, mktPerMonth: 1500,
    // B2B revenue lines by year 1..5 (slide 5 funnels)
    // Event packages a year per venue, counted from the year the venue starts (deck funnel, BC-71)
    events: [1, 2, 4, 6, 8], eventDays: 5, eventPricePerDay: 500, eventCostPerDay: 150,
    adSlots: [0.5, 1.5, 2.5, 3, 3], adPricePerDay: 10, adCampaigns: [2, 6, 10, 12, 14], adSetup: 400,
    corp: [0, 1, 2, 3, 4], corpEmployees: 150, corpRentals: 2, corpDiscount: 0.10,
    b2bFactor: 1,
    // Valuation
    rate: 0.08, tv: true, fundBuffer: 0.20, mcCorr: 0.5,
    // Uncertain drivers: [worst, best]; base is the input value itself
    ranges: {
      convY1: [0.03, 0.08], convSteady: [0.06, 0.12], need: [0.01, 0.03], pass: [0.35, 0.60],
      maxTurns: [1, 3], delay: [4, 0], rentFactor: [1.5, 0.7], hostShare: [0.30, 0.10], automatPrice: [5500, 2000], bankCostS: [25, 10],
      lossRate: [0.03, 0.005], fieldPerAutomat: [450, 200], adPricePerDay: [1.15, 30], b2bFactor: [0.5, 1.5],
      netEffect: [0, 0.1]
    }
  };
  // Monte Carlo has its own limits per driver [worst side, best side] and a shape: tri, uni or norm.
  // Start: the worst/best values and the triangle, so the result equals the one before the limits were split.
  DEFAULTS.mcRanges = JSON.parse(JSON.stringify(DEFAULTS.ranges));
  DEFAULTS.mcDist = Object.fromEntries(Object.keys(DEFAULTS.ranges).map((k) => [k, 'tri']));
  const SHAPES = ['tri', 'uni', 'norm'];

  const DRIVERS = [
    { key: 'convY1', label: 'Conversion, first 12 months', fmt: 'pct' },
    { key: 'convSteady', label: 'Conversion, steady state', fmt: 'pct' },
    { key: 'need', label: 'Battery critically low', fmt: 'pct' },
    { key: 'pass', label: 'Passers-by who see the automat', fmt: 'pct' },
    { key: 'maxTurns', label: 'Max. rentals per power bank a day', fmt: 'num' },
    { key: 'delay', label: 'Go-live delay, months', fmt: 'int' },
    { key: 'rentFactor', label: 'Fixed site rent, factor on all sites', fmt: 'x' },
    { key: 'hostShare', label: 'Host revenue share', fmt: 'pct' },
    { key: 'automatPrice', label: 'Automat price', fmt: 'eur' },
    { key: 'bankCostS', label: 'Power bank unit cost', fmt: 'eur' },
    { key: 'lossRate', label: 'Power banks not returned', fmt: 'pct' },
    { key: 'fieldPerAutomat', label: 'Field service per automat-month', fmt: 'eur' },
    { key: 'adPricePerDay', label: 'Ad price per slot-day', fmt: 'eur' },
    { key: 'b2bFactor', label: 'B2B volumes, factor', fmt: 'x' },
    { key: 'netEffect', label: 'Network effect on conversion', fmt: 'num2' }
  ];

  const LINES = {
    in: [['rentals', 'Rentals (smartphone, laptop)'], ['extras', 'Late fees and kept holds'],
      ['events', 'Event packages'], ['ads', 'Advertising on automats'], ['corp', 'Corporate accounts']],
    invest: [['automats', 'Automats, installation'], ['fleet', 'Power bank fleet'],
      ['setup', 'Legal, platform set-up, prototype'], ['launch', 'Launch marketing incl. vouchers']],
    cost: [['staff', 'Staff (founders, operations)'], ['rent', 'Site rent (fixed)'],
      ['platform', 'Platform, SIM, maintenance'], ['field', 'Field service, rebalancing'],
      ['variable', 'Per rental: host share, payment, wear, loss, energy, support'], ['eventOps', 'Event operations'],
      ['overhead', 'Admin, insurance, ongoing marketing']]
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const zeros = (n) => new Array(n).fill(0);

  function unitEconomics(p) {
    const sl = p.laptopShare;
    const v = p.vatIncl ? 1 / (1 + VAT) : 1;
    const gross = (1 - sl) * p.priceS + sl * p.priceL;
    const late = (1 - p.lossRate) * p.lateShare * p.lateDays * ((1 - sl) * p.lateFeeS + sl * p.lateFeeL);
    const hold = p.lossRate * ((1 - sl) * p.holdS + sl * p.holdL);
    const bankCost = (1 - sl) * p.bankCostS + sl * p.bankCostL;
    const wear = (c) => c / p.bankCycles + p.lossRate * c + p.energyPerRental + p.supportPerRental;
    const wearLoss = wear(bankCost);
    const varB2C = p.payPct * gross + p.payFix + p.hostShare * v * gross + wearLoss;
    // Corporate: the smartphone price less volume discount, net of VAT like B2C; invoiced monthly, so no card fee
    const corpPrice = v * p.priceS * (1 - p.corpDiscount);
    return { v, gross, rentNet: v * gross, extrasNet: v * (late + hold), bankCost, varB2C,
      varCorp: wear(p.bankCostS) + p.hostShare * corpPrice, corpPrice,
      contribution: v * (gross + late + hold) - varB2C };
  }

  // k = months since the site went live: convY1 for months 1–12, then linear to convSteady in month rampEnd
  function convAt(p, k) {
    if (k < 12) return p.convY1;
    if (p.rampEnd <= 12 || k >= p.rampEnd - 1) return p.convSteady;
    return p.convY1 + (p.convSteady - p.convY1) * (k - 11) / (p.rampEnd - 12);
  }

  const funnel = (p) => p.pass * p.smart * p.noPB * p.need;
  const capacity = (p, s) => s.automats * p.banksPerAutomat * p.maxTurns;
  /* Sites of the plan (BC-67): those switched on, the growth-only ones in the growth plan only, which also adds each
     growth cluster as one site with the sum of its stations (demand and capacity add up for stations of one size).
     net is the network a site belongs to: its city, or the site alone if it has none (BC-66); a cluster is a city of its own,
     whatever its name. */
  function planSites(p) {
    const sites = p.sites.filter((s) => s.on && (p.growth || !s.growth)).map((s, i) => ({ ...s, net: (s.city || '').trim() || '\u0000site ' + i }));
    if (!p.growth) return sites;
    return sites.concat(p.growthClusters.filter((c) => c.stations > 0).map((c, i) => ({ name: c.name, net: '\u0000cluster ' + i,
      footfall: c.stations * c.footfall, automats: c.stations * p.growthAutomats, live: c.live, rent: p.growthRent, growth: true })));
  }

  /* Network effect (BC-66): conversion × (1 + e · ln(automats live in the city ÷ automats at the city's first go-live)).
     Value grows with n · log n, not with Metcalfe's n², which overstates large networks (Odlyzko, Tilly 2005).
     Returns per network (city) the factor for each month. */
  function networkFactors(p, sites, delay) {
    const aut = {};
    for (const s of sites) {
      const a = (aut[s.net] ||= zeros(MONTHS));
      for (let m = s.live + delay; m <= MONTHS; m++) a[m - 1] += s.automats;
    }
    for (const c in aut) {
      const a = aut[c], n0 = a.find((x) => x > 0);
      aut[c] = a.map((n) => (n0 && n ? 1 + p.netEffect * Math.log(n / n0) : 1));
    }
    return aut;
  }

  function simulate(p) {
    const u = unitEconomics(p);
    const delay = Math.round(p.delay);
    const sites = planSites(p), net = networkFactors(p, sites, delay);
    // The go-live is the first start of the sites of both plans; growth-only sites never move it (BC-67)
    const first = (xs) => (xs.length ? Math.min(...xs.map((s) => s.live)) : null);
    const plannedStart = first(sites.filter((s) => !s.growth)) ?? first(sites) ?? 1;
    const goLive = plannedStart + delay;
    const f = p.b2bFactor;
    const L = {};
    for (const g of Object.values(LINES)) for (const [k] of g) L[k] = zeros(MONTHS);
    const perDay = zeros(MONTHS), demand = zeros(MONTHS), live = zeros(MONTHS);
    const activeMonths = (y, from) => { let n = 0; for (let m = 12 * y - 11; m <= 12 * y; m++) if (m >= from) n++; return n; };
    const venues = eventVenues(p, delay);
    const spread = (key, from, n, total) => { for (let j = 0; j < n; j++) { const m = Math.max(1, from + j); if (m <= MONTHS) L[key][m - 1] += total / n; } };

    spread('setup', 1, 3, p.legal);
    spread('setup', plannedStart - 3, 1, p.platformSetup);
    spread('setup', plannedStart - 3, 3, p.prototype);
    spread('launch', goLive - 1, 4, p.launchMkt);

    for (let m = 1; m <= MONTHS; m++) {
      const i = m - 1, y = Math.ceil(m / 12);
      const growth = (1 + p.footfallGrowth) ** ((m - 1) / 12);
      let rentals = 0, aut = 0;
      for (const s of sites) {
        const start = s.live + delay;
        if (m === Math.max(1, start - 1)) {
          L.automats[i] += s.automats * (p.automatPrice + p.install);
          L.fleet[i] += s.automats * p.banksPerAutomat * u.bankCost;
          if (start > goLive) L.launch[i] += p.laterSiteMkt * s.automats;
        }
        if (m >= start) {
          const want = s.footfall * growth * funnel(p) * convAt(p, m - start) * net[s.net][i];
          const d = Math.min(want, capacity(p, s));
          demand[i] += want; perDay[i] += d; rentals += d * DPM; aut += s.automats;
          L.rent[i] += s.automats * s.rent * p.rentFactor;
        }
      }
      live[i] = aut;
      L.rentals[i] += rentals * u.rentNet;
      L.extras[i] += rentals * u.extrasNet;
      L.variable[i] += rentals * u.varB2C;
      L.platform[i] += aut * (p.platformPerAutomat + p.simPerAutomat + p.maintPct * p.automatPrice / 12);
      L.field[i] += aut * p.fieldPerAutomat;
      L.staff[i] += p.founders * p.founderCost + Math.floor(aut / p.automatsPerFTE) * p.fteCost;
      L.overhead[i] += p.adminPerMonth + p.insurancePerYear / 12 + (m >= goLive ? p.mktPerMonth : 0);
      for (const v of venues) {
        if (m === v.start - 1) L.automats[i] += v.automats * p.eventAutomat;
        if (m < v.start) continue;
        const ev = venueEvents(p, v, m) * f;
        L.events[i] += ev * p.eventDays * p.eventPricePerDay * v.automats;
        L.eventOps[i] += ev * p.eventDays * p.eventCostPerDay * v.automats + v.automats * eventRunMonth(p);
      }
      if (m >= goLive) {
        const act = activeMonths(y, goLive);
        L.ads[i] += Math.min(12, (p.adSlots[y - 1] || 0) * f) * aut * p.adPricePerDay * DPM
          + (p.adCampaigns[y - 1] || 0) * f / act * p.adSetup;
        const n = (p.corp[y - 1] || 0) * f * p.corpEmployees * p.corpRentals;
        L.corp[i] += n * u.corpPrice;
        L.variable[i] += n * u.varCorp;
      }
    }

    const sum = (keys, i) => keys.reduce((a, k) => a + L[k][i], 0);
    const kIn = LINES.in.map((x) => x[0]), kInv = LINES.invest.map((x) => x[0]), kCost = LINES.cost.map((x) => x[0]);
    const cf = zeros(MONTHS), cum = zeros(MONTHS);
    for (let i = 0; i < MONTHS; i++) {
      cf[i] = sum(kIn, i) - sum(kInv, i) - sum(kCost, i);
      cum[i] = (i ? cum[i - 1] : 0) + cf[i];
    }
    const yearly = {};
    for (const k of Object.keys(L)) yearly[k] = zeros(YEARS).map((_, y) => L[k].slice(12 * y, 12 * y + 12).reduce((a, b) => a + b, 0));
    const ysum = (keys) => zeros(YEARS).map((_, y) => keys.reduce((a, k) => a + yearly[k][y], 0));
    const cashIn = ysum(kIn), invest = ysum(kInv), cost = ysum(kCost);
    const ycf = cashIn.map((x, y) => x - invest[y] - cost[y]);
    const kpi = valuation(ycf, p.rate, p.tv);
    let trough = 0, troughMonth = 0;
    cum.forEach((c, i) => { if (c < trough) { trough = c; troughMonth = i + 1; } });
    const be = cum.findIndex((c, i) => c >= 0 && i + 1 > troughMonth);
    return {
      p, u, lines: L, yearly, cashIn, invest, cost, cf: ycf, cumY: cumulate(ycf), monthlyCf: cf, cum,
      perDay, demand, live, goLive, ...kpi,
      fundingNeed: -trough, troughMonth, breakEvenMonth: be < 0 ? null : be + 1,
      gate: { perDay: perDay[10] || 0, plan: plannedPerDay(p, sites.filter((s) => !s.growth && s.live <= plannedStart)) },
      topDown: topDown(p, sites, perDay.slice(24, 36).reduce((a, b) => a + b, 0) * DPM)
    };
  }

  function plannedPerDay(p, launchSites) {           // first-12-month rate of the launch cluster
    return launchSites.reduce((a, s) => a + s.footfall * funnel(p) * p.convY1, 0);
  }

  /* Slide 6 cross-check: serviceable market (SAM) of the sites live in year 3 vs the
     bottom-up B2C rentals of year 3, both valued gross at the smartphone price. */
  function topDown(p, sites, y3Rentals) {
    const g = (1 + p.footfallGrowth) ** 2;
    const sam = sites.filter((s) => s.live + Math.round(p.delay) <= 36)
      .reduce((a, s) => a + s.footfall * g * 365 * funnel(p) * p.priceS, 0);
    const y3Gross = y3Rentals * p.priceS;
    return { sam, y3Gross, share: sam > 0 ? y3Gross / sam : 0 };
  }

  function cumulate(a) { let c = 0; return a.map((x) => (c += x)); }

  /* Slide 14: NPV = Σ CF_t/(1+i)^t + CF_const/(i(1+i)^n), CF_const = CF of year n.
     Investment is in the yearly cash flows as it happens, so I0 = 0. */
  const tvAt = (cf, i, tv) => (tv && i > 0 ? cf[cf.length - 1] / (i * (1 + i) ** cf.length) : 0);
  const npvAt = (cf, i, tv) => cf.reduce((a, c, t) => a + c / (1 + i) ** (t + 1), 0) + tvAt(cf, i, tv);

  // Slide 15: the IRR exists only if cash flow starts negative and turns positive once.
  function hasIrr(cf) {
    const s = cf.filter((c) => c !== 0).map(Math.sign);
    return s.length > 1 && s[0] < 0 && s.filter((x, k) => k > 0 && x !== s[k - 1]).length === 1;
  }

  // Rate where NPV = 0, by bisection. With a terminal value (CF/i) only rates above 0 are defined.
  function irr(cf, tv) {
    if (!hasIrr(cf)) return null;
    let lo = tv ? 1e-6 : -0.999, hi = 1, flo = npvAt(cf, lo, tv);
    while (npvAt(cf, hi, tv) * flo > 0 && hi < 1e9) hi *= 2;
    if (npvAt(cf, hi, tv) * flo > 0) return null;
    for (let k = 0; k < 200; k++) {
      const mid = (lo + hi) / 2, fm = npvAt(cf, mid, tv);
      if (flo * fm <= 0) { hi = mid; } else { lo = mid; flo = fm; }
    }
    return (lo + hi) / 2;
  }

  function valuation(cf, i, tv) {
    const n = cf.length;
    const dcf = cf.map((c, t) => c / (1 + i) ** (t + 1));
    const tvPv = tvAt(cf, i, tv);
    const cumD = cumulate(dcf);
    // Slide 15: cumulated discounted CF reaches 0 and stays there; interpolated within the year
    let last = -1;
    cumD.forEach((c, t) => { if (c < 0) last = t; });
    const payback = last < 0 ? 0 : last === n - 1 ? null : last + 1 + -cumD[last] / dcf[last + 1];
    return { dcf, cumD, tvPv, npv5: cumD[n - 1], npv: cumD[n - 1] + tvPv, irr: irr(cf, tv), payback };
  }

  function scenario(p, which) {
    const q = clone(p);
    if (which === 'base') return q;
    const j = which === 'worst' ? 0 : 1;
    for (const d of DRIVERS) q[d.key] = p.ranges[d.key][j];
    return q;
  }

  function tornado(p) {
    const base = simulate(p).npv;
    return DRIVERS.map((d) => {
      const lo = clone(p), hi = clone(p);
      lo[d.key] = p.ranges[d.key][0]; hi[d.key] = p.ranges[d.key][1];
      return { ...d, worstVal: lo[d.key], bestVal: hi[d.key], worst: simulate(lo).npv, best: simulate(hi).npv, base };
    }).sort((a, b) => Math.abs(b.best - b.worst) - Math.abs(a.best - a.worst));
  }

  function rng(seed) {                                 // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function triangular(u, a, c, b) {                    // quantile u of min a, mode c, max b
    if (b <= a) return c;
    const fc = (c - a) / (b - a);
    return u < fc ? a + Math.sqrt(u * (b - a) * (c - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - c));
  }

  /* One Monte Carlo value from the copula's z: a ≤ c ≤ b are the lower limit, the base value and the upper limit.
     tri: triangle with its peak at c; uni: even between a and b; norm: median c, a and b the 5 % and 95 % quantiles. */
  const Z95 = 1.6448536;
  function draw(shape, z, a, c, b) {
    if (shape === 'norm') return c + z * (z < 0 ? c - a : b - c) / Z95;
    const u = phi(z);
    return shape === 'uni' ? a + u * (b - a) : triangular(u, a, c, b);
  }

  const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());   // Box-Muller
  function phi(z) {                                    // standard normal CDF (Abramowitz-Stegun 7.1.26)
    const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    const e = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z / 2);
    return z >= 0 ? (1 + e) / 2 : (1 - e) / 2;
  }
  /* metrics: optional { name: (simulation) => number } – P10, P50 and P90 of each come back in q. */
  function monteCarlo(p, runs, seed, metrics = {}) {
    const r = rng(seed);
    const npv = [], need = [], paths = [], vals = Object.fromEntries(Object.keys(metrics).map((k) => [k, []]));
    for (let k = 0; k < runs; k++) {
      // One common factor for all drivers (Gaussian copula): mcCorr 0 = independent, 1 = every
      // driver at the same quantile. Low draws lean towards each driver's worst value.
      const q = clone(p), rho = p.mcCorr, z0 = normal(r);
      for (const d of DRIVERS) {
        const [w, b] = p.mcRanges[d.key], c = p[d.key];
        const z = Math.sqrt(rho) * z0 + Math.sqrt(1 - rho) * normal(r);
        const x = draw(p.mcDist[d.key], w > b ? -z : z, Math.min(w, b, c), c, Math.max(w, b, c));
        q[d.key] = clampToBound(d.key, x);
      }
      const s = simulate(q);
      npv.push(s.npv); need.push(s.fundingNeed); paths.push(s.cum);
      for (const k in vals) vals[k].push(metrics[k](s));
    }
    const pct = (arr, x) => { const a = [...arr].sort((m, n) => m - n); return a[Math.min(a.length - 1, Math.floor(x * a.length))]; };
    const fan = { p10: [], p50: [], p90: [] };
    for (let i = 0; i < MONTHS; i++) {
      const col = paths.map((c) => c[i]);
      fan.p10.push(pct(col, 0.1)); fan.p50.push(pct(col, 0.5)); fan.p90.push(pct(col, 0.9));
    }
    return { npv, need, fan, pPositive: npv.filter((x) => x > 0).length / runs,
      npvP: [pct(npv, 0.1), pct(npv, 0.5), pct(npv, 0.9)], needP: [pct(need, 0.1), pct(need, 0.5), pct(need, 0.9)],
      q: Object.fromEntries(Object.entries(vals).map(([k, a]) => [k, [pct(a, 0.1), pct(a, 0.5), pct(a, 0.9)]])) };
  }

  // Running cost of one event automat a month: platform, SIM and maintenance, no rent and no field service (BC-71)
  const eventRunMonth = (p) => p.platformPerAutomat + p.simPerAutomat + p.maintPct * p.eventAutomat / 12;
  // Venues of the plan that run events (BC-71): start month with the go-live delay; each event uses all automats of its venue
  const eventVenues = (p, delay) => p.venues.filter((v) => v.on && v.automats > 0 && (p.growth || !v.growth))
    .map((v) => ({ name: v.name, automats: v.automats, start: v.live + delay }));
  // Event packages of a venue in month m: a twelfth of the packages of its year, years counted in 12-month steps from its start
  const venueEvents = (p, v, m) => (m < v.start ? 0 : (p.events[Math.floor((m - v.start) / 12)] || 0) / 12);

  function siteBreakEven(p) {                          // steady state, year 3 footfall
    const u = unitEconomics(p);
    const g = (1 + p.footfallGrowth) ** 2;
    const perAutomat = (s) => s.rent * p.rentFactor + p.platformPerAutomat + p.simPerAutomat + p.maintPct * p.automatPrice / 12
      + p.fieldPerAutomat + (p.automatPrice + p.install + p.banksPerAutomat * u.bankCost) / (p.automatLife * 12);
    const rows = planSites(p).map((s) => {
      const fixedDay = s.automats * perAutomat(s) / DPM;
      const demand = s.footfall * g * funnel(p) * p.convSteady;
      const forecast = Math.min(demand, capacity(p, s));
      // Payback of one automat: its investment over its monthly cash margin (contribution less cash cost, no depreciation)
      const invest = p.automatPrice + p.install + p.banksPerAutomat * u.bankCost;
      const cashCost = s.rent * p.rentFactor + p.platformPerAutomat + p.simPerAutomat + p.maintPct * p.automatPrice / 12 + p.fieldPerAutomat;
      const margin = s.automats ? forecast * u.contribution * DPM / s.automats - cashCost : 0;
      return { name: s.name, automats: s.automats, forecast, breakEven: u.contribution > 0 ? fixedDay / u.contribution : Infinity,
        demand, fixedDay, perAutomat: s.automats ? forecast / s.automats : 0,
        utilisation: capacity(p, s) > 0 ? forecast / capacity(p, s) : 0, margin, paybackMonths: margin > 0 ? invest / margin : Infinity };
    });
    // Network incl. founders, admin, insurance and ongoing marketing (no ops staff, no B2B)
    const overheadDay = (p.founders * p.founderCost + p.adminPerMonth + p.insurancePerYear / 12 + p.mktPerMonth) / DPM;
    const fixedDay = rows.reduce((a, r) => a + r.fixedDay, 0);
    const served = rows.reduce((a, r) => a + r.forecast, 0);
    // Event automats per venue (BC-72): event days a year to cover running cost and depreciation; payback at the event days of year 3
    const day = p.eventPricePerDay - p.eventCostPerDay;
    const runYear = 12 * eventRunMonth(p);
    const events = eventVenues(p, Math.round(p.delay)).map((v) => {
      let packages = 0;
      for (let m = 25; m <= 36; m++) packages += venueEvents(p, v, m);   // year 3
      const plannedDays = packages * p.eventDays * p.b2bFactor;
      const margin = (plannedDays * day - runYear) / 12;
      return { name: v.name, automats: v.automats, plannedDays, breakEvenDays: day > 0 ? (runYear + p.eventAutomat / p.automatLife) / day : Infinity,
        paybackMonths: margin > 0 ? p.eventAutomat / margin : Infinity };
    });
    return { rows, contribution: u.contribution, overheadDay, events,
      network: { fixedDay, served, automats: rows.reduce((a, r) => a + r.automats, 0), breakEven: u.contribution > 0 ? (fixedDay + overheadDay) / u.contribution : Infinity } };
  }

  /* One rule for every number a user enters, typed or pasted: shares 0–1, whole numbers where
     counted, a floor where 0 would divide, and a cap so no sum overflows. NaN = rejected. */
  const SHARE = new Set(['pass', 'smart', 'noPB', 'need', 'convY1', 'convSteady', 'laptopShare', 'lateShare', 'fundBuffer', 'mcCorr',
    'lossRate', 'hostShare', 'corpDiscount', 'maintPct', 'payPct', 'netEffect']);
  const INT = new Set(['delay', 'rampEnd', 'founders', 'banksPerAutomat', 'automats', 'live', 'growthAutomats', 'venueAutomats', 'venueLive', 'clusterLive', 'stations']);
  const MIN = { rate: 0.001, bankCycles: 1, automatsPerFTE: 1, automatLife: 1, rampEnd: 12, live: 1, venueLive: 12, clusterLive: 12 };   // events and clusters after the KPI gate
  const MAX = { rate: 2, adSlots: 12, stations: 50 };
  function bound(k, x) {
    if (typeof x !== 'number' && !(typeof x === 'string' && x.trim() !== '')) return NaN;   // not null, '', true, [5]
    let v = Number(x);
    if (!Number.isFinite(v)) return NaN;
    if (INT.has(k)) v = Math.round(v);
    const [lo, hi] = limits(k);
    return v < lo || v > hi ? NaN : v;
  }
  const limits = (k) => [MIN[k] ?? 0, SHARE.has(k) ? 1 : MAX[k] ?? 1e7];
  // A drawn value outside the allowed values is set to the nearest allowed one (a normal draw can leave them).
  const clampToBound = (k, x) => { const [lo, hi] = limits(k); return bound(k, Math.min(hi, Math.max(lo, x))); };

  /* Settings pasted by a user: known keys only, each with the default's type and bound(). */
  function sanitize(s) {
    const d = DEFAULTS, o = clone(DEFAULTS);
    if (!s || typeof s !== 'object') return o;
    const n = (k, x, def) => { const v = bound(k, x); return Number.isNaN(v) ? def : v; };
    const flag = (x, def) => (typeof x === 'boolean' ? x : def);
    for (const k of Object.keys(d)) {
      if (!(k in s) || k === 'sites' || k === 'venues' || k === 'growthClusters' || k === 'ranges' || k === 'mcRanges' || k === 'mcDist' || k === 'version') continue;
      if (typeof d[k] === 'number') o[k] = n(k, s[k], d[k]);
      else if (typeof d[k] === 'boolean') o[k] = flag(s[k], d[k]);
      else if (Array.isArray(d[k]) && Array.isArray(s[k])) o[k] = d[k].map((def, y) => n(k, s[k][y], def));
    }
    if (Array.isArray(s.sites)) {
      // A set saved before sites had a city takes the city of the default site of the same name (BC-66)
      const city = (x) => (typeof x.city === 'string' ? x.city : d.sites.find((y) => y.name === x.name)?.city ?? '').slice(0, 80);
      o.sites = s.sites.filter((x) => x && typeof x === 'object').map((x) => ({
        name: String(x.name ?? 'Site').slice(0, 80), city: city(x), footfall: n('footfall', x.footfall, 0), automats: n('automats', x.automats, 1),
        live: n('live', x.live, 1), rent: n('rent', x.rent, 0), on: flag(x.on, true), growth: flag(x.growth, false) }));
    }
    if (Array.isArray(s.venues)) {
      o.venues = s.venues.filter((x) => x && typeof x === 'object').map((x) => ({
        name: String(x.name ?? 'Venue').slice(0, 80), automats: n('venueAutomats', x.automats, 1), live: n('venueLive', x.live, 12), on: flag(x.on, true),
        growth: flag(x.growth, false) }));
    }
    if (Array.isArray(s.growthClusters)) {
      o.growthClusters = s.growthClusters.filter((x) => x && typeof x === 'object').map((x) => ({
        name: String(x.name ?? 'Cluster').slice(0, 80), live: n('clusterLive', x.live, 12), stations: n('stations', x.stations, 0), footfall: n('footfall', x.footfall, 0) }));
    }
    for (const rk of ['ranges', 'mcRanges']) {
      // Monte Carlo limits start at the data set's own worst/best; missing or invalid ones stay there (BC-59)
      if (rk === 'mcRanges') o.mcRanges = clone(o.ranges);
      if (!s[rk] || typeof s[rk] !== 'object') continue;
      for (const k of Object.keys(d[rk])) {
        const r = s[rk][k];
        if (Array.isArray(r)) o[rk][k] = [0, 1].map((j) => n(k, r[j], o[rk][k][j]));
      }
    }
    if (s.mcDist && typeof s.mcDist === 'object') {
      for (const k of Object.keys(d.mcDist)) if (SHAPES.includes(s.mcDist[k])) o.mcDist[k] = s.mcDist[k];
    }
    return o;
  }

  /* One B2C rental from the price the customer pays to the contribution left over (all per rental, €). */
  function waterfall(p) {
    const u = unitEconomics(p), g = u.gross, c = u.bankCost;
    const steps = [
      ['Price paid', g, 'total'], ['VAT', -(g - u.rentNet), 'minus'], ['Late fees, kept holds', u.extrasNet, 'plus'],
      ['Host share', -p.hostShare * u.rentNet, 'minus'], ['Payment fees', -(p.payPct * g + p.payFix), 'minus'],
      ['Battery wear', -c / p.bankCycles, 'minus'], ['Lost power banks', -p.lossRate * c, 'minus'],
      ['Energy', -p.energyPerRental, 'minus'], ['Support', -p.supportPerRental, 'minus']
    ].map(([label, v, kind]) => ({ label, v, kind }));
    steps.push({ label: 'Contribution', v: u.contribution, kind: 'total' });
    return steps;
  }

  /* Average and peak monthly burn until the lowest point of the cumulated cash flow. */
  function burn(s) {
    if (!s.troughMonth) return { avg: 0, peak: 0 };
    const out = s.monthlyCf.slice(0, s.troughMonth);
    return { avg: s.fundingNeed / s.troughMonth, peak: Math.max(0, -Math.min(...out)) };
  }

  /* Net burn rate per month for each plan year: the year's negative cash flow over 12, zero in a year without burn. */
  function burnByYear(s) {
    return s.cf.map((v) => (v < 0 ? -v / 12 : 0));
  }

  /* Two-way sensitivity: NPV on a grid of two drivers, each from the lower to the upper end of worst, base and best. */
  function grid(p, kx, ky, n = 7) {
    const axis = (k) => {
      const d = DRIVERS.find((x) => x.key === k), r = p.ranges[k];
      const lo = Math.min(r[0], r[1], p[k]), hi = Math.max(r[0], r[1], p[k]);
      let v = Array.from({ length: n }, (_, j) => lo + (hi - lo) * j / (n - 1));
      if (d.fmt === 'int') v = [...new Set(v.map(Math.round))];
      return hi > lo ? v : [p[k]];
    };
    const xs = axis(kx), ys = axis(ky);
    const z = ys.map((y) => xs.map((x) => { const q = clone(p); q[kx] = x; q[ky] = y; return simulate(q).npv; }));
    return { xs, ys, z };
  }

  /* Which settings differ from the defaults: top-level keys, the lists 'sites', 'venues', 'growthClusters', and 'ranges.<driver>'. */
  function changes(p, d = DEFAULTS) {
    const eq = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
    const out = [];
    for (const k of Object.keys(d)) {
      if (k === 'version' || k === 'ranges' || k === 'mcRanges' || k === 'mcDist') continue;
      if (k === 'sites' || k === 'venues' || k === 'growthClusters') { if (JSON.stringify(p[k]) !== JSON.stringify(d[k])) out.push(k); }
      else if (Array.isArray(d[k])) { if (d[k].some((v, y) => !eq(p[k][y], v))) out.push(k); }
      else if (typeof d[k] === 'number') { if (!eq(p[k], d[k])) out.push(k); }
      else if (p[k] !== d[k]) out.push(k);
    }
    for (const r of ['ranges', 'mcRanges']) {
      for (const k of Object.keys(d[r])) if (!eq(p[r][k][0], d[r][k][0]) || !eq(p[r][k][1], d[r][k][1])) out.push(r + '.' + k);
    }
    for (const k of Object.keys(d.mcDist)) if (p.mcDist[k] !== d.mcDist[k]) out.push('mcDist.' + k);
    return out;
  }

  /* Named data sets, as stored in the browser or read from an exported file.
     Every set's values go through sanitize(); ids are unique; there is always at least one set. */
  const DEFAULT_SET = 'Base case (deck defaults)';
  function sanitizeStore(x) {
    const str = (v, n, def) => (typeof v === 'string' && v.trim() !== '' ? v.slice(0, n) : def);
    const seen = new Set();
    const sets = (x && Array.isArray(x.sets) ? x.sets : []).filter((o) => o && typeof o === 'object').slice(0, 200)
      .map((o, i) => {
        let id = str(o.id, 40, 's' + i);
        while (seen.has(id)) id += '-' + i;
        seen.add(id);
        return { id, name: str(o.name, 80, 'Data set'), note: str(o.note, 4000, ''), updated: str(o.updated, 40, ''), p: sanitize(o.p) };
      });
    if (!sets.length) sets.push({ id: 'base', name: DEFAULT_SET, note: '', updated: '', p: clone(DEFAULTS) });
    const active = sets.some((s) => s.id === x?.active) ? x.active : sets[0].id;
    return { active, sets };
  }

  root.PL = { DEFAULTS, DRIVERS, LINES, MONTHS, YEARS, DPM, SHAPES, simulate, scenario, tornado, monteCarlo, draw, siteBreakEven,
    unitEconomics, npvAt, irr, hasIrr, valuation, clone, funnel, sanitize, bound, convAt, changes, sanitizeStore, DEFAULT_SET,
    waterfall, burn, burnByYear, grid, planSites };
  if (typeof module !== 'undefined') module.exports = root.PL;
})(typeof window !== 'undefined' ? window : globalThis);
