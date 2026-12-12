const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/math.js");

// Expected values are hand-calculated from the formulas in the AutoHotkey
// ".math" panel (math_calculators.ahk) and ROX_calculator.ahk.

test("electrolyte ratios use the species normal Na for corrected Cl", () => {
    const dog = M.electrolyteRatios({ species: "Dog", na: 140, cl: 110, k: 4, ca: 10, phos: 5 });
    assert.equal(dog.text, "Cl:Na ratio: 0.786, corrected Cl: 116.3, Na:K ratio: 35.0, Ca:Phos ratio: 2.00, Ca x P product: 50.0");
    const cat = M.electrolyteRatios({ species: "Cat", na: 140, cl: 110 });
    assert.equal(cat.text, "Cl:Na ratio: 0.786, corrected Cl: 122.6");
});

test("electrolyte ratios skip incomplete or non-positive pairs", () => {
    assert.equal(M.electrolyteRatios({ na: 140, k: 0, ca: 10 }).text, "");
});

test("free water deficit", () => {
    assert.equal(M.freeWaterDeficit({ weight: 10, na: 160, normalNa: 148 }).text, "Free water deficit: 0.49 L (486 mL)");
    const none = M.freeWaterDeficit({ weight: 10, na: 145, normalNa: 148 });
    assert.equal(none.text, "");
    assert.equal(none.items[0].kind, "note");
    assert.equal(M.freeWaterDeficit({ weight: null, na: 160, normalNa: 148 }).items.length, 0);
});

test("sodium deficit over 24 h and in total", () => {
    const r = M.sodiumDeficit({ weight: 20, na: 120, target24h: 128, normalNa: 148 });
    assert.equal(r.text, "Na deficit to correct over 24 h: 96.0 mEq, Total Na deficit: 336.0 mmol");
    const bad = M.sodiumDeficit({ weight: 20, na: 150, target24h: 140, normalNa: 148 });
    assert.equal(bad.text, "");
    assert.equal(bad.items.filter(i => i.kind === "note").length, 2);
});

test("Adrogué–Madias change per liter and volume for a goal", () => {
    const r = M.adrogueMadias({ weight: 20, na: 120, fluid: "3% NaCl", infusateNa: 513, infusateK: 0, desiredChange: 8 });
    assert.equal(r.text, "Expected Δ Na per 1 L 3% NaCl: +30.2 mEq/L, Volume for +8 mEq/L: 0.26 L");
    const wrongWay = M.adrogueMadias({ weight: 20, na: 120, fluid: "D5W", infusateNa: 0, infusateK: 0, desiredChange: 8 });
    assert.equal(wrongWay.text, "Expected Δ Na per 1 L D5W: -9.2 mEq/L");
    assert.match(wrongWay.items[1].text, /other way/);
    const custom = M.adrogueMadias({ weight: 20, na: 120, fluid: "Custom", infusateNa: 154, infusateK: null });
    assert.equal(custom.text, "Expected Δ Na per 1 L infusate: +2.6 mEq/L");
});

test("A–a gradient", () => {
    const r = M.aaGradient({ fio2Percent: 21, patm: 760, r: 0.8, paco2: 40, pao2: 90 });
    assert.equal(r.text, "PAO₂: 99.7 mmHg, A–a gradient: 9.7 mmHg");
    assert.equal(M.aaGradient({ fio2Percent: 150, patm: 760, r: 0.8, paco2: 40 }).items[0].kind, "note");
});

test("bicarbonate supplementation by both methods", () => {
    const r = M.bicarbonate({ weight: 20, baseExcess: -12, hco3: 12, targetHco3: 18 });
    assert.equal(r.text, "HCO₃ deficit (BE method): 72.0 mEq (72.0 mL 8.4% NaHCO₃), HCO₃ dose (variable distribution): 67.6 mEq (67.6 mL 8.4% NaHCO₃)");
    assert.equal(M.bicarbonate({ weight: 20, baseExcess: 2 }).text, "");
});

test("Fencl corrections and unmeasured anions (canine)", () => {
    const r = M.fencl({ sbe: -15, na: 158, cl: 120, phos: 6, lactate: 4, albumin: 2.5 });
    assert.ok(Math.abs(r.effects.na - 2.5) < 1e-9, "hypernatremia is alkalinizing (+0.25 per mmol/L)");
    assert.ok(Math.abs(r.effects.cl - (111 - 120 * 148 / 158)) < 1e-9);
    assert.ok(Math.abs(r.effects.phos - (0.58 * (3.95 - 6))) < 1e-9);
    assert.equal(r.effects.lactate, -4);
    assert.ok(Math.abs(r.effects.albumin - 4.625) < 1e-9);
    assert.equal(r.formatted.total, "0.53");
    assert.equal(r.formatted.unmeasuredAnions, "-15.53");
    assert.equal(r.summary, "Unmeasured anions (Fencl): -15.53 mmol/L (SBE -15 - Fencl total 0.53)");
    assert.throws(() => M.fencl({ sbe: -15, na: 158, cl: 120, phos: 6, lactate: 4 }), /Enter SBE/);
});

