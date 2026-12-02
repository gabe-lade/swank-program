// cauv_engine.js -- calculation logic for farmland_taxes.html ("Farmland taxes in Ohio", the CAUV explainer).
//
// Pure functions, no DOM, so node can test them (06_writing/tools/cauv-explainer/tests/). The page passes in the
// four data bundles built by 02_code/7e-tool-cauv-export.R:
//   C = window.OH_CAUV_COUNTIES   county CAUV acres, values, farm tax, table years (TY2025)
//   S = window.OH_CAUV_SOILS      ODT's per-soil table, table years 2023-2026
//   F = window.OH_CAUV_FORMULA    formula inputs by table year, worked soils, PI summary, default farm
//   D = window.OH_CAUV_DISTRICTS  taxing-district Class I rates and rollback shares (TY2025)
// Every number the page shows comes from those bundles or from the two small hand-entered objects below
// (RULES and TAX_RULES), each value with its citation. Mirrors 02_code/functions/cauv_formula.R: the
// tax arithmetic is cauv_land_tax() / cauv_farm_value(); the worked-soil arithmetic is cauv_net_return()
// and cauv_cropland_value(). Plan: 09_quality_reports/plans/2026-11-23_cauv-explainer.md (Phase 2).
// Step 4's provision explorer reads a fifth bundle, P = window.OH_CAUV_PROVISIONS (cauv_tax_provisions.js).
// Last modified: 2026-11-30 (review fixes: tax-weighted county credit share, iccFor year rule first, R.C. 319.303(F)
// note, district ties, symbol reader: $ amounts, thousands, percents, header rows, unmatched acres, mix use, picks).
(function (root, factory) {
  var E = factory();
  if (typeof module === "object" && module.exports) module.exports = E;
  else root.CAUVE = E;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---- hand-entered statutory facts (not in the data bundles) ------------------------------------------------
  // Sources: 01_background/source_notes/cauv_explainer_sources.md; ODT Bulletin 26 (rev. 2025-10) in
  // 03_data-raw/external/odt_cauv/bulletin26_cauv_rev2025-10.pdf.
  var RULES = {
    min_acres: 10,               // R.C. 5713.30(A)(1); Bulletin 26: 10 or more acres devoted exclusively to commercial ag use
    // R.C. 5713.30(A)(2); Bulletin 26 ("Slow-Growing Agriculture"): under 10 acres, an average yearly gross income of
    // $2,500 over the three prior years, "or there is evidence of anticipated gross income of that amount"
    min_gross_usd: 2500,
    years_farmed: 3,             // R.C. 5713.30(A)(1); Bulletin 26: in commercial ag use the three years before applying
    recoupment_years: 3,         // R.C. 5713.34: recoupment of the tax savings of the three preceding years
    homesite_acres: 1,           // OAC 5703-25-34(I): one acre for each residence valued as a homesite at market
    credit_cutoff: "late 2013",  // R.C. 319.302(A)(4): qualifying levies approved before September 29, 2013
    credit_cutoff_date: "September 29, 2013",
    // EXP26 section J: "land used for conservation practices is eligible if it comprises 25% or less of the
    // landowner's total CAUV land" (land in a federal retirement or conservation program has no such limit).
    conservation_practice_max_share: 0.25,
    // A sanity cap on each acre input (not a legal limit): the largest county has well under 400,000 CAUV acres.
    max_acres_per_use: 100000
  };

  // ---- hand-entered provision facts for step 4 ("Other tax provisions") ------------------------------------
  // ODT, Ohio Tax Expenditure Report (TER), FY2026-2027 (03_data-raw/external/odt_tax_data/Tax_Expenditure_Report/
  // tax_expenditure_report_fy2026_2027.pdf). `fy` = the current edition's General Revenue Fund revenue forgone,
  // $ millions (the page tests check it against the data bundle cauv_tax_provisions.js, built from every edition by
  // 02_code/1v2-ter-ag-provisions-by-edition.R). Item numbers are ODT's. Rows the data bundles fill (CAUV, the
  // rollback) carry `from: "data"`. The machinery row has no dollar figure (the state publishes none).
  // `scope`: "farm" (farm-specific) | "business" (also other businesses) | "home" (also homeowners).
  // `rule` is the provision's one name, used in the drop-down, the heading and the table (browser review 2026-11-29:
// one name per provision everywhere). `applies` / `appliesShort` override the scope line where the scope alone misleads.
// `who` paraphrases the TER's description (or the statute cited in the comment); `law` is the statute; `source`
  // is where the figure comes from. `chart`: "ter" (estimates by edition), "cauv", "rollback", or none.
  // `sales: true` adds the FY2026 sales-and-use-tax context chart.
  var TAX_RULES = [
    // TER 1.07: "Sales where the purpose of the purchaser is to use or consume the thing transferred primarily in
    // producing personal property for sale by farming ... are exempt."
    { id: "ag_inputs", scope: "farm", chart: "ter", sales: true, rule: "Sales tax: items used or consumed in farming",
      does: "Qualifying items used or consumed directly in producing farm products for sale are exempt from sales and use tax. Not every purchase by a farm qualifies.",
      who: "A buyer whose purpose is to use or consume the item primarily in producing farm products for sale (farming, agriculture, horticulture or floriculture).",
      fy: { 2026: 432.7, 2027: 430.7 }, law: "R.C. 5739.02(B)(42)(n)", source: "ODT Tax Expenditure Report FY2026-27, item 1.07" },   // TER p. 29
    // TER 1.09: "Sales and installation of agricultural land tile and erection or installation of portable grain bins are exempt."
    { id: "tile_bins", scope: "farm", chart: "ter", sales: true, rule: "Sales tax: farm drainage tile, grain bins",
      does: "Buying and installing farm drainage tile, and putting up portable grain bins, are exempt from sales tax.",
      who: "The exemption follows the items: agricultural land tile and its installation, and putting up or installing portable grain bins.",
      fy: { 2026: 2.2, 2027: 2.2 }, law: "R.C. 5739.02(B)(30), (31)", source: "ODT Tax Expenditure Report FY2026-27, item 1.09" },
    // TER 1.12: "Tangible personal property purchased by persons engaged in the preparation of eggs for sale and used or
    // consumed directly in such preparation, including property used for cleaning, packaging, handling, and transportation
    // equipment (except motor vehicles licensed to operate on public highways) is exempt." (TER p. 32)
    { id: "eggs", scope: "farm", chart: "ter", sales: true, rule: "Sales tax: equipment for preparing eggs",
      does: "Property used or consumed directly in preparing eggs for sale, such as cleaning, packaging and handling equipment, is exempt from sales tax. Vehicles licensed for public highways are not.",
      who: "People engaged in preparing eggs for sale.",
      fy: { 2026: 6.3, 2027: 6.5 }, law: "R.C. 5739.02(B)(24)", source: "ODT Tax Expenditure Report FY2026-27, item 1.12" },
    // TER 1.61: sales to farmers "of property for use in the production of property, which is for use in the
    // production of property for sale"
    { id: "use_on_use", scope: "farm", chart: "ter", sales: true, rule: "Sales tax: farm “use on use” property",
      does: "Property sold to a farmer is exempt only if it is used to make other property that the farm then uses to produce farm products for sale. Both steps must hold.",
      who: "People engaged in farming, agriculture, horticulture or floriculture.",
      fy: { 2026: 1.1, 2027: 1.2 }, law: "R.C. 5739.02(B)(17)", source: "ODT Tax Expenditure Report FY2026-27, item 1.61" },
    // TER 4.08: "Receipts from the sale of agricultural commodities are excluded from taxable gross receipts of licensed
    // agricultural grain handlers."
    { id: "cat_handlers", scope: "farm", chart: "ter", rule: "Commercial activity tax: grain handlers",
      does: "Licensed grain handlers leave receipts from selling farm commodities out of the commercial activity tax.",
      who: "Licensed agricultural commodity handlers, on their receipts from selling agricultural commodities.",
      fy: { 2026: 2.5, 2027: 2.7 }, law: "R.C. 5751.01(F)(2)(ii)", source: "ODT Tax Expenditure Report FY2026-27, item 4.08" },
    // Cites checked on codes.ohio.gov 2026-11-27: 5747.77(A) credits certificates under 901.61(D) (sale or rental of
    // assets; seven-year carryforward); 5747.77(B) credits certificates under 901.61(E) (management program; three
    // years). Both "nonrefundable" (5747.77; TER 2.31, 2.32).
    { id: "bf_mgmt", scope: "farm", chart: "ter", rule: "Income tax: beginning farmer management credit",
      does: "A nonrefundable income-tax credit for the cost of a certified financial management program, for beginning farmers certified by the Ohio Department of Agriculture, subject to program requirements.",
      who: "Beginning farmers certified by the Ohio Department of Agriculture who complete a certified financial management program.",
      fy: { 2026: 1.9, 2027: 1.9 }, law: "R.C. 901.61(E), 5747.77(B)", source: "ODT Tax Expenditure Report FY2026-27, item 2.31" },
    { id: "bf_assets", scope: "farm", chart: "ter", rule: "Income tax: beginning farmer asset credit",
      does: "A nonrefundable income-tax credit for owners who sell or rent land, equipment or other farm assets to a certified beginning farmer, subject to program requirements.",
      who: "Owners of farm assets who sell or rent them to a certified beginning farmer.",
      fy: { 2026: 2.8, 2027: 3.0 }, law: "R.C. 901.61(D), 5747.77(A)", source: "ODT Tax Expenditure Report FY2026-27, item 2.32" },
    // Agriculture is excluded from "business" for the tangible personal property tax (R.C. 5701.08), so farm
    // machinery was never on those rolls; on-farm grain sat outside it too (R.C. Ch. 5737). The tax on general
    // business equipment and inventory was phased out in 2005-2009 (H.B. 66); public utilities still pay.
    // Sources: 06_writing/newsletter/draft_why-ohio-doesnt-tax-business-equipment.md (source notes block).
    { id: "tpp_equipment", scope: "business", rule: "Not taxed: farm machinery and stored grain",
      does: "Ohio's tax on business personal property has long excluded agriculture: the law defines a business for this tax as any enterprise except agriculture, so farm machinery and grain stored on the farm are not taxed. Most other businesses stopped paying the tax on equipment and inventory when it was phased out in 2005–2009; public utilities still pay it.",
      who: "Farms generally: agriculture is outside the definition of a business for this tax.",
      applies: "Agriculture is outside this tax by law. Most other businesses no longer pay it either, since the 2005–2009 phase-out; public utilities still do.",
      appliesShort: "Agriculture outside the tax by law; most other businesses no longer pay it",
      text: "No state estimate is published.", none: "The state publishes no estimate.",
      law: "R.C. 5701.08", source: "R.C. 5701.08" },
    { id: "cauv", scope: "farm", from: "data", chart: "cauv", rule: "CAUV: farmland valued at its farming value",
      does: "Enrolled farmland is taxed on its value in farming, not its market value.",
      who: "Land that meets the CAUV rules in step 2: farmed commercially for the three years before applying, on enough acres or with enough farm income, and renewed every year.",
      law: "R.C. 5713.30-.31", source: "ODT CAUV value by taxing district, tax year 2025; ODT PD-32 and CAUV hearing decks for earlier years" },
    // TER, "Property Tax Exemption Reimbursement by the GRF": the state reimburses local governments for the credit.
    { id: "rollback", scope: "home", from: "data", chart: "rollback", rule: "Rollback on farmland",
      does: "The state pays part of the tax on farmland: 10% of the tax from qualifying levies. Farmland keeps this credit under the 2026 law changes.",   // R.C. 319.302(C) as amended by HB 96 / HB 186: the farming credit stays at 10% (source note, item a)
      who: "Owners of farm property, on the tax from qualifying levies. Homeowners have a similar credit.",
      law: "R.C. 319.302", source: "ODT Abstract of the Tax Duplicate (line 24, agricultural column), tax years 2018 to 2025" },
    { id: "home_credits", scope: "home", rule: "Homeowner credits on the farm home",
      does: "An owner-occupied farm home and up to one acre can qualify for the homeowner credits (the owner-occupancy credit and the homestead exemption). The 2026 law changes altered these credits; ask your county auditor.",
      who: "Owners who live in the farm home, as for any other homeowner.",
      text: "Not estimated separately for farm homes", none: "The state publishes no estimate for farm homes.",
      law: "R.C. 323.152(B) (owner-occupancy credit); R.C. 323.151-323.157 (homestead exemption)", source: "ODT Tax Expenditure Report FY2026-27, property tax section (items 10.06 and 10.07 cover all homes, not farm homes alone)" },   // TER items 10.06 (R.C. 323.152(B)) and 10.07 (R.C. 323.151-323.157)
    // R.C. 5735.14(A): any use "other than the operation of motor vehicles upon highways"; refunds are paid from the
    // tax refund fund (R.C. 5703.052). The motor fuel tax is not a GRF tax (TER, criteria), so it is not in the TER.
    { id: "fuel_refund", scope: "business", rule: "Motor fuel tax refund for off-highway use",
      does: "Fuel tax paid on fuel used off public highways can be refunded, for any such use: farm tractors, stationary engines and others.",
      who: "Anyone who pays the tax on fuel used off public highways.",
      text: "No published estimate. The motor fuel tax is not a General Revenue Fund tax.", none: "The state publishes no estimate. The motor fuel tax is not a General Revenue Fund tax, so it is not in the Tax Expenditure Report.",
      law: "R.C. 5735.14", source: "R.C. 5735.14" }
  ];

  var CROPS = ["corn", "soybeans", "wheat"];
  var USES = ["crop", "wood", "past", "cons"];

  // ---- numbers and formatting --------------------------------------------------------------------------------
  // Excel-style rounding (half away from zero), as cauv_round() in R: ODT builds its tables in Excel.
  function cauvRound(x, unit) { unit = unit || 1; return (x < 0 ? -1 : 1) * Math.floor(Math.abs(x) / unit + 0.5) * unit; }
  function commas(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function fixed(n, dp) {
    var r = cauvRound(Math.abs(n), Math.pow(10, -dp));   // round half away from zero before toFixed
    var parts = r.toFixed(dp).split(".");
    return (n < 0 && r !== 0 ? "-" : "") + commas(parts[0]) + (parts[1] ? "." + parts[1] : "");
  }
  function usd(n, dp) { if (n == null || !isFinite(n)) return "—"; dp = dp == null ? 0 : dp; var s = fixed(n, dp); return s.charAt(0) === "-" ? "-$" + s.slice(1) : "$" + s; }
  function usdBig(n) {
    if (n == null || !isFinite(n)) return "—";
    if (Math.abs(n) >= 1e9) return "$" + fixed(n / 1e9, 2) + " billion";
    if (Math.abs(n) >= 1e6) return "$" + fixed(n / 1e6, 1) + " million";
    return usd(n, 0);
  }
  function usdMillions(m) { return "$" + fixed(m, 1) + " million"; }
  function pct(share, dp) { return fixed(share * 100, dp == null ? 1 : dp) + "%"; }
  function num(n, dp) { return fixed(n, dp || 0); }

  // ---- counties ---------------------------------------------------------------------------------------------
  function county(C, name) {
    if (!name) return null;
    var k = String(name).toLowerCase();
    for (var i = 0; i < C.counties.length; i++) {
      var c = C.counties[i];
      if (c.name.toLowerCase() === k || c.fips === name) return c;
    }
    return null;
  }
  // County effective rate and rollback share from the dollar totals (not the rounded rate_mills field), so the
  // estimate matches the R reference (05_output/audit/cauv_default_farm.csv) to the cent. A county that failed the
  // rate check in 1u (flag_rate: Warren, Hamilton in TY2025) uses rate_mills, its districts' value-weighted rate.
  function countyRate(c) {
    return { mills: c.flag_rate ? c.rate_mills : c.ag_net_charged_usd / c.ag_taxable_usd * 1000, rollback: 1 - c.ag_owner_paid_usd / c.ag_net_charged_usd };
  }
  // measure: "cauv" (per enrolled acre) | "farm" (per acre of land in farms, Census of Agriculture 2022)
  // amount: "owner" (after the state's rollback, 10% of qualifying levies; farm-home credits are not subtracted) | "gross" (net charged, before the rollback)
  function countyMeasure(c, measure, amount) {
    if (measure === "farm") return amount === "gross" ? c.net_per_farm_acre : c.owner_paid_per_farm_acre;
    return amount === "gross" ? c.net_per_cauv_acre : c.owner_paid_per_cauv_acre;
  }
  function countyLandOnly(c, amount) { return amount === "gross" ? c.land_tax_net_per_acre : c.land_tax_owner_paid_per_acre; }
  function tableYear(c, ty) { return +ty === 2026 ? c.table_year_ty2026 : c.table_year_ty2025; }

  // Counties that reappraise or update their values in a tax year (their table year equals it).
  function reappraisalCount(C, ty) { return C.counties.filter(function (c) { return tableYear(c, ty) === +ty; }).length; }
  // Acres as typed: whole numbers without decimals, fractions to two places at most (12.5, not 13).
  function acresText(n) { n = +n || 0; var r = Math.round(n * 100) / 100; return fixed(r, r % 1 === 0 ? 0 : (Math.round(r * 10) / 10 === r ? 1 : 2)); }

  // Statewide totals. The market value of enrolled land is not in the county bundle as built on 2026-11-27; it is
  // read if a later build adds it (statewide_ty2025 in the formula bundle, or market_taxable_usd by county).
  function statewide(C, F) {
    var t = { acres: 0, cauv_taxable: 0, net: 0, owner: 0, ag_taxable: 0, market_taxable: 0, market_n: 0, rb_min: Infinity, rb_max: -Infinity, largest: null };
    C.counties.forEach(function (c) {
      t.acres += c.cauv_acres; t.cauv_taxable += c.cauv_taxable_usd; t.net += c.ag_net_charged_usd; t.owner += c.ag_owner_paid_usd; t.ag_taxable += c.ag_taxable_usd;
      if (c.market_taxable_usd != null) { t.market_taxable += c.market_taxable_usd; t.market_n++; }
      t.rb_min = Math.min(t.rb_min, c.rollback_share); t.rb_max = Math.max(t.rb_max, c.rollback_share);
      if (!t.largest || c.cauv_acres > t.largest.cauv_acres) t.largest = c;
    });
    var ar = F.assessment_ratio;
    var sw = F.statewide_ty2025;
    var market = sw && sw.market_taxable_usd != null ? sw.market_taxable_usd : (t.market_n === C.counties.length ? t.market_taxable : null);
    return {
      tax_year: C.meta.tax_year, acres: t.acres, cauv_taxable: t.cauv_taxable, cauv_100: t.cauv_taxable / ar,
      market_taxable: market, market_100: market == null ? null : market / ar, ratio: market == null ? null : t.cauv_taxable / market,
      net: t.net, owner: t.owner, rollback: t.net - t.owner, rollback_share: 1 - t.owner / t.net,
      rate_mills: t.net / t.ag_taxable * 1000, rb_min: t.rb_min, rb_max: t.rb_max, largest: t.largest
    };
  }

  // ---- soils ------------------------------------------------------------------------------------------------
  var KEYS = ["series", "texture", "slope", "erosion", "drainage"];
  function decodeSoil(S, i) {
    var r = S.rows[i], o = {};
    KEYS.forEach(function (k, j) { o[k] = r[j] == null ? null : S.dict[k][r[j]]; });
    return o;
  }
  // A field not yet chosen (undefined) never matches; a field ODT leaves blank (null) is "".
  function soilKey(o) { return KEYS.map(function (k) { return o[k] === undefined ? "\u0000" : o[k] === null ? "" : String(o[k]); }).join("|"); }
  function soilIndex(S) {
    var byKey = {}, bySeries = {}, series = [];
    for (var i = 0; i < S.rows.length; i++) {
      var o = decodeSoil(S, i);
      byKey[soilKey(o)] = i;
      if (!bySeries[o.series]) { bySeries[o.series] = []; series.push(o.series); }
      bySeries[o.series].push(i);
    }
    series.sort();
    return { byKey: byKey, bySeries: bySeries, series: series };
  }
  function findSoil(S, IX, o) { var i = IX.byKey[soilKey(o)]; return i == null ? -1 : i; }
  function searchSeries(IX, q, limit) {
    q = String(q || "").trim().toUpperCase(); limit = limit || 20;
    if (!q) return [];
    var starts = [], has = [];
    IX.series.forEach(function (s) { var p = s.indexOf(q); if (p === 0) starts.push(s); else if (p > 0) has.push(s); });
    return starts.concat(has).slice(0, limit);
  }
  // The choices left for each field once the earlier ones are fixed (series -> texture -> slope -> erosion -> drainage).
  function soilChoices(S, IX, o) {
    var rows = (IX.bySeries[String(o.series || "").toUpperCase()] || []).map(function (i) { return decodeSoil(S, i); });
    var out = {};
    KEYS.slice(1).forEach(function (k, j) {
      var prior = KEYS.slice(1, j + 1);
      var keep = rows.filter(function (r) { return prior.every(function (p) { return o[p] === undefined || r[p] === (o[p] === "" ? null : o[p]); }); });
      var vals = [];
      keep.forEach(function (r) { if (vals.indexOf(r[k]) < 0) vals.push(r[k]); });
      out[k] = vals;
    });
    return out;
  }
  // Fill in any field that has a single choice left, and drop choices that are no longer valid.
  function completeSoil(S, IX, o) {
    var x = { series: String(o.series || "").toUpperCase() };
    for (var j = 1; j < KEYS.length; j++) {
      var k = KEYS[j], ch = soilChoices(S, IX, x)[k];
      var want = o[k] === "" ? null : o[k];
      if (want !== undefined && ch.indexOf(want) >= 0) x[k] = want;
      else if (ch.length === 1) x[k] = ch[0];
      else { for (var m = j; m < KEYS.length; m++) x[KEYS[m]] = undefined; break; }
    }
    return x;
  }
  function soilValue(S, i, year) { var v = S.values[String(year)]; return { cropland: v.cropland[i], woodland: v.woodland[i] }; }
  function lowestCropland(S, year) { return Math.min.apply(null, S.values[String(year)].cropland); }
  function lowestWoodland(S, year) { return Math.min.apply(null, S.values[String(year)].woodland); }
  // Conservation land: "The lowest CAUV value of all soil types" (EXP26 section J; Bulletin 26: "the lowest per acre
  // rate of $230 an acre"), i.e. the lowest value in either column of the table.
  function lowestValue(S, year) { return Math.min(lowestCropland(S, year), lowestWoodland(S, year)); }
  function highestWoodland(S, year) { return Math.max.apply(null, S.values[String(year)].woodland); }
  // What the soil table's codes mean, only where an ODT source spells them out (codes with no sourced meaning stay
  // bare on the page). Texture: EXP26 sample calculation ("Millgrove, Silt Loam" is the table's MILLGROVE SIL).
  // Erosion: Bulletin 26 p. 6 ("assumed to be slight, or S in the CAUV Table"; "M ... is moderate"; "SE ... is
  // severe"). Drainage: EXP26 section G ("Excessively drained, well drained, moderately well drained, (E, W, MW)";
  // "Somewhat poorly drained, poorly drained, very poorly drained, saturated (SWP, P, VP)").
  // Bare texture codes other than SIL: the USDA-NRCS standard texture abbreviations (Soil Survey Manual / National
  // Soil Survey Handbook), added at the browser review 2026-11-29. Codes with a rock-fragment modifier (GR-L, CN-SIL,
  // FLV-SIC, ...) and the table's IL and SOILS stay as ODT prints them.
  var SOIL_CODES = {
    texture: { SIL: "silt loam", C: "clay", CL: "clay loam", SIC: "silty clay", SICL: "silty clay loam", L: "loam", SL: "sandy loam",
      FSL: "fine sandy loam", VFSL: "very fine sandy loam", COSL: "coarse sandy loam", SCL: "sandy clay loam", LS: "loamy sand",
      LFS: "loamy fine sand", LCOS: "loamy coarse sand", S: "sand", FS: "fine sand" },
    erosion: { S: "slight", M: "moderate", SE: "severe" },
    drainage: { E: "excessively drained", W: "well drained", MW: "moderately well drained", SWP: "somewhat poorly drained", P: "poorly drained", VP: "very poorly drained" }
  };
  function soilCodeLabel(field, code) {
    if (code == null || code === "") return "Not stated";
    var m = SOIL_CODES[field] && SOIL_CODES[field][code];
    return m ? code + ": " + m : String(code);
  }
  // ODT's own wording of a soil: series, texture, slope, erosion, drainage.
  function soilLabel(o) {
    return [o.series, o.texture, o.slope ? o.slope + "%" : null, o.erosion ? "erosion " + o.erosion : null, o.drainage ? "drainage " + o.drainage : null]
      .filter(function (x) { return x; }).join(", ");
  }

  // Shares are percents that must add up to 100.
  function validateShares(soils) {
    var total = 0, bad = false;
    soils.forEach(function (s) { var v = +s.share; if (!isFinite(v) || v < 0 || s.share === "" || s.share == null) bad = true; else total += v; });
    total = Math.round(total * 100) / 100;
    if (!soils.length) return { ok: false, total: 0, code: "none", message: "Add at least one soil." };
    if (bad) return { ok: false, total: total, code: "bad", message: "Each soil needs a share from 0 to 100." };
    if (Math.abs(total - 100) > 0.01) {
      return { ok: false, total: total, code: total > 100 ? "over" : "under",
        message: "Shares add up to " + fixed(total, total % 1 ? 1 : 0) + "%; they need to total 100%." };
    }
    return { ok: true, total: total, code: "ok", message: "" };
  }

  // ---- soil map symbols from an auditor's CAUV list -----------------------------------------------------------
  // Y = window.OH_CAUV_SOIL_SYMBOLS (data/cauv_soil_symbols.js, loaded only when the reader opens the symbol box),
  // built by 02_code/1u2-cauv-soil-symbols.R from USDA NRCS soil surveys (SSURGO, Soil Data Access). by_county[fips]
  // [symbol] = [status, row ids into S.rows, map-unit name, reason (non-exact only)]. Symbols are per county survey.
  // Plan: 09_quality_reports/plans/2026-11-30_cauv-soil-symbol-lookup.md.
  var SYMBOLS = { file: "data/cauv_soil_symbols.js", pulled: "2026-11-30" };   // pull date checked against Y.meta by the tests
  // Land-type words an auditor's CAUV table may carry beside a symbol (CROP, WOOD, ...). A word that is also one of
  // the county's symbols ("W" is Water in some surveys) counts as the symbol only when the line has no other symbol.
  var LAND_TYPES = [
    [/^(crop|crops|cropland|tillable|till|cr|c)$/i, "crop"],
    [/^(wood|woods|woodland|wooded|forest|wd|w)$/i, "wood"],
    [/^(pasture|past|pastureland|pp|p)$/i, "past"],
    [/^(cons|conc|conservation|crp)$/i, "cons"],
    // not farmland: an auditor list may carry right-of-way, water and other rows beside the CAUV soils (Fairfield
    // "NONAG R.O.W", Athens "O OTHER", "WA WATER"; parcel checks 2026-11-30). They stay out of the mix and the acres.
    [/^(nonag|non-ag|nonagricultural|non-agricultural|other|water|row|r\.o\.w\.?|r\/w|homesite|road|roads)$/i, "none"]
  ];
  function landTypeOf(t) { for (var i = 0; i < LAND_TYPES.length; i++) if (LAND_TYPES[i][0].test(t)) return LAND_TYPES[i][1]; return null; }
  // The county's symbols, with a case-blind fallback where only one symbol fits (auditors print "AMB2" for "AmB2").
  function symbolIndex(Y, fips) {
    var by = Y && Y.by_county && Y.by_county[fips], lower = {};
    if (!by) return null;
    Object.keys(by).forEach(function (k) { var l = k.toLowerCase(); lower[l] = lower[l] === undefined ? k : null; });
    return { by: by, lower: lower };
  }
  function lookupSymbol(ix, t) {
    if (Object.prototype.hasOwnProperty.call(ix.by, t)) return t;
    var k = ix.lower[String(t).toLowerCase()];
    return k || null;
  }
  // A symbol joined to the soil name ("ENB-ELDEAN L", "WS-WS": Darke County's list) is the part before the hyphen.
  function symbolIn(ix, t) {
    return lookupSymbol(ix, t) || (/^[A-Za-z][A-Za-z0-9]*-/.test(t) ? lookupSymbol(ix, t.split("-")[0]) : null);
  }
  // An older survey's symbol that the current survey writes with one more character (Athens: the auditor's OMU1C,
  // CHG1A, MEL1A are Omu1C1, Chg1AF, Mel1AF in the current survey; parcel check 2026-11-30). Returns the current
  // symbols that start with it, case-blind, or [] (3+ characters only, so a short symbol cannot match widely).
  function legacySymbols(ix, t) {
    t = String(t).split("-")[0].toLowerCase();
    if (t.length < 3) return [];
    return Object.keys(ix.by).filter(function (k) { return k.length === t.length + 1 && k.toLowerCase().indexOf(t) === 0; });
  }
  var NUM_RE = /^(\d+(\.\d*)?|\.\d+)$/;
  var THOUSANDS_RE = /^\d{1,3}(,\d{3})+(\.\d+)?$/;          // 1,234.567: one number, not two
  var PCT_WORD = /^(%|percent|pct)$/i;
  var HEADER_WORD = /^(acres?|soils?|symbols?|map|unit|type|land|use|value|values|total|totals|cauv|rate|class|description|name)$/i;
  // One line -> tokens { t, num } where num is the number a token stands for, or null. "$" amounts, numbers marked
  // as percents ("6%", "6 percent", "2 to 6 percent") and the like are kept as tokens with num null, so they are
  // never read as acres.
  function lineTokens(line) {
    var raw = [];
    line.split(/[\s;|]+/).forEach(function (t) {
      if (t === "") return;
      var c = t.replace(/^["'(\[]+|["')\]:]+$/g, "");
      if (THOUSANDS_RE.test(c.replace(/^\$/, "").replace(/%$/, ""))) raw.push(c);
      else c.split(",").forEach(function (x) { x = x.replace(/^["'(\[]+|["')\]:]+$/g, ""); if (x !== "") raw.push(x); });
    });
    var toks = raw.map(function (t) {
      var money = /^\$/.test(t), pctMark = /%$/.test(t), bare = t.replace(/^\$/, "").replace(/%$/, "").replace(/,/g, "");
      return { t: t, num: !money && !pctMark && NUM_RE.test(bare) ? +bare : null, money: money || (/^\$/.test(t) && bare === "") };
    });
    toks.forEach(function (x, i) {
      if (x.t === "$" && toks[i + 1]) toks[i + 1].num = null;                     // "$ 1,690"
      if (x.num != null && toks[i + 1] && PCT_WORD.test(toks[i + 1].t)) {
        x.num = null;                                                             // "6 percent", "6 %"
        if (i >= 2 && /^(to|-)$/i.test(toks[i - 1].t)) toks[i - 2].num = null;    // "2 to 6 percent"
      }
    });
    return toks;
  }
  // A header row: names the acres column and holds no number. Cells split on tabs, or on runs of 2+ spaces.
  function cellsOf(line) { return /\t| {2,}/.test(line) ? line.split(/\t| {2,}/).map(function (x) { return x.trim(); }) : null; }
  // Read the reader's list: one soil per line, a map symbol and its acres in any order, optionally a land type, other
  // columns (values, totals) ignored. A header row with an "Acres" column sets where the acres are on every line;
  // without one, the acres are the first number after the symbol (else before it), and a line with more than one
  // such number is marked `check` (check the acres). Returns { items, ignored, known } where each item is
  // { line, text, typed, symbol, acres, use, status, ids, name, reason, check, others } (status "x" = symbol not in
  // this survey) and ignored lists every line not read as a soil: { line, text, why }.
  function readSymbolList(Y, fips, text) {
    var ix = symbolIndex(Y, fips), items = [], ignored = [], acresCol = -1;
    String(text || "").split(/\r?\n/).forEach(function (line, n) {
      if (!line.trim()) return;
      var toks = lineTokens(line);
      var cand = [];
      if (ix) toks.forEach(function (x, i) { if (x.num == null && !x.money) { var s = symbolIn(ix, x.t); if (s) cand.push({ i: i, s: s, word: !!landTypeOf(x.t) || HEADER_WORD.test(x.t) }); } });
      var pick = cand.filter(function (c) { return !c.word; })[0] || null;
      if (!pick && cand.length && !toks.some(function (x) { return HEADER_WORD.test(x.t) && !lookupSymbol(ix, x.t); })) pick = cand[0];
      var at = pick ? pick.i : -1;
      // a header row: an "Acres" cell and no number; it sets the acres column for the lines below
      var cells = cellsOf(line);
      if (!pick && toks.some(function (x) { return /^acres?$/i.test(x.t); }) && !toks.some(function (x) { return x.num != null; })) {
        // a cell that is just "Acres" wins over one that mentions acres ("Value per acre")
        if (cells) { cells.forEach(function (c, j) { if (/^acres?$/i.test(c) && acresCol < 0) acresCol = j; });
          if (acresCol < 0) cells.forEach(function (c, j) { if (/\bacres\b/i.test(c) && !/\bper\b/i.test(c) && acresCol < 0) acresCol = j; }); }
        ignored.push({ line: n + 1, text: line.trim(), why: "header" });
        return;
      }
      if (!pick) {
        // no known symbol: a symbol-like token next to a number is a symbol this survey does not have
        var hasNum = toks.some(function (x) { return x.num != null; });
        toks.forEach(function (x, i) { if (at < 0 && hasNum && x.num == null && !x.money && /^[A-Za-z][A-Za-z0-9]{0,7}(-[A-Za-z].*)?$/.test(x.t) && /[A-Z]/.test(x.t) && !landTypeOf(x.t) && !HEADER_WORD.test(x.t)) at = i; });
        // a line that is only a not-farmland word and acres ("NONAG R.O.W 0.792") is read so its acres stay out
        if (at < 0 && hasNum) toks.forEach(function (x, i) { if (at < 0 && landTypeOf(x.t) === "none") at = i; });
        if (at < 0) { ignored.push({ line: n + 1, text: line.trim(), why: hasNum ? "no map symbol" : "no map symbol or acres" }); return; }
      }
      var acres = NaN, check = false, others = [];
      var fromCol = acresCol >= 0 && cells && cells.length > acresCol ? cells[acresCol].replace(/,/g, "") : null;
      if (fromCol != null && NUM_RE.test(fromCol)) acres = +fromCol;
      else {
        var after = [], before = [];
        toks.forEach(function (x, i) { if (x.num != null) (i > at ? after : before).push(x.num); });
        var all = after.concat(before.reverse());
        if (all.length) acres = all[0];
        if (all.length > 1) { check = true; others = all.slice(1); }
      }
      var use = null;
      toks.forEach(function (x, i) { if (i !== at && use === null) { var u = landTypeOf(x.t); if (u !== "none") use = u; } });
      var notFarm = toks.filter(function (x) { return landTypeOf(x.t) === "none"; })[0];
      var rec = pick ? ix.by[pick.s] : null, symbol = pick ? pick.s : toks[at].t, via = null;
      if (!rec && ix && !notFarm) {
        // not in the current survey: try an older survey's form of a current symbol
        var old = legacySymbols(ix, toks[at].t);
        if (old.length) {
          var ids = [], names = [], st1 = null;
          old.forEach(function (k) { var r = ix.by[k]; r[1].forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); }); names.push(r[2]); st1 = st1 === null ? r[0] : st1 === r[0] ? st1 : "m"; });
          if (old.length > 1 && ids.length > 1) st1 = "m";
          rec = [st1, ids, names.join("; "), old.length === 1 ? ix.by[old[0]][3] || "" : ""];
          symbol = old.join(" or "); via = old;
        }
      }
      var item = { line: n + 1, text: line.trim(), typed: toks[at].t, symbol: symbol, acres: acres, use: use,
        status: rec ? rec[0] : "x", ids: rec ? rec[1].slice() : [], name: rec ? rec[2] : null, reason: rec && rec[3] ? rec[3] : "",
        check: check, others: others };
      if (via) item.via = via;
      // a not-farmland word on the line wins: the row is left out whatever its symbol
      if (notFarm) { item.status = "n"; item.ids = []; item.name = "marked " + notFarm.t + " on the list"; item.reason = ""; }
      items.push(item);
    });
    return { items: items, ignored: ignored, known: !!ix, acresColumn: acresCol };
  }
  function round4(x) { return Math.round(x * 1e4) / 1e4; }
  var USE_ORDER = ["crop", "wood", "past", "cons"];
  // The soil mix from a read list. The calculator applies one mix to every use, so the mix comes from one land use:
  // cropland when the list has any cropland line (lines with no land type count as cropland when others carry one);
  // else the first of woodland, pasture or conservation that has lines (mixUse says which). Lines that are not
  // farmland (status "n": water, pits, urban land and the like) never enter the mix or the acres. Lines for the same
  // symbol are added up. `picks` maps symbol -> chosen row id where a symbol has several candidate rows; until a pick,
  // the first candidate is used and the soil carries `pick: true` (needs your pick). Shares are percents of the
  // matched acres in the mix's use, to four decimals, the largest taking the rounding remainder so they total 100.
  // Acres that could not be matched (not found, no row in the state's table) are reported in `unmatched`: the estimate
  // values them at the average of the matched soils, since shares are of the matched acres.
  function symbolSoils(S, list, picks) {
    picks = picks || {};
    var items = list.items, typed = items.some(function (x) { return x.use; });
    var useOf = function (x) { return x.use || "crop"; };
    var farm = items.filter(function (x) { return x.status !== "n"; });
    var nonFarm = items.filter(function (x) { return x.status === "n"; });
    var byUse = { crop: 0, wood: 0, past: 0, cons: 0 };
    farm.forEach(function (x) { if (x.acres > 0) byUse[useOf(x)] += x.acres; });
    var has = {}; farm.forEach(function (x) { if (x.acres > 0) has[useOf(x)] = true; });
    var mixUse = USE_ORDER.filter(function (u) { return has[u]; })[0] || "crop";
    var untypedAsCrop = typed ? farm.filter(function (x) { return !x.use; }).length : 0;
    var groups = [], seen = {};
    farm.forEach(function (x) {
      if (useOf(x) !== mixUse) return;
      var g = seen[x.symbol];
      if (!g) { g = seen[x.symbol] = { symbol: x.symbol, item: x, acres: 0 }; groups.push(g); }
      if (x.acres > 0) g.acres += x.acres;
    });
    var valued = groups.filter(function (g) { return g.item.ids.length && g.acres > 0; });
    var skipped = groups.filter(function (g) { return !(g.item.ids.length && g.acres > 0); });
    var total = valued.reduce(function (t, g) { return t + g.acres; }, 0);
    var unAcres = skipped.reduce(function (t, g) { return t + g.acres; }, 0);
    var soils = valued.map(function (g) {
      var picked = g.item.ids.indexOf(+picks[g.symbol]) >= 0;
      var id = picked ? +picks[g.symbol] : g.item.ids[0], o = decodeSoil(S, id);
      var s = { series: o.series, texture: o.texture, slope: o.slope, erosion: o.erosion, drainage: o.drainage, share: round4(g.acres / total * 100), sym: g.symbol, id: id };
      if (g.item.ids.length > 1 && !picked) s.pick = true;
      return s;
    });
    if (soils.length) {
      var sum = soils.reduce(function (t, s) { return t + s.share; }, 0), big = 0;
      soils.forEach(function (s, i) { if (s.share > soils[big].share) big = i; });
      soils[big].share = round4(soils[big].share + 100 - sum);
    }
    return { soils: soils, total: total, typed: typed, byUse: byUse, groups: groups, skipped: skipped, mixUse: mixUse, untypedAsCrop: untypedAsCrop,
      nonFarm: nonFarm, needsPick: soils.filter(function (s) { return s.pick; }).map(function (s) { return s.sym; }),
      unmatched: { acres: unAcres, share: total + unAcres > 0 ? unAcres / (total + unAcres) : 0 } };
  }
  // The plain sentence for acres the list could not match (null when there are none).
  function unmatchedText(res) {
    if (!res || !(res.unmatched.acres > 0) || !res.soils.length) return null;
    var a = Math.round(res.unmatched.acres * 1000) / 1000;
    return fixed(a, a % 1 === 0 ? 0 : Math.min(3, String(a).split(".")[1].length)) + " acres (" + pct(res.unmatched.share, 1) + ") of the list could not be matched; the estimate values them at the average of the matched soils. Pick those soils by name for a better estimate.";
  }
  function maxTableSlope(S) {
    return S.dict.slope.reduce(function (m, s) { var p = /^(\d+)-(\d+)$/.exec(s || ""); return p ? Math.max(m, +p[2]) : m; }, 0);
  }
  function titleWord(s) { return String(s || "").toLowerCase().replace(/(^|[\s\-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  // The matcher's reason, in plain words (one clause per thing relaxed).
  function symbolReasonText(S, reason) {
    var top = maxTableSlope(S), out = [];
    String(reason || "").split("; ").forEach(function (p) {
      var m;
      if (!p || /^\d+ ODT rows remain$/.test(p) || p === "first-named part is not a farm soil" || p === "soil part shown") return;
      if ((m = /^slope (\d+)-(\d+)( \(component\))? -> ODT (.+)$/.exec(p))) {
        out.push(+m[2] > top
          ? "the state's table stops at " + top + "% slope, so this soil's " + m[1] + "-" + m[2] + "% slopes use its " + m[4] + "% row"
          : "the survey's " + m[1] + "-" + m[2] + "% slope is not in the state's table for this soil; the nearest is " + m[4] + "%");
      // our approximations, not ODT's or the auditor's method (review 2026-11-30)
      } else if (p === "complex valued at first-named soil") out.push("a mix of soils (a complex); this page values it at its first-named soil, and your auditor may value it differently");
      else if ((m = /^complex valued at (.+) \(first-named soil not in ODT\)$/.exec(p))) out.push("a mix of soils (a complex); this page values it at " + titleWord(m[1]) + ", the first of its soils in the state's table, and your auditor may value it differently");
      else if (p === "miscellaneous part dropped") out.push("part of this map unit is urban land, rock or similar; this page values it at its soil part, and your auditor may value it differently");
      else if ((m = /^series not in ODT table: (.+)$/.exec(p))) out.push("the series " + titleWord(m[1]) + " is not in it");
      else if (p === "miscellaneous area, no soil series") out.push("no soil series is named");
      else if ((m = /^texture (\S+) stated, ODT row has no texture$/.exec(p))) out.push("the state's table has no " + soilCodeLabel("texture", m[1]) + " row for this soil, only one with no texture; that row is used");
      else if ((m = /^texture (\S+) not in ODT for this soil$/.exec(p))) out.push("the state's table has no " + soilCodeLabel("texture", m[1]) + " row for this soil; the nearest texture is used");
      else if ((m = /^erosion (\S+) not in ODT for this soil$/.exec(p))) out.push("the state's table has no row with " + soilCodeLabel("erosion", m[1]).replace(/^\S+: /, "") + " erosion for this soil; the nearest is used");
      else if (p === "some map-unit phases have no ODT label") out.push("the state's table has no separate row for this soil's phase (such as flooding or substratum); its general row is used");
      else if (p === "ODT has no label without phases the map unit lacks") out.push("the state's table lists this soil only with a phase the survey does not name");
      else if ((m = /^erosion\/slope conflict: (\S+) only at ODT (\S+), (\S+) only at erosion (\S+)$/.exec(p))) out.push("the state's table has this erosion only at " + m[2] + "% slope, and this slope only at other erosion");
      else out.push(p);
    });
    return out.join("; ");
  }
  // Plain-words status for one read line. `picked`: the reader has picked a row for a symbol with several.
  function symbolStatusText(S, x, countyName, picked) {
    var why = symbolReasonText(S, x.reason);
    if (x.via) return "Not in " + countyName + " County\u2019s current soil survey; read as " + x.via.join(" or ") + ", the current survey\u2019s symbol" + (x.via.length > 1 ? "s" : "") + " that start" + (x.via.length > 1 ? "" : "s") + " with it. " + symbolStatusText(S, { status: x.status, reason: x.reason, ids: x.ids, name: x.name }, countyName, picked);
    if (x.status === "x") return "Not found in " + countyName + " County's soil survey. It may be from an older soil survey; pick the soil by name below.";
    if (x.status === "e") return "Exact match.";
    if (x.status === "c") return "Closest row: " + why + ".";
    if (x.status === "m") return (x.ids.length === 2 ? "Two" : String(x.ids.length)) + " possible rows; " + (picked ? "you picked one" : "needs your pick") + (why ? " (" + why + ")" : "") + ".";
    if (x.status === "u") return "The state's soil table has no row for this soil" + (why ? " (" + why + ")" : "") + ". Ask the auditor which row it uses, or pick the soil by name below.";
    // "n": water, pits, urban land and similar first in the name: never in the soil mix or the acres
    return "Not farmland (" + x.name + "); left out.";
  }

  // ---- productivity-index slider (ODT's value-by-PI summary table) -------------------------------------------
  function piBand(pi) {
    pi = +pi;
    if (pi < 50) return "0-49";
    if (pi >= 100) return "100+";
    var lo = Math.floor(pi / 10) * 10;
    return lo + "-" + (lo + 9);
  }
  // ODT values soils with a productivity index of 55 or less at the cropland minimum (EXP26 section B.1: "Soil map
  // units with a productivity index of 55 or less are assumed to be most profitably used as pasture; ... a minimum
  // value of $350 is used for these soils"). So a rating at or under floors.low_pi_max shows the minimum, not the
  // band average; `floor` says so.
  // The slider's choices: ODT's published bands, with 50-59 split at the minimum rule (55 or less). The summary
  // table does not split the band, so 56-59 shows the whole 50-59 band's figures.
  var PI_CHOICES = [[0, 49], [50, 55], [56, 59], [60, 69], [70, 79], [80, 89], [90, 99], [100, null]];
  function piChoice(pi) {
    pi = +pi;
    for (var i = PI_CHOICES.length - 1; i >= 0; i--) if (pi >= PI_CHOICES[i][0]) return PI_CHOICES[i];
    return PI_CHOICES[0];
  }
  function piChoiceLabel(c) { return c[1] == null ? c[0] + "+" : c[0] + "-" + c[1]; }
  function piValue(F, year, pi) {
    var band = piBand(pi), rows = F.pi_summary[String(year)] || [], ty = F.table_years[String(year)];
    var r = rows.filter(function (x) { return x.pi_band === band; })[0];
    if (!r) return null;
    var out = { band: band, avg: r.cropland_value_avg, low: r.cropland_value_low, high: r.cropland_value_high, n: r.n_units, floor: false };
    if (ty && +pi <= ty.floors.low_pi_max) { out.avg = ty.floors.cropland; out.floor = true; out.low_pi_max = ty.floors.low_pi_max; }
    out.label = piChoiceLabel(piChoice(pi));
    out.split = out.label !== band;   // a choice narrower than ODT's band (50-55, 56-59)
    return out;
  }
  // Woodland under the slider: the soil table holds no rating, so use the table itself where it settles the question
  // (every woodland value at the floor, as in the 2024-2026 tables) and otherwise ODT's woodland rule (cropland value
  // less the clearing cost, floored), with no drainage cost, an upper end (exp2023 p. 4, section G).
  function piWoodland(S, F, year, cropVal) {
    var ty = F.table_years[String(year)], floor = ty.floors.woodland;
    if (highestWoodland(S, year) <= floor) return { value: floor, rule: "floor" };
    return { value: Math.max(floor, cauvRound(cropVal - ty.woodland_conversion.clearing, 10)), rule: "clearing" };
  }

  // ---- ODT's formula, for the worked example (mirrors cauv_net_return() / cauv_cropland_value()) --------------
  function workedSoil(F, sample) {
    var inp = F.table_years[String(sample.table_year)];
    var crops = CROPS.map(function (k) {
      var adj = cauvRound(sample.yield_1984[k] * inp.yield_factor[k]);
      var gross = adj * inp.price[k];
      var above = adj - inp.base_yield[k];
      var cost = inp.base_cost[k] + above * inp.added_cost[k];
      var net = gross - cost;
      return { crop: k, adjusted_yield: adj, price: inp.price[k], gross: gross, cost: cost, net: net, rotation: inp.rotation[k], rotational: net * inp.rotation[k] };
    });
    var total = crops.reduce(function (a, c) { return a + c.rotational; }, 0);
    var cap = inp.cap_rate.published_cap_rate;
    var unrounded = total / cap;
    var value = Math.max(inp.floors.cropland, cauvRound(unrounded, 10));
    if (sample.pi != null && sample.pi <= inp.floors.low_pi_max) value = inp.floors.cropland;
    return { crops: crops, total: total, cap_rate: cap, unrounded: unrounded, value: value };
  }
  function sampleFor(F, year, seriesWord) {
    return F.sample_calculations.filter(function (s) { return s.table_year === +year && s.soil.toUpperCase().indexOf(seriesWord) === 0; })[0] || null;
  }

  // ---- taxing districts --------------------------------------------------------------------------------------
  function district(D, id) {
    var r = D && D.districts[id];
    return r ? { id: id, name: r[0], mills: r[1], rollback: r[2], cauv_acres: r[3], icc: +r[4] || 0, school_mills: +r[5] || 0,
      icc_sd: +r[6] || 0, mills_sd: +r[7] || 0, icc_jvsd: +r[8] || 0, mills_jvsd: +r[9] || 0 } : null;
  }

  // ---- H.B. 186 Inflation Cap Credit (R.C. 319.303), tax year 2025 ---------------------------------------------
  // d.icc / c.icc_share = the credit as a share of the tax after reduction factors (before the rollback): ODT's
  // certified school district and JVSD credit factors x those units' Class I mills / all Class I mills (1u section
  // V-B); the county share weights its districts by their tax on CAUV land, sum(V x r x s) / sum(V x r), so share x
  // the county tax = the expected credit dollars (review 2026-11-30). The rollback and the credit are both
  // figured on that same tax (R.C. 319.302(C); R.C. 319.303(A)(3)), so neither changes the other.
  // Timing: a county's factor holds for its reappraisal/update year and the next two (R.C. 319.303(B)(1)); for
  // tax year 2025, counties last reappraised or updated in 2023 get it that year only, 2024 counties in 2025-26
  // (H.B. 186 Section 4(C)-(D)). So in 2026 it applies only where the latest reappraisal/update was 2024 or 2025.
  // Returns { share, status }: status "applied", "none" (no factor) or "unknown" (2023 county, tax year 2026).
  // The tax-year rule comes first: in tax year 2026 a 2023-group county's credit is refigured, so it is "unknown"
  // even where its 2025 share is zero (review 2026-11-30).
  function iccFor(C, c, rate, ty) {
    var base = C.meta.tax_year;
    if (+ty !== base && !(c.table_year_ty2025 >= base - 1)) return { share: 0, status: "unknown" };
    var share = rate.basis === "district" ? (rate.district ? rate.district.icc : 0) : (+c.icc_share || 0);
    if (!(share > 0)) return { share: 0, status: "none" };
    return { share: share, status: "applied", afterBill: !!ICC_AFTER_BILL[String(+c.number)] && +ty === base };
  }
  // Counties that applied the tax year 2025 credit after the bills went out. Franklin: the Auditor's office (2026-12-02)
  // says it was credited after the second-half bills, toward the first-half 2026 bill or against any balance due, which is
  // why the TY2025 bills checked in Hilliard, Obetz and Groveport match without it. Mirrors ICC_AFTER_BILL in levy_engine.js.
  var ICC_AFTER_BILL = { "25": true };
  // The credit as a share of the district's school (school district + JVSD) taxes combined.
  function iccSchoolShare(d) { return d && d.icc > 0 && d.school_mills > 0 ? d.icc * d.mills / d.school_mills : 0; }
  // The table row's wording: each unit's own factor is the credit's share of that unit's tax.
  function iccPartsText(d) {
    if (!d) return "";
    var p = [];
    if (d.icc_sd > 0 && d.mills_sd > 0) p.push(pct(d.icc_sd, 1) + " of the school district tax");
    if (d.icc_jvsd > 0 && d.mills_jvsd > 0) p.push(pct(d.icc_jvsd, 1) + " of the career center tax");
    return p.join(" and ") + (p.length ? " in this district" : "");
  }
  // R.C. 319.303(F): a school district (or the county budget commission) that cut a levy for tax year 2025. ODT's
  // rate file shows the levy before the cut, so the tax here runs high by about `share` of the tax before the rollback;
  // the credit factor already reflects the cut (1u section V-B). Returns null elsewhere.
  function schoolReduction(D, id) { var x = D && D.school_reductions && D.school_reductions[id]; return x ? { unit: x[0], share: +x[1], zero: !!x[2] } : null; }
  // Note for step 3 and the printed summary, or null where no credit applies.
  function iccNote(D, C, r, nextTy) {
    if (!r || !r.ok || !r.county || !r.iccStatus) return null;
    var c = r.county, cur = nextTy - 1, onBill = r.iccAfterBill
      ? c.name + " County applied the " + cur + " credit after the second-half " + cur + " bills went out: as a credit on the first-half " + nextTy + " bill if the " + cur + " taxes were paid in full, or against any balance still due. So the " + cur + " bill itself does not show it."
      : "On a real bill the whole " + cur + " credit appears on the second-half payment.";
    // R.C. 319.303(A)(1)(a)(i), (A)(1)(d): Class I land other than a pond or lake, taxed by the district in the tax
    // year of the immediately preceding reappraisal or triennial update.
    var assume = " The estimate assumes the land qualifies: it is not a pond or lake, and the school district taxed it in the tax year of the county's immediately preceding reappraisal or update.";
    var red = r.rate.basis === "district" ? schoolReduction(D, r.rate.district.id) : null;
    var redText = red ? " " + red.unit + " (or the county budget commission) cut a school levy for tax year " + cur + ", and the state's rate file we use shows the levy before the cut. A real " + cur + " bill's tax is likely about " +
      pct(red.share, 1) + " lower than the tax before the rollback here. State law lowers the credit by the amount of the cut" + (red.zero ? ", which takes the school district's credit to zero" : "; the credit shown already reflects that") + " (R.C. 319.303(F))." : "";
    if (r.iccStatus === "unknown")
      return { status: "unknown", text: c.name + " County reappraises or updates values in " + nextTy + ", when the Inflation Cap Credit (H.B. 186) on school taxes is figured again. The " + nextTy + " credit is not known yet, so this estimate leaves it out." + redText };
    if (r.iccStatus !== "applied") return red ? { status: "reduction", text: redText.slice(1) } : null;
    var keep = +r.ty === nextTy ? " The law keeps " + c.name + " County's " + cur + " credit factors for tax year " + nextTy + ", but a factor can change if the school district or the county budget commission cuts a levy (R.C. 319.303(F))." : "";
    if (r.rate.basis === "district")
      return { status: "applied", text: "This estimate includes the Inflation Cap Credit (H.B. 186), a state-law credit on school taxes in this taxing district." + assume + keep + " " + onBill + redText };
    var all = districtsForCounty(D, c).filter(function (x) { return x.cauv_acres > 0; }), hit = all.filter(function (x) { return x.icc > 0; });
    return { status: "applied", text: "This estimate includes the Inflation Cap Credit (H.B. 186), a state-law credit on school taxes, at " + c.name + " County's average for farmland: " +
      (hit.length === all.length ? "all " + all.length : hit.length + " of the " + all.length) + " taxing districts with enrolled farmland have it, at different sizes. Pick your taxing district for its own credit." + assume + keep + " " + onBill };
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function districtsForCounty(D, c) {
    var pre = pad2(c.number) + "-", out = [];
    Object.keys(D.districts).forEach(function (id) { if (id.indexOf(pre) === 0) out.push(district(D, id)); });
    out.sort(function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });
    return out;
  }
  function districtCountyNumber(id) { return +String(id).split("-")[0]; }

  // Point-in-polygon and the taxing-district match, as in property_tax_exact.html (geometry: authority_layers.js;
  // lookup: taxing_districts.js). Returns { key, rec } where OH_TD.lookup[key][rec] is the district.
  function inRing(x, y, r) {
    var o = false;
    for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
      var xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) o = !o;
    }
    return o;
  }
  function inPoly(pt, g) {
    var ps = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
    for (var p = 0; p < ps.length; p++) {
      var poly = ps[p];
      if (inRing(pt[0], pt[1], poly[0])) {
        var hole = false;
        for (var k = 1; k < poly.length; k++) if (inRing(pt[0], pt[1], poly[k])) { hole = true; break; }
        if (!hole) return true;
      }
    }
    return false;
  }
  function bboxOf(g) {
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    (function s(x) { if (typeof x[0] === "number") { b[0] = Math.min(b[0], x[0]); b[1] = Math.min(b[1], x[1]); b[2] = Math.max(b[2], x[0]); b[3] = Math.max(b[3], x[1]); } else x.forEach(s); })(g.coordinates);
    return b;
  }
  // The geometry spells out "Saint Marys" and "Mount Vernon"; the district file abbreviates (ST MARYS, MT VERNON).
  function normName(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim()
      .replace(/\bSAINT\b/g, "ST").replace(/\bMOUNT\b/g, "MT");
  }
  function findFeature(store, pt) {
    for (var i = 0; i < store.length; i++) {
      var f = store[i], b = f.bbox || (f.bbox = bboxOf(f.geometry));
      if (pt[0] < b[0] || pt[0] > b[2] || pt[1] < b[1] || pt[1] > b[3]) continue;
      if (inPoly(pt, f.geometry)) return f.properties;
    }
    return null;
  }
  // D (the district bundle) is needed to settle ties: see below.
  function matchTaxDistrict(A, TD, lon, lat, D) {
    var pt = [lon, lat];
    var co = findFeature(A.counties, pt), sd = findFeature(A.school_districts, pt);
    var mu = findFeature(A.municipalities, pt), tw = findFeature(A.townships, pt);
    if (!co || !sd) return { county: co ? co.name : null, key: null, rec: -1 };
    var base = TD.school_base[sd.name], key = base ? normName(co.name) + "|" + base : null;
    var cands = key ? TD.lookup[key] : null;
    if (!cands || !cands.length) return { county: co.name, key: null, rec: -1 };
    // Names compare without spaces too ("White Oak" in the geometry, WHITEOAK in the district file).
    function key2(x) { return normName(x).replace(/ /g, ""); }
    var cityN = mu ? key2(mu.name) : null, twpN = tw ? key2(tw.name) : null;
    // Inside a municipality, only that municipality's districts; outside, only districts with no municipality.
    // If none fit, the spot is ambiguous: every district for the county and school is offered, none is chosen.
    var pool = cityN ? cands.filter(function (d) { return d.city && key2(d.city) === cityN; }) : cands.filter(function (d) { return !d.city; });
    var loose = !pool.length;
    if (loose) pool = cands.slice();
    if (pool.length > 1) {
      // the township's own district; failing that, the districts that name no township (e.g. a city's main district)
      var m = twpN ? pool.filter(function (d) { return d.township && key2(d.township) === twpN; }) : [];
      if (!m.length) m = pool.filter(function (d) { return !d.township; });
      if (m.length) pool = m;
    }
    var recs = pool.map(function (d) { return cands.indexOf(d); });
    // One district, or several whose estimate is the same whichever it is: the same total Class I mills, rollback
    // share and Inflation Cap Credit share (review 2026-11-30: the rate alone is not enough). Then take the first.
    var ix = D ? tdIndex(D, key) || [] : null, sig = {};
    pool.forEach(function (d, j) {
      var dd = ix && ix[recs[j]] ? district(D, ix[recs[j]]) : null;
      sig[d.total_c1 + "|" + (dd ? dd.rollback + "|" + dd.icc : (pool.length > 1 ? "?" + j : ""))] = true;
    });
    if (!loose && (pool.length === 1 || Object.keys(sig).length === 1)) return { county: co.name, key: key, rec: recs[0], recs: recs };
    return { county: co.name, key: key, rec: -1, recs: recs, ambiguous: true };
  }
  function tdIndex(D, key) { var ix = D.td_index[key]; return typeof ix === "string" ? [ix] : ix;  }   // a bundle built before 7e kept every key an array
  function districtFromMatch(D, m) {
    if (!m || !m.key || m.rec < 0) return null;
    var ix = tdIndex(D, m.key);
    return ix && ix[m.rec] ? district(D, ix[m.rec]) : null;
  }
  // The districts an ambiguous spot could be in (distinct ids, those the rates file knows).
  function districtsFromMatch(D, m) {
    if (!m || !m.key || !m.recs) return [];
    var ix = tdIndex(D, m.key) || [], seen = {}, out = [];
    m.recs.forEach(function (r) { var id = ix[r]; if (id && !seen[id]) { seen[id] = true; var d = district(D, id); if (d) out.push(d); } });
    return out;
  }

  // ---- the farm --------------------------------------------------------------------------------------------
  // The page opens on the quick estimate (soilMode "pi", PI decision 2026-11-27). With `data`, the rating starts on
  // the band whose average cropland value (for the default county's table year) is closest to the default soil mix's
  // blended cropland value; the detailed path keeps that soil mix. Without `data`, the rating is a placeholder.
  function defaultState(F, data) {
    var d = F.default_farm.spec;
    var st = {
      county: d.county,
      acres: { crop: d.cropland_acres, wood: d.woodland_acres, past: 0, cons: 0 },
      soilMode: "pi",
      soils: d.soils.map(function (s) { return { series: s.series, texture: s.texture, slope: s.slope, erosion: s.erosion, drainage: s.drainage, share: Math.round(s.share * 100) }; }),
      pi: 75,
      rateMode: "county",
      district: null,
      ty: 2025
    };
    if (data) { var b = quickBand(data, st); if (b != null) st.pi = b; }
    return st;
  }
  // The soil-rating choice (its lower bound) whose band average is closest to the blended cropland value of st.soils.
  function quickBand(data, st) {
    var C = data.C, S = data.S, F = data.F, IX = data.IX || (data.IX = soilIndex(S));
    var c = county(C, st.county); if (!c) return null;
    var year = tableYear(c, st.ty), crop = 0, ok = (st.soils || []).length > 0;
    (st.soils || []).forEach(function (s) { var i = findSoil(S, IX, s); if (i < 0) { ok = false; return; } crop += (+s.share / 100) * soilValue(S, i, year).cropland; });
    if (!ok) return null;
    var best = null, bd = Infinity;
    PI_CHOICES.forEach(function (ch) { var v = piValue(F, year, ch[0]); if (!v) return; var dd = Math.abs(v.avg - crop); if (dd < bd) { bd = dd; best = ch[0]; } });
    return best;
  }
  function cloneState(s) { return JSON.parse(JSON.stringify(s)); }

  // The estimate: soil values -> CAUV value by use -> taxable (35%) -> tax at the rate -> rollback -> owner-paid.
  // data = { C, S, F, D, IX }. Returns { ok, issues[], ... }.
  function estimate(data, st) {
    var C = data.C, S = data.S, F = data.F, D = data.D, IX = data.IX || (data.IX = soilIndex(S));
    var out = { ok: false, issues: [] };
    var c = county(C, st.county);
    if (!c) { out.issues.push({ code: "county", message: "Pick a county." }); return out; }
    var ty = +st.ty === 2026 ? 2026 : 2025, year = tableYear(c, ty), inp = F.table_years[String(year)];
    out.county = c; out.ty = ty; out.tableYear = year;
    var a = {}, acres = 0, USE_NAME = { crop: "cropland", wood: "woodland", past: "pasture", cons: "conservation land" };
    USES.forEach(function (u) {
      var raw = st.acres && st.acres[u], v = +raw, given = raw !== "" && raw != null;
      a[u] = isFinite(v) && v > 0 ? v : 0;
      if (given && !isFinite(v)) out.issues.push({ code: "acres", use: u, message: "Enter a number of acres for " + USE_NAME[u] + "." });
      else if (given && v < 0) out.issues.push({ code: "acres", use: u, message: "Acres cannot be negative. Enter 0 or more for " + USE_NAME[u] + "." });
      else if (v > RULES.max_acres_per_use) out.issues.push({ code: "acres", use: u, message: "Enter no more than " + num(RULES.max_acres_per_use) + " acres of " + USE_NAME[u] + "." });
      acres += a[u];
    });
    out.acres = a; out.totalAcres = acres;
    if (!(acres > 0)) out.issues.push({ code: "acres0", message: "Enter at least some acres." });

    // value per acre by use
    var crop, wood, soilsOut = [];
    if (st.soilMode === "pi") {
      var pv = piValue(F, year, st.pi);
      if (!pv) { out.issues.push({ code: "pi", message: "Pick a soil rating." }); return out; }
      crop = pv.avg; var pw = piWoodland(S, F, year, crop); wood = pw.value;
      out.pi = pv; out.piWoodRule = pw.rule;
    } else {
      var sv = validateShares(st.soils || []);
      out.shares = sv;
      if (!sv.ok) out.issues.push({ code: "shares", message: sv.message });
      crop = 0; wood = 0;
      (st.soils || []).forEach(function (s, k) {
        var i = findSoil(S, IX, s);
        if (i < 0) { out.issues.push({ code: "soil", row: k, message: "Soil " + (k + 1) + " is not fully picked yet. Choose its texture, slope and erosion." }); return; }
        var v = soilValue(S, i, year), sh = +s.share / 100;
        crop += sh * v.cropland; wood += sh * v.woodland;
        soilsOut.push({ index: i, soil: decodeSoil(S, i), share: +s.share, cropland: v.cropland, woodland: v.woodland });
      });
    }
    out.soils = soilsOut;
    if (out.issues.length) return out;
    var past = inp.pasture_column === "woodland" ? wood : crop;
    var cons = lowestValue(S, year);
    out.value = { crop: crop, wood: wood, past: past, cons: cons };
    out.pastureColumn = inp.pasture_column;

    // rate
    var rate;
    if (st.rateMode === "district") {
      var d = district(D, st.district);
      if (!d) { out.issues.push({ code: "district", message: "Pick your taxing district on the map or from the list." }); return out; }
      if (districtCountyNumber(d.id) !== c.number) { out.issues.push({ code: "district", message: "That taxing district is in another county. Pick one in " + c.name + " County." }); return out; }
      rate = { mills: d.mills, rollback: d.rollback, basis: "district", district: d };
    } else {
      var cr = countyRate(c);
      rate = { mills: cr.mills, rollback: cr.rollback, basis: "county" };
    }
    out.rate = rate;

    var total = crop * a.crop + wood * a.wood + past * a.past + cons * a.cons;
    var taxable = total * F.assessment_ratio;
    var gross = taxable * rate.mills / 1000;
    var rollback = gross * rate.rollback;          // both credits on the tax after reduction factors (iccFor)
    var ic = iccFor(C, c, rate, st.ty);
    var icc = gross * ic.share;
    var net = gross - rollback - icc;
    out.totalValue = total; out.valuePerAcre = total / acres; out.taxable = taxable;
    out.gross = gross; out.rollback = rollback; out.icc = icc; out.iccShare = ic.share; out.iccStatus = ic.status; out.iccAfterBill = !!ic.afterBill; out.net = net;
    out.grossPerAcre = gross / acres; out.netPerAcre = net / acres;
    out.ok = true;
    return out;
  }

  // ---- links: state <-> query ---------------------------------------------------------------------------------
  // c=county  ac=crop,wood,past,cons  sm=list|pi (written on every link; a link with no sm= is the detailed path
  // if it has so=, as links written before 2026-11-27 always did, and otherwise the quick path)  so=soil~soil (fields joined by "." after encoding)  pi=rating
  // r=county|district  d=district id  ty=2025|2026
  // The five soil fields escape "." as %2E, so the share is everything after the fifth "." (a share such as 40.5
  // carries its own decimal point).
  function encSoil(s) { return [s.series, s.texture, s.slope, s.erosion, s.drainage].map(function (x) { return encodeURIComponent(x == null ? "" : x).replace(/\./g, "%2E").replace(/~/g, "%7E"); }).join(".") + "." + (s.share === "" || s.share == null ? "" : +s.share); }
  function decSoil(t) {
    var p = String(t || "").split(".");
    if (p.length < 6) return null;
    var f = p.slice(0, 5).map(function (x) { try { return decodeURIComponent(x.replace(/\+/g, " ")); } catch (e) { return ""; } });
    var sh = p.slice(5).join(".");
    return { series: f[0], texture: f[1] || null, slope: f[2] || null, erosion: f[3] || null, drainage: f[4] || null, share: sh === "" ? NaN : +sh };
  }
  function toQuery(st) {
    var q = ["c=" + encodeURIComponent(st.county), "ac=" + USES.map(function (u) { return +st.acres[u] || 0; }).join(","), "ty=" + st.ty];
    if (st.soilMode === "pi") q.push("sm=pi", "pi=" + (+st.pi));
    else q.push("sm=list", "so=" + st.soils.map(encSoil).join("~"));
    if (st.rateMode === "district") { q.push("r=district"); if (st.district) q.push("d=" + encodeURIComponent(st.district)); }
    return q.join("&");
  }
  // raw = true leaves the value encoded (the soil list decodes field by field, so a "." inside a series name survives).
  function param(qs, k, raw) {
    var m = new RegExp("(?:^|[?&])" + k + "=([^&]*)").exec(qs || "");
    if (!m) return null;
    if (raw) return m[1];
    try { return decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { return null; }
  }
  // Returns { state, issues[], has } where `has` says whether the link carried any farm setting at all.
  function fromQuery(data, qs) {
    var C = data.C, S = data.S, F = data.F, D = data.D, IX = data.IX || (data.IX = soilIndex(S));
    var st = defaultState(F, data), issues = [], has = false;
    var c = param(qs, "c");
    if (c != null) { has = true; var cc = county(C, c); if (cc) st.county = cc.name; else issues.push("We did not recognize the county in this link, so we used " + st.county + " County."); }
    var ac = param(qs, "ac");
    if (ac != null) {
      has = true;
      var p = ac.split(",");
      if (p.length === 4 && p.every(function (x) { return x !== "" && isFinite(+x) && +x >= 0 && +x <= RULES.max_acres_per_use; })) USES.forEach(function (u, i) { st.acres[u] = +p[i]; });
      else issues.push("The acres in this link were not valid, so we used the standard farm's acres.");
    }
    var ty = param(qs, "ty");
    if (ty != null) { has = true; if (ty === "2025" || ty === "2026") st.ty = +ty; else issues.push("We did not recognize the tax year in this link, so we used the standard year."); }
    var sm = param(qs, "sm");
    if (sm === "list") { has = true; st.soilMode = "list"; }
    else if (sm != null && sm !== "pi") { has = true; issues.push("We did not recognize the soil option in this link, so we used the quick estimate."); }
    if (sm === "pi") {
      has = true; st.soilMode = "pi";
      // sm=pi with no pi= keeps the standard rating
      var piRaw = param(qs, "pi"), pi = +piRaw;
      if (piRaw != null && piRaw !== "") { if (isFinite(pi) && pi >= 0 && pi <= 100) st.pi = Math.round(pi); else issues.push("The soil rating in this link was not valid, so we used the standard rating."); }
    }
    var so = param(qs, "so", true);
    if (so != null) {
      has = true; if (sm !== "pi") st.soilMode = "list";
      // Keep every soil that is complete and has a share; drop only the rows that are not, and say which.
      var parts = so === "" ? [] : so.split("~"), kept = [], dropped = [];
      parts.forEach(function (t, k) {
        var s = decSoil(t);
        if (s && findSoil(S, IX, s) >= 0 && isFinite(s.share) && s.share >= 0) kept.push(s); else dropped.push(k + 1);
      });
      if (kept.length) {
        st.soils = kept;
        if (dropped.length) issues.push((dropped.length === 1 ? "Soil " + dropped[0] + " in this link was" : "Soils " + dropped.join(", ") + " in this link were") +
          " not fully picked, so we left " + (dropped.length === 1 ? "it" : "them") + " out. Check that the soil shares still add up to 100%.");
      } else issues.push("This link did not include a fully picked soil, so we used the standard farm's soils.");
    }
    var r = param(qs, "r");
    if (r === "district") {
      has = true; st.rateMode = "district";
      var d = param(qs, "d");
      if (d && district(D, d)) st.district = d;
      else if (d) issues.push("We did not recognize the taxing district in this link. Pick it on the map or from the list.");
    }
    return { state: st, issues: issues, has: has };
  }

  // ---- the county table as CSV --------------------------------------------------------------------------------
  function csvCell(v) { var s = v == null ? "" : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  // The notes go after the table, each quoted as one field, so a CSV reader takes the first line as the header.
  function countyCsv(C) {
    var cols = [
      ["county", "name"], ["fips", "fips"], ["cauv_acres", "cauv_acres"], ["cauv_value_per_acre_usd", "cauv_value_per_acre"],
      ["ag_class_taxable_usd", "ag_taxable_usd"], ["cauv_taxable_usd", "cauv_taxable_usd"], ["cauv_share_of_ag_taxable", "cauv_share_of_ag_taxable"],
      ["ag_net_charged_usd", "ag_net_charged_usd"], ["ag_owner_paid_usd", "ag_owner_paid_usd"], ["rollback_share", "rollback_share"], ["ag_effective_rate_mills", "rate_mills"],
      ["tax_per_cauv_acre_before_rollback_usd", "net_per_cauv_acre"], ["tax_per_cauv_acre_owner_paid_usd", "owner_paid_per_cauv_acre"],
      ["land_only_tax_per_cauv_acre_before_rollback_usd", "land_tax_net_per_acre"], ["land_only_tax_per_cauv_acre_owner_paid_usd", "land_tax_owner_paid_per_acre"],
      ["land_in_farms_acres_2022", "land_in_farms_acres_2022"], ["tax_per_farm_acre_before_rollback_usd", "net_per_farm_acre"], ["tax_per_farm_acre_owner_paid_usd", "owner_paid_per_farm_acre"],
      ["cauv_table_year_ty2025", "table_year_ty2025"], ["cauv_table_year_ty2026", "table_year_ty2026"],
      ["flag_rate", "flag_rate"], ["flag_share", "flag_share"]
    ];
    var lines = [cols.map(function (x) { return x[0]; }).join(",")];
    C.counties.forEach(function (c) { lines.push(cols.map(function (x) { return csvCell(c[x[1]]); }).join(",")); });
    lines.push("");
    ["Notes: Farmland taxes in Ohio, farm property tax by county, tax year " + C.meta.tax_year + ".",
      "Sources: " + C.meta.sources.cauv + "; " + C.meta.sources.tax + "; " + C.meta.sources.land_in_farms + ".",
      "Tax per CAUV acre divides all agricultural-class tax (land, homes, homesites, buildings) by CAUV acres; land-only = county rate x CAUV taxable value per acre. Owner-paid = after the state's rollback (10% of the tax on qualifying levies); credits on farm homes are not subtracted. All figures are before the H.B. 186 Inflation Cap Credit, which the abstract does not include.",
      "Counties with flag_rate = TRUE use their taxing districts' value-weighted rate; flag_share = TRUE uses ODT's CAUV value report for the land share."
    ].forEach(function (t) { lines.push('"' + t.replace(/"/g, '""') + '"'); });
    return lines.join("\n") + "\n";
  }

  // Map classes: quantile breaks over the counties' values (five classes).
  function quantileBreaks(values, k) {
    var v = values.filter(function (x) { return x != null && isFinite(x); }).slice().sort(function (a, b) { return a - b; });
    var br = [];
    for (var i = 1; i < k; i++) br.push(v[Math.min(v.length - 1, Math.floor(i * v.length / k))]);
    return { min: v[0], max: v[v.length - 1], breaks: br };
  }
  function classOf(x, br) { var i = 0; while (i < br.length && x >= br[i]) i++; return i; }

  // ---- step 4: the provision explorer (charts as data; the page draws them) ----------------------------------
  // P = window.OH_CAUV_PROVISIONS (cauv_tax_provisions.js). A chart spec is
  // { kind: "line" | "bars", key, title, yTitle, xTitle, unit: "m" | "b", series: [{ label, tone: "farm" | "grey",
  //   points: [{ x, y, mark, text }] }], rows (bars), table: { head, rows }, notes[], desc }.
  // y is in the unit (millions or billions of dollars), null for a gap; mark "minimal" draws an open circle at zero.
  function rule(id) { for (var i = 0; i < TAX_RULES.length; i++) if (TAX_RULES[i].id === id) return TAX_RULES[i]; return null; }
  var EDITION_LABEL = function (e) { return "fiscal years " + String(e).replace(/^FY/, ""); };
  function terText(r) {
    if (r.usd != null) return usdMillions(r.usd / 1e6);
    if (/^minimal$/i.test(r.text || "")) return "Under $1 million (reported as minimal)";
    if (/^n\/a$/i.test(r.text || "")) return "Not yet in effect (reported as N/A)";
    return String(r.text || "—");
  }
  // The charted value for each fiscal year: the latest edition that reports it.
  function terSeries(P, id) {
    return P.ter.filter(function (r) { return r.id === id && r.chart; }).sort(function (a, b) { return a.fy - b.fy; });
  }
  function latestTer(P, id) { var s = terSeries(P, id).filter(function (r) { return r.usd != null; }); return s.length ? s[s.length - 1] : null; }
  // The default provision: the largest published estimate in the latest fiscal year shown.
  function defaultProvision(P) {
    var best = null, bv = -Infinity;
    TAX_RULES.forEach(function (t) { if (t.chart !== "ter") return; var l = latestTer(P, t.id); if (l && l.usd > bv) { bv = l.usd; best = t.id; } });
    return best || TAX_RULES[0].id;
  }
  function yearsSpan(rows, key) { var xs = rows.map(function (r) { return r[key]; }); return [Math.min.apply(null, xs), Math.max.apply(null, xs)]; }
  function terChart(P, t) {
    var rows = terSeries(P, t.id);
    if (!rows.length) return null;
    var scoped = rows.some(function (r) { return r.scope; });
    function pts(filter) {
      return rows.map(function (r) {
        var on = filter(r);
        if (!on) return { x: r.fy, y: null };
        var minimal = r.usd == null && /^minimal$/i.test(r.text || "");
        return { x: r.fy, y: r.usd != null ? r.usd / 1e6 : (minimal ? 0 : null), mark: minimal ? "minimal" : null, text: terText(r) };
      });
    }
    // the key names the fiscal years each line actually covers (browser review 2026-11-29)
    function fySpan(f) { var ys = rows.filter(f).map(function (r) { return r.fy; }); return "fiscal years " + Math.min.apply(null, ys) + " to " + Math.max.apply(null, ys); }
    var series = scoped
      ? [{ label: "Agriculture only (" + fySpan(function (r) { return !r.scope; }) + ")", tone: "farm", points: pts(function (r) { return !r.scope; }) },
         { label: "Agriculture and mining combined (" + fySpan(function (r) { return !!r.scope; }) + ")", tone: "grey", points: pts(function (r) { return !!r.scope; }) }]
      : [{ label: "The state's estimate", tone: "farm", points: pts(function () { return true; }) }];
    var span = yearsSpan(rows, "fy"), eds = [];
    rows.forEach(function (r) { if (eds.indexOf(r.edition) < 0) eds.push(r.edition); });
    var notes = ["Each fiscal year shows the estimate in the latest Tax Expenditure Report that covers it. Reports revise earlier years, so a step between reports can reflect new data or methods rather than a change in the law."];
    if (scoped) notes.push("Reports through fiscal years 2018-19 counted agriculture and mining (including oil and gas) as one item. The fiscal years 2022-23 report and later list agriculture alone, starting with " + fySpan(function (r) { return !r.scope; }).replace(/ to .*$/, "").replace("years", "year") + ". The two lines are not comparable.");
    if (rows.some(function (r) { return /^minimal$/i.test(r.text || ""); })) notes.push("An open circle at zero marks a year the report lists as minimal, under $1 million.");
    var last = latestTer(P, t.id);
    return {
      kind: "line", key: t.id, unit: "m",
      title: "The state's estimate over time",
      yTitle: "Millions of dollars, nominal (not adjusted for inflation)", xTitle: "State fiscal year (July to June)",
      series: series, notes: notes,
      desc: t.rule + ". The state's estimate by fiscal year, " + span[0] + " to " + span[1] + ", from " + eds.length + " Tax Expenditure Reports" +
        (last ? "; the latest shown is " + usdMillions(last.usd / 1e6) + " in fiscal year " + last.fy : "") + ". The table below the chart lists every value.",
      table: { caption: t.rule + ": the state's estimate by fiscal year (General Revenue Fund revenue not collected, nominal dollars).",
        head: ["Fiscal year", "Estimate", "Report", "Where"],
        rows: rows.map(function (r) { return [String(r.fy), terText(r) + (r.scope ? " (agriculture and mining)" : ""), "Tax Expenditure Report, " + EDITION_LABEL(r.edition), r.page.replace(/^TER [^,]+, /, "")]; }) }
    };
  }
  function cauvChart(P) {
    var rows = P.cauv_market.slice().sort(function (a, b) { return a.ty - b.ty; }), span = yearsSpan(rows, "ty");
    var all = []; for (var y = span[0]; y <= span[1]; y++) all.push(y);
    function pts(k) { return all.map(function (y) { var r = rows.filter(function (x) { return x.ty === y; })[0]; return { x: y, y: r ? r[k] / 1e9 : null, text: r ? usdBig(r[k]) : null }; }); }
    var last = rows[rows.length - 1];
    return {
      kind: "line", key: "cauv", unit: "b",
      title: "Taxable value of enrolled farmland at its farming value and at market value, tax years " + span[0] + " to " + span[1],
      yTitle: "Billions of dollars of taxable value (35% of full value), nominal", xTitle: "Tax year",
      series: [{ label: "Market value", tone: "grey", points: pts("market_taxable") }, { label: "CAUV value", tone: "farm", points: pts("cauv_taxable") }],
      notes: ["This is a difference in value, not tax saved; see the reading notes below for what lower farm values do to tax.",
        "Tax years with no published statewide total are left as a gap."],
      desc: "Taxable value of land enrolled in CAUV, tax years " + span[0] + " to " + span[1] + ". In tax year " + last.ty + " it was " + usdBig(last.cauv_taxable) + " at its farming value and " + usdBig(last.market_taxable) + " at market value. The table below the chart lists every value.",
      table: { caption: "Taxable value of land enrolled in CAUV, statewide. A difference in value, not tax saved.",
        head: ["Tax year", "CAUV value", "Market value", "Difference in value", "Source"],
        rows: rows.map(function (r) { return [String(r.ty), usdBig(r.cauv_taxable), usdBig(r.market_taxable), usdBig(r.market_taxable - r.cauv_taxable), r.cite]; }) }
    };
  }
  function rollbackChart(P) {
    var rows = P.rollback.slice().sort(function (a, b) { return a.ty - b.ty; }), span = yearsSpan(rows, "ty"), last = rows[rows.length - 1];
    return {
      kind: "line", key: "rollback", unit: "m",
      title: "The state's rollback payment on farm property, tax years " + span[0] + " to " + span[1],
      yTitle: "Millions of dollars, nominal", xTitle: "Tax year",
      series: [{ label: "Rollback paid by the state on farm property", tone: "farm", points: rows.map(function (r) { return { x: r.ty, y: r.usd / 1e6, text: usdBig(r.usd) }; }) }],
      notes: ["A state payment to local governments on farm property, not revenue the state forgoes."],
      desc: "The state's rollback payment on farm property, tax years " + span[0] + " to " + span[1] + "; " + usdBig(last.usd) + " in tax year " + last.ty + ". The table below the chart lists every value.",
      table: { caption: "Rollback on farm property (abstract line 24, agricultural column), statewide.",
        head: ["Tax year", "Rollback", "Share of farm tax charged"],
        rows: rows.map(function (r) { return [String(r.ty), usdBig(r.usd), pct(r.usd / r.net, 1)]; }) }
    };
  }
  // Context: every sales-and-use-tax item's FY2026 estimate, the largest `top` items, any farm item outside them,
  // and the rest summed as "All other items".
  function salesContext(P, top) {
    var num = P.sales_fy2026.filter(function (r) { return r.usd != null; }).slice().sort(function (a, b) { return b.usd - a.usd; });
    var shown = num.slice(0, top), restAll = num.slice(top);
    restAll.filter(function (r) { return r.farm; }).forEach(function (r) { shown.push(r); });
    var rest = restAll.filter(function (r) { return !r.farm; });
    var otherUsd = rest.reduce(function (a, r) { return a + r.usd; }, 0);
    var nMin = P.sales_fy2026.length - num.length;
    var bars = shown.map(function (r) { return { label: r.name + " (item " + r.item + ")", y: r.usd / 1e6, text: usdMillions(r.usd / 1e6), tone: r.farm ? "farm" : "grey", farm: r.farm }; });
    bars.push({ label: "All other items (" + rest.length + ")", y: otherUsd / 1e6, text: usdMillions(otherUsd / 1e6), tone: "grey", farm: false, other: true });
    var nFarm = P.sales_fy2026.filter(function (r) { return r.farm; }).length;
    return {
      kind: "bars", key: "sales", unit: "m",
      title: "Sales and use tax expenditures, fiscal year 2026: the " + top + " largest items and the farm items",
      yTitle: "Millions of dollars, fiscal year 2026", rows: bars,
      notes: ["Farm items are in blue and labeled \u201cFarm\u201d; the others are grey. The state's report lists " + P.sales_fy2026.length + " sales and use tax items; " + nFarm + " of them apply only to agriculture." +
        (nMin ? " " + nMin + " items listed as minimal or not applicable are not counted in “all other.”" : ""),
        "The state notes that estimates interact, so a sum of several items is not the revenue the state would collect without them."],
      desc: "Bar chart of the " + top + " largest sales and use tax expenditures in fiscal year 2026, the farm items and all other items. The table below the chart lists every bar.",
      table: { caption: "Sales and use tax expenditures, fiscal year 2026 (ODT Tax Expenditure Report FY2026-27).",
        head: ["Item", "Fiscal year 2026", "Farm item?"],
        rows: bars.map(function (b) { return [b.label, b.text, b.other ? "" : (b.farm ? "Yes" : "No")]; }) }
    };
  }
  // Everything the explorer shows for one provision.
  function provisionView(P, id, top) {
    var t = rule(id);
    if (!t) return null;
    var charts = [];
    if (t.chart === "ter") { var c = terChart(P, t); if (c) charts.push(c); }
    else if (t.chart === "cauv") charts.push(cauvChart(P));
    else if (t.chart === "rollback") charts.push(rollbackChart(P));
    if (t.sales) charts.push(salesContext(P, top));
    var scopeText = { farm: "Applies only to agriculture", business: "Also applies to other businesses", home: "Also applies to homeowners" }[t.scope] || "";
    var none = charts.length ? null : (t.none || "The state publishes no estimate.");
    return { rule: t, scope: t.applies || scopeText, charts: charts, none: none,
      source: t.source + (t.chart === "ter" ? ", and earlier editions of the report (" + P.meta.ter_editions.length + " in all)" : "") };
  }
  // Nice axis ticks from zero to at least max.
  function niceTicks(max, n) {
    if (!(max > 0)) return [0, 1];
    var raw = max / (n || 4), mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / mag;
    var step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag, out = [];
    for (var v = 0; v < max + step * 0.999; v += step) out.push(Math.round(v * 1e6) / 1e6);
    if (out[out.length - 1] < max) out.push(out[out.length - 1] + step);
    return out;
  }
  function axisLabel(v, unit) {
    var dp = Math.abs(v - Math.round(v)) > 1e-9 ? 1 : 0;
    return "$" + fixed(v, dp) + (unit === "b" ? "B" : "M");
  }

  return {
    RULES: RULES, TAX_RULES: TAX_RULES, CROPS: CROPS, USES: USES,
    cauvRound: cauvRound, usd: usd, usdBig: usdBig, usdMillions: usdMillions, pct: pct, num: num, fixed: fixed,
    county: county, countyRate: countyRate, countyMeasure: countyMeasure, countyLandOnly: countyLandOnly, tableYear: tableYear, statewide: statewide,
    decodeSoil: decodeSoil, soilIndex: soilIndex, findSoil: findSoil, searchSeries: searchSeries, soilChoices: soilChoices, completeSoil: completeSoil,
    soilValue: soilValue, lowestCropland: lowestCropland, lowestValue: lowestValue, soilLabel: soilLabel, validateShares: validateShares,
    reappraisalCount: reappraisalCount, acresText: acresText, encSoil: encSoil, decSoil: decSoil,
    piBand: piBand, piValue: piValue, piWoodland: piWoodland, workedSoil: workedSoil, sampleFor: sampleFor,
    district: district, districtsForCounty: districtsForCounty, iccNote: iccNote, iccFor: iccFor, iccSchoolShare: iccSchoolShare, iccPartsText: iccPartsText, schoolReduction: schoolReduction, inPoly: inPoly, bboxOf: bboxOf, matchTaxDistrict: matchTaxDistrict, districtFromMatch: districtFromMatch, districtsFromMatch: districtsFromMatch, normName: normName,
    PI_CHOICES: PI_CHOICES, piChoice: piChoice, piChoiceLabel: piChoiceLabel,
    defaultState: defaultState, quickBand: quickBand, SOIL_CODES: SOIL_CODES, soilCodeLabel: soilCodeLabel, cloneState: cloneState, estimate: estimate, toQuery: toQuery, fromQuery: fromQuery, param: param,
    countyCsv: countyCsv, quantileBreaks: quantileBreaks, classOf: classOf,
    SYMBOLS: SYMBOLS, readSymbolList: readSymbolList, symbolSoils: symbolSoils, unmatchedText: unmatchedText, lineTokens: lineTokens, symbolReasonText: symbolReasonText, symbolStatusText: symbolStatusText, maxTableSlope: maxTableSlope,
    terSeries: terSeries, terText: terText, latestTer: latestTer, defaultProvision: defaultProvision, provisionView: provisionView,
    salesContext: salesContext, niceTicks: niceTicks, axisLabel: axisLabel
  };
});
