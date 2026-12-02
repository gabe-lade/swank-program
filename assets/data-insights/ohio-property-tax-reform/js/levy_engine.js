// levy_engine.js: pure functions for the levy-by-levy property tax bill tool (levy_bill.html).
// Inputs:  window.OH_LEVY_BILL (data/levy_bill.js, built by 02_code/7f-tool-levy-export.R; its meta documents the layout).
// Exports: window.LEVYE.
// The bill arithmetic mirrors compute_bill() in 02_code/functions/levy_bill.R, and the tests check the two against
// 05_output/audit/bill_tool_validation.csv:
//   tax per levy = taxable value x (Class I or Class II effective mills) / 1000;
//   Class I only: 10% non-business credit and (owner-occupied homes) 2.5% owner-occupancy credit on the tax from
//   levies flagged credit = 1 (levies passed before the 2013 cutoff);
//   H.B. 186 Inflation Cap Credit = f_sd x school district tax + f_jvsd x career center tax, on the same base as the
//   rollbacks (so the rollback is not reduced by it): the Class I factor on Class I tax for homes and farms, the separate
//   business factor (fb_sd, fb_jvsd) on Class II tax for commercial property (R.C. 319.303(A)(2), (C)). Commercial
//   property gets neither the 10% nor the 2.5% credit, but it can get this one. A county's TY2025 factor holds through
//   its reappraisal/update year + 2 (R.C. 319.303(B)(1); H.B. 186 section 4(C)-(D)); later years are "not known yet".
// Last modified 2026-12-01 (review round 2).
(function (root) {
  "use strict";

  // ---- constants --------------------------------------------------------------------------------------------
  var TAX_YEAR = 2025;
  var MIN_ICC_FACTOR = 0.0005, MIN_ICC_DOLLARS = 0.5;   // credit parts smaller than this are not shown or subtracted
  var ASSESSMENT_RATIO = 0.35;   // taxable value = 35% of appraised (market) value for Class I and Class II real property

  // Counties that applied the TY2025 Inflation Cap Credit after the bills went out (county number as a string, as in the
  // district id "25-00180"). The credit is subtracted like anywhere else, with a note that the 2025 bill does not show it.
  // Franklin: the Auditor's office (email, 2026-12-02) says the TY2025 credit was applied after the second-half
  // bills were issued: refunded as a credit toward the first-half TY2026 bill (payable 2027), or applied against any
  // balance still due. That is why the TY2025 bills checked in Hilliard, Obetz and Groveport match without it.
  // opts.asPrinted leaves the credit out, to reproduce the bill as printed (the validation tests use it). TY2025 only.
  // Mirrors ICC_AFTER_BILL in 02_code/functions/levy_bill.R.
  var ICC_AFTER_BILL = {
    "25": { note: "Franklin County applied this credit after the second-half 2025 bills went out. If the 2025 taxes were paid in full, it comes as a credit on the first-half tax year 2026 bill (payable in 2027); if taxes were still due, it was applied against that balance. So the 2025 bill itself does not show it." }
  };


  // TY2025 homestead exemption. Source: Ohio Department of Taxation, Tax Expenditure Report FY 2026-2027, "Property Tax
  // Exemption Reimbursement by the GRF" (p. 108) and item 10.07 (R.C. 323.151-323.157): "For tax year 2025, the income
  // threshold is $40,000. Each qualified homeowner receives a credit equal to the taxes that would otherwise be charged on
  // up, for tax year 2025, $29,000 of true value (meaning, $10,150 in taxable value) of the homestead." The amount and the
  // income limit are indexed each year. Local copy: 03_data-raw/external/odt_tax_data/Tax_Expenditure_Report/
  // tax_expenditure_report_fy2026_2027.pdf. Set amount to null to disable the checkbox ("amount being verified").
  var HOMESTEAD = {
    amount: 29000,          // market (true) value exempted
    taxable: 10150,         // the same, as taxable value (35%)
    income_limit: 40000,    // modified Ohio adjusted gross income
    source: "Ohio Department of Taxation, Tax Expenditure Report FY 2026-2027, p. 108 (item 10.07; R.C. 323.151-323.157)"
  };

  // Credit schedule, TY2025 actual then TY2026-29 (H.B. 186; LSC Final Analysis, Jan. 16, 2026, p. 6; verified in
  // 01_background/source_notes/schleicher_2026_gtfo.md). The 10% non-business credit on residential property falls
  // 7.5 / 5 / 2.5 / 0%; the owner-occupancy credit rises to 5.70 / 8.92 / 12.15 / 15.38%; nontimber agricultural land
  // keeps the full 10%; commercial and industrial property gets neither.
  var SCHEDULE = {
    years: [2025, 2026, 2027, 2028, 2029],
    residential_nonbusiness: [0.10, 0.075, 0.05, 0.025, 0],
    owner_occupancy: [0.025, 0.057, 0.0892, 0.1215, 0.1538],
    farm_nonbusiness: [0.10, 0.10, 0.10, 0.10, 0.10]
  };

  var TYPES = {
    owner: { label: "Owner-occupied home", cls: "I", market: true, oo: true, nb: "residential", phrase: "an owner-occupied home" },
    rental: { label: "Rental home (1 to 3 units) or second home", cls: "I", market: true, oo: false, nb: "residential", phrase: "a rental or second home" },
    farm: { label: "Farm (CAUV land)", cls: "I", market: false, oo: false, nb: "farm", phrase: "farmland (CAUV)" },
    commercial: { label: "Commercial, industrial or apartment building (4+ units)", cls: "II", market: true, oo: false, nb: null, phrase: "commercial, industrial or apartment property" }
  };

  // ---- formatting ---------------------------------------------------------------------------------------------
  function usd(n, d) {
    var x = +n || 0, dec = d == null ? 0 : d, s = Math.abs(x).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (x < 0 && +Math.abs(x).toFixed(dec) !== 0 ? "−$" : "$") + s;
  }
  function mills(n, d) { return (+n || 0).toFixed(d == null ? 2 : d); }
  function pct(x, d) { return (100 * x).toFixed(d == null ? 1 : d) + "%"; }

  // en-US parse of a dollar entry: digits, thousands commas, $, one dot, a k or m suffix. Mirrors the old estimator.
  var MIN_VALUE = 1000, MAX_VALUE = 100000000;
  function parseValue(str, what) {
    var noun = what || "a value";
    var t = String(str == null ? "" : str).replace(/[$\s]/g, "");
    if (!t) return { ok: false, msg: "Enter " + noun };
    var m = t.match(/^([0-9,]*\.?[0-9]*)([kKmM]?)$/);
    if (!m || !/[0-9]/.test(m[1])) return { ok: false, msg: "Enter " + noun + " in dollars, like 250,000" };
    var ns = m[1];
    if (ns.indexOf(",") >= 0 && !/^[0-9]{1,3}(,[0-9]{3})+(\.[0-9]*)?$/.test(ns)) return { ok: false, msg: "Check the commas in that value" };
    var n = parseFloat(ns.replace(/,/g, ""));
    if (m[2]) n *= /k/i.test(m[2]) ? 1e3 : 1e6;
    if (!isFinite(n) || n < MIN_VALUE) return { ok: false, msg: "Enter " + noun + " of at least $1,000" };
    if (n > MAX_VALUE) return { ok: true, value: MAX_VALUE, capped: true };
    return { ok: true, value: n };
  }

  // ---- display names (ODT labels are upper-case and abbreviated; the data itself is untouched) --------------------
  var NAME_RULES = [
    [/\bPub\.? Lib\.? D(ist)?\.?(?=\s|$)/gi, "Public Library"],
    [/\bVn Wrt\b/gi, "Van Wert"],
    [/\bCol\.&/g, "Columbus & "],
    [/\b(City|Cy) Of Cols?(?=[-\/\s]|$)/gi, "City of Columbus"],
    [/\bCols\.?(?=[-\/\s]|$)|\bCol\.(?=\s|$)/g, "Columbus"],
    [/\bHam(?=\s+Twp\b)/g, "Hamilton"],
    [/\bG-M\b/g, "Groveport-Madison"],
    [/\bGport\b/gi, "Groveport"],
    [/\bHill?rd\b|\bHilrd\b/gi, "Hilliard"],
    [/\bCsd\b/gi, "City Schools"],
    [/\bLsd\b/gi, "Local Schools"],
    [/\bEvsd\b/gi, "Exempted Village Schools"],
    [/\bJvsd\b/gi, "Career Center"],
    [/\bTwp\.?(?=\s|$|\)|-|\/)/gi, "Township"],
    [/\bExc\.?(?=\s|$)/gi, "except"],
    [/\s+Corp\b/gi, ""],
    [/\bBd Of\b/gi, "Board of"],
    [/\bMrdd\b/gi, "Developmental Disabilities"],
    [/\bCty\b|\bCo\.(?=\)|\s|$)/g, "County"],
    [/\bCtr\b|\bCntr\b/gi, "Center"],
    [/\bHts\b/gi, "Heights"],
    [/\bJnt\b|\bJt\b/gi, "Joint"],
    [/\bDist\.?(?=\s|$)/gi, "District"],
    [/\bFd\b/gi, "Fire District"],
    [/\bSd\b|\bS\.D\.?/gi, "School District"],
    [/\bFmr\b/gi, "Former"], [/\bMh\b/gi, "Mental Health"], [/\bDept\.?/gi, "Department"],
    [/\bLib\b/gi, "Library"], [/\bPub\b/gi, "Public"], [/\bAmb\b/gi, "Ambulance"], [/\bVil\b/gi, "Village"],
    [/\bCo\b(?!\.)/g, "County"], [/\bRec\b/gi, "Recreation"], [/\bJfd\b/gi, "Joint Fire District"],
    [/\bVfd\b/gi, "Volunteer Fire Department"], [/\bLk\b/gi, "Lake"], [/\bFt\b/gi, "Fort"], [/\bPk\b/gi, "Park"],
    [/\bMem\b/gi, "Memorial"], [/\bSch\b/gi, "School"],
    [/\bDist\.?$/gi, "District"],
    [/\s+D$/g, " District"]
  ];
  function pretty(name) {
    var n = String(name == null ? "" : name).replace(/\s+/g, " ").trim();
    n = n.replace(/[-\s]*Rc\s*[0-9.]+\s*$/i, "");
    NAME_RULES.forEach(function (r) { n = n.replace(r[0], r[1]); });
    n = n.replace(/\bexcept (.+?) C$/, "except $1 City").replace(/\s+/g, " ").trim();
    return n.replace(/(.)\b(Of|And|The)\b/g, function (m, pre, w) { return pre + w.toLowerCase(); });
  }

  var KEEP_UPPER = { adamh: 1, ems: 1, rc: 1, ii: 1, iii: 1, iv: 1, tv: 1, hvac: 1, dd: 1, odot: 1, cat: 1, usa: 1, ohio: 0 };
  var SMALL = { and: 1, of: 1, the: 1, for: 1, on: 1, to: 1, in: 1, a: 1, an: 1, or: 1 };
  // "FIRE & E.M.S." -> "Fire & EMS"; "BOND ($59,200,000)" keeps its dollars; "PERM. IMPR.(RC 5705.217-6.75)" -> "Permanent Improvement (RC 5705.217-6.75)"
  function levyTitle(name) {
    var s = String(name == null ? "" : name).replace(/\s+/g, " ").trim().toLowerCase();
    s = s.replace(/\be\.m\.s\.?/g, "ems").replace(/\bperm\.?(?=\s|$)/g, "permanent").replace(/\bimpr\.?(?=\s|\(|$)/g, "improvement")
      .replace(/\bmrdd\b/g, "developmental disabilities").replace(/\bmh\b/g, "mental health")
      .replace(/\)\(/g, ") (").replace(/([a-z.])\(/g, "$1 (");
    var first = true;
    s = s.replace(/[a-z][a-z.']*/g, function (w, off) {
      var bare = w.replace(/[.']/g, "");
      var out;
      if (KEEP_UPPER[bare]) out = bare.toUpperCase();
      else if (SMALL[bare] && off > 0 && !first) out = w;
      else out = w.charAt(0).toUpperCase() + w.slice(1);
      first = false;
      return out;
    });
    return s;
  }

  // ---- the bundle ---------------------------------------------------------------------------------------------
  function levyRecord(B, id) {
    var l = B.levies[id], u = B.units[l[0]];
    return { id: id, unit: l[0], unitName: u[0], unitType: u[1], name: B.names[l[1]], short: l[2], year: l[3],
      purposeIdx: l[4], purpose: B.meta.purposes[l[4]], gross: l[5], c1: l[6], c2: l[7], inside: l[8] === 1, credit: l[9] === 1 };
  }
  function district(B, id) {
    if (!hasDistrict(B, id)) return null;
    var d = B.districts[id];
    var cn = null;
    for (var i = 0; i < d[1].length && cn === null; i++) { var u = B.units[B.levies[d[1][i]][0]]; if (u[1] === 1) cn = u[0].replace(/ County$/, ""); }
    return { id: id, county: id.split("-")[0], county_name: cn, name: d[0], levyIds: d[1], f_sd: d[2], m_sd: d[3], f_jvsd: d[4], m_jvsd: d[5],
      floor_sd: d[6] === 1, sd_name: d[7], fb_sd: d[8] || 0, mb_sd: d[9] || 0, fb_jvsd: d[10] || 0, mb_jvsd: d[11] || 0 };
  }
  // Own-property lookup: B.districts[id] with id from a URL must not reach Object.prototype ("__proto__", "constructor").
  function hasDistrict(B, id) { return Object.prototype.hasOwnProperty.call(B.districts, id); }
  // Sum of a district's Class I effective mills.
  function districtMills(B, id) {
    var d = B.districts[id], m = 0;
    for (var i = 0; i < d[1].length; i++) m += B.levies[d[1][i]][6];
    return m;
  }
  // The last tax year a county's TY2025 Inflation Cap Credit factor holds: its reappraisal/update year + 2
  // (R.C. 319.303(B)(1); H.B. 186 section 4(C)-(D)). null if the bundle does not carry the year.
  function iccLastYear(B, county) {
    var ru = B.meta && B.meta.icc_ru_year && B.meta.icc_ru_year[String(+county)];
    return ru ? ru + 2 : null;
  }
  // The ODT district id for a record of OH_TD.lookup[key][i] (the old estimator's map match), or null.
  function districtIdFromMatch(B, key, i) {
    var a = B.td_index && B.td_index[key];
    return a && a[i] ? a[i] : null;
  }
  // R.C. 319.303(F): a school district (or the county budget commission) cut a levy for TY2025; the rate file shows the levy before the cut.
  function schoolReduction(B, id) {
    var x = B.school_reductions && B.school_reductions[id];
    return x ? { unit: x[0], share: +x[1], zero: !!x[2] } : null;
  }

  // ---- bill math ----------------------------------------------------------------------------------------------
  // opts: { type: owner|rental|farm|commercial, value (market, for market types), taxable (farm), homestead (bool), year, asPrinted (bool) }
  function nbRate(t, yi) {
    if (t.nb === "residential") return SCHEDULE.residential_nonbusiness[yi];
    if (t.nb === "farm") return SCHEDULE.farm_nonbusiness[yi];
    return 0;
  }
  function computeBill(B, id, opts) {
    var d = district(B, id);
    if (!d) return null;
    var t = TYPES[opts.type];
    if (!t) return null;
    var yi = SCHEDULE.years.indexOf(opts.year || TAX_YEAR);
    if (yi < 0) yi = 0;
    var taxableFull = t.market ? ASSESSMENT_RATIO * (+opts.value || 0) : (+opts.taxable || 0);
    var hsOn = !!(opts.homestead && t.oo && HOMESTEAD.taxable != null);
    var exempt = hsOn ? Math.min(taxableFull, HOMESTEAD.taxable) : 0;
    var taxable = taxableFull - exempt;

    var rows = d.levyIds.map(function (lid) {
      var l = levyRecord(B, lid);
      l.mills = t.cls === "I" ? l.c1 : l.c2;
      l.tax = taxable * l.mills / 1000;
      l.gets_credits = t.cls === "I" && l.credit;
      return l;
    });
    var grossTax = 0, creditBase = 0, millsSum = 0, insideTax = 0, insideMills = 0;
    rows.forEach(function (r) {
      grossTax += r.tax; millsSum += r.mills;
      if (r.gets_credits) creditBase += r.tax;
      if (r.inside) { insideTax += r.tax; insideMills += r.mills; }
    });
    var nbR = t.cls === "I" ? nbRate(t, yi) : 0;
    var ooR = (t.cls === "I" && t.oo) ? SCHEDULE.owner_occupancy[yi] : 0;
    var nb = nbR * creditBase, oo = ooR * creditBase;

    // Inflation Cap Credit (H.B. 186), before the rollbacks, on the same base. Class I: the Class I factor on Class I school
    // mills. Class II (commercial): the business factor on Class II school mills. Not for a year past the county's
    // reappraisal/update year + 2, when the factor is "not known yet" (shown, never held flat).
    var biz = t.cls === "II";
    var fSd = biz ? d.fb_sd : d.f_sd, mSd = biz ? d.mb_sd : d.m_sd, fJv = biz ? d.fb_jvsd : d.f_jvsd, mJv = biz ? d.mb_jvsd : d.m_jvsd;
    var perSd = fSd * mSd / 1000, perJv = fJv * mJv / 1000;
    // A part whose factor rounds to 0.0% or whose dollars come to under $0.50 is dropped (it would print as "0.0% ... $0.03").
    // Mirrors compute_bill() in levy_bill.R.
    if (!(fSd >= MIN_ICC_FACTOR) || taxable * perSd < MIN_ICC_DOLLARS) perSd = 0;
    if (!(fJv >= MIN_ICC_FACTOR) || taxable * perJv < MIN_ICC_DOLLARS) perJv = 0;
    var certifiedPer = perSd + perJv;
    var lastYear = iccLastYear(B, d.county), yr = SCHEDULE.years[yi];
    var afterBill = (certifiedPer > 0 && yr === TAX_YEAR) ? (ICC_AFTER_BILL[String(+d.county)] || null) : null;   // credited after the bill
    var skip = afterBill && opts.asPrinted ? afterBill : null;   // the bill as printed: credit left out
    var unknown = !skip && certifiedPer > 0 && lastYear !== null && yr > lastYear;
    var sdApplied = unknown || skip ? 0 : taxable * perSd;
    var jvApplied = unknown || skip ? 0 : taxable * perJv;
    var iccApplied = sdApplied + jvApplied;
    var certified = taxable * certifiedPer;
    var iccFullBase = unknown || skip ? 0 : taxableFull * certifiedPer;   // the governments' credit is figured before the homestead

    var hsSaved = exempt * millsSum / 1000;   // tax on the exempted taxable value; the state reimburses it
    var net = grossTax - nb - oo - iccApplied;
    // What the governments receive for this property = the tax charged on the full value (before the homestead exemption)
    // less the Inflation Cap Credit (R.C. 319.303(A)(3) bases it on tax before 323.152). Part is what the owner pays (net);
    // the rest is what the state pays them in credits (10% non-business, 2.5% owner-occupancy, homestead).
    var collect = grossTax + hsSaved - iccFullBase;
    var statePays = collect - net;

    var purposes = {};
    rows.forEach(function (r) { purposes[r.purposeIdx] = (purposes[r.purposeIdx] || 0) + r.tax; });
    var purposeList = Object.keys(purposes).map(function (k) { return { idx: +k, name: B.meta.purposes[+k], tax: purposes[k] }; })
      .sort(function (a, b) { return b.tax - a.tax; });

    return {
      district: d, type: opts.type, cls: t.cls, year: SCHEDULE.years[yi], taxableFull: taxableFull, taxable: taxable,
      homestead: { on: hsOn, exempt: exempt, saved: hsSaved, market_exempt: hsOn ? exempt / ASSESSMENT_RATIO : 0 },
      rows: rows, grossTax: grossTax, millsSum: millsSum, creditBase: creditBase,
      nbRate: nbR, ooRate: ooR, nb: nb, oo: oo,
      icc: { sd: sdApplied, jvsd: jvApplied, certified: certified, applied: iccApplied, afterBill: afterBill ? afterBill.note : null,
        skipped: skip ? certified : 0, unknown: unknown, lastYear: lastYear, business: biz,
        fSd: fSd, fJv: fJv, certSd: taxable * perSd, certJv: taxable * perJv, fullBase: iccFullBase },
      net: net, collect: collect, statePays: statePays,
      inside: { tax: insideTax, mills: insideMills }, voted: { tax: grossTax - insideTax, mills: millsSum - insideMills },
      purposes: purposeList, groups: groupRows(rows)
    };
  }

  // Levies grouped by government in the order county, school district, career center, township, city or village, special.
  function groupRows(rows) {
    var by = {}, order = [];
    rows.forEach(function (r) {
      if (!by[r.unit]) { by[r.unit] = { unit: r.unit, name: r.unitName, type: r.unitType, rows: [], tax: 0, mills: 0 }; order.push(r.unit); }
      var g = by[r.unit]; g.rows.push(r); g.tax += r.tax; g.mills += r.mills;
    });
    var groups = order.map(function (u) { return by[u]; });
    groups.forEach(function (g) {
      g.rows.sort(function (a, b) { return (b.inside - a.inside) || (b.tax - a.tax) || String(a.year).localeCompare(String(b.year)); });
    });
    groups.sort(function (a, b) { return (a.type - b.type) || (b.tax - a.tax); });
    return groups;
  }

  // The 2026-29 panel: the same levies at TY2025 rates, with the credit percentages for each year.
  function schedule(B, id, opts) {
    return SCHEDULE.years.map(function (y) {
      var o = {}; for (var k in opts) o[k] = opts[k];
      o.year = y;
      var b = computeBill(B, id, o);
      return { year: y, bill: b, pay: b.net, nb: b.nb, oo: b.oo, nbRate: b.nbRate, ooRate: b.ooRate, icc: b.icc.applied, iccUnknown: b.icc.unknown,
        collect: b.collect, gross: b.grossTax };
    });
  }

  // Fallback for a spot with no district match (about 3% of map spots): each government's overlay rate, flat credit share.
  // opts as computeBill. units: [{ name, type (1-6), c1, c2 (optional) }]. Not a levy-by-levy bill.
  // Commercial uses Class II rates (c2) where a government has one; where it does not, the home (Class I) rate stands in
  // and the government is listed in homeRates. The homestead exemption comes off the taxable value (owner-occupied homes).
  function approxBill(units, opts) {
    var t = TYPES[opts.type];
    if (!t) return null;
    var full = t.market ? ASSESSMENT_RATIO * (+opts.value || 0) : (+opts.taxable || 0);
    var hsOn = !!(opts.homestead && t.oo && HOMESTEAD.taxable != null);
    var exempt = hsOn ? Math.min(full, HOMESTEAD.taxable) : 0;
    var taxable = full - exempt, homeRates = [];
    var rows = units.map(function (u) {
      var m = u.c1;
      if (t.cls === "II") { if (u.c2 != null && u.c2 > 0) m = u.c2; else homeRates.push(u.name); }
      return { name: u.name, type: u.type, mills: m, tax: taxable * m / 1000 };
    });
    var gross = rows.reduce(function (s, r) { return s + r.tax; }, 0);
    var share = t.cls === "I" ? 0.10 : 0;   // roughly the state credits across a whole bill, as the old estimator did
    var millsSum = rows.reduce(function (s, r) { return s + r.mills; }, 0);
    var hsSaved = exempt * millsSum / 1000;
    var net = gross * (1 - share);
    return { rows: rows, taxable: taxable, taxableFull: full, grossTax: gross, millsSum: millsSum, creditShare: share, net: net,
      collect: gross + hsSaved, homestead: { on: hsOn, exempt: exempt, saved: hsSaved }, homeRates: homeRates, cls: t.cls, type: opts.type };
  }

  root.LEVYE = {
    TAX_YEAR: TAX_YEAR, ASSESSMENT_RATIO: ASSESSMENT_RATIO, MIN_ICC_FACTOR: MIN_ICC_FACTOR, MIN_ICC_DOLLARS: MIN_ICC_DOLLARS, ICC_AFTER_BILL: ICC_AFTER_BILL, HOMESTEAD: HOMESTEAD,
    SCHEDULE: SCHEDULE, TYPES: TYPES,
    usd: usd, mills: mills, pct: pct, parseValue: parseValue, pretty: pretty, levyTitle: levyTitle,
    levyRecord: levyRecord, district: district, hasDistrict: hasDistrict, districtMills: districtMills, iccLastYear: iccLastYear, districtIdFromMatch: districtIdFromMatch, schoolReduction: schoolReduction,
    computeBill: computeBill, groupRows: groupRows, schedule: schedule, approxBill: approxBill
  };
})(typeof window !== "undefined" ? window : this);