test("Fencl at reference values leaves all of the SBE to unmeasured anions", () => {
    const r = M.fencl({ sbe: -10, na: 148, cl: 111, phos: 3.95, lactate: 0, albumin: 3.75 });
    assert.equal(r.formatted.total, "0");
    assert.equal(r.formatted.unmeasuredAnions, "-10");
});

test("acid-base compensation: metabolic", () => {
    const r = M.acidBaseCompensation({ mode: "metabolic", primary: 14, measured: 28 });
    assert.equal(r.summary, "Primary metabolic acidosis: expected PCO₂ 28.0 mmHg (25.0–31.0 mmHg); measured PCO₂ 28.0 mmHg is within the expected compensation range.");
    assert.throws(() => M.acidBaseCompensation({ mode: "metabolic", primary: 24, measured: 30 }), /differ from 24/);
});

test("acid-base compensation: respiratory acute and chronic", () => {
    const acute = M.acidBaseCompensation({ mode: "respiratory", phase: "acute", primary: 55, measured: 30 });
    assert.equal(acute.disorder, "Primary acute respiratory acidosis");
    assert.equal(acute.expected.toFixed(1), "27.0");
    assert.equal(acute.comparison, "above the expected compensation range");
    const chronic = M.acidBaseCompensation({ mode: "respiratory", phase: "chronic", primary: 25, measured: 18 });
    assert.equal(chronic.disorder, "Primary chronic respiratory alkalosis");
    assert.equal(chronic.expected.toFixed(1), "18.5");
    assert.equal(chronic.comparison, "within the expected compensation range");
    assert.throws(() => M.acidBaseCompensation({ mode: "respiratory", phase: "acute", primary: 35, measured: 24 }), /differ from 35/);
});

test("N:L ratio and band %", () => {
    assert.equal(M.neutrophilLymphocyte({ neutrophils: 15000, lymphocytes: 1000, wbc: 20000, bands: 500 }).text, "N:L ratio: 15.00, Band %: 2.5");
    assert.equal(M.neutrophilLymphocyte({ wbc: 1000, bands: 2000 }).items[0].kind, "note");
});

test("ROX with modified ROX-HR at 6 hours", () => {
    const r = M.calculateRox({ spo2: 92, fio2: 0.5, respiratoryRate: 30, hours: 6, modified: true, heartRate: 120 });
    assert.equal(r.ratios["S/F"], 184);
    assert.equal(r.roxScores["S/F"].toFixed(1), "6.1");
    assert.equal(r.modifiedScores["S/F"].toFixed(1), "5.1");
    assert.equal(r.summary, "ROX: 6.1 | ROX-HR (modified ROX): 5.1 | HR: 120 | RR: 30 | FiO2: 0.50 | Time: 6h | SpO2: 92%");
    assert.match(r.text, /At 6 hours \(S\/F\): ROX >= 4\.88/);
});

test("ROX flags HFNO failure cutoffs at 6 hours", () => {
    const r = M.calculateRox({ spo2: 88, fio2: 1, respiratoryRate: 40, hours: 6 });
    assert.match(r.text, /ROX < 3\.68 \(92% specific for HFNO failure\)/);
    assert.match(r.text, /At 6 hours \(S\/F\): ratio < 143/);
});

test("ROX baseline at 0 hours applies no cutoffs", () => {
    const r = M.calculateRox({ pao2: 80, fio2: 0.6, respiratoryRate: 30, hours: 0 });
    assert.match(r.text, /Baseline value at HFNO start; no cutoffs apply at time 0/);
    assert.doesNotMatch(r.text, /Cutoffs/);
    assert.throws(() => M.calculateRox({ pao2: 80, fio2: 0.6, respiratoryRate: 30, hours: 0, previousRox: 3 }), /baseline/);
});

test("ROX delta uses the selected timeline and applies the 2.08 cutoff only at 6 hours", () => {
    const at6 = M.calculateRox({ spo2: 90, pao2: 70, fio2: 0.6, respiratoryRate: 30, hours: 6, previousRox: 4 });
    assert.match(at6.text, /Delta ROX uses S\/F \(SpO2\)/);
    assert.match(at6.text, /Delta ROX: 1\.0 \(T6 - T0\)/);
    assert.match(at6.text, /Delta ROX < 2\.08 predicts failure/);
    const at3 = M.calculateRox({ spo2: 90, fio2: 0.6, respiratoryRate: 30, hours: 3, previousRox: 4 });
    assert.match(at3.text, /Delta ROX: 1\.0 \(T3 - T0\)/);
    assert.match(at3.text, /Delta cutoff \(2\.08\) applies at 6 hours only/);
});

test("ROX validates inputs", () => {
    assert.throws(() => M.calculateRox({ fio2: 0.5, respiratoryRate: 30, hours: 3 }), /SpO2 and\/or PaO2/);
    assert.throws(() => M.calculateRox({ spo2: 92, fio2: 21, respiratoryRate: 30, hours: 3 }), /decimal/);
    assert.throws(() => M.calculateRox({ spo2: 92, fio2: 0.5, respiratoryRate: 0, hours: 3 }), /Respiratory rate/);
    assert.throws(() => M.calculateRox({ spo2: 92, fio2: 0.5, respiratoryRate: 30, hours: 3, modified: true }), /heart rate/);
});
