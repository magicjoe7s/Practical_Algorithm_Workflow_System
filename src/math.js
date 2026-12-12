// Clinical math calculators ported from the AutoHotkey ".math" panel
// (math_calculators.ahk, differential_dot_phrase.ahk electrolyte ratios, and the
// master script's AcidBaseCalculator / AcidBaseCompensationCalculator) plus the
// ROX calculator (ROX_calculator.ahk).
//
// The simple calculators return { items, text }: each item is
// { kind: "result" | "note", text }. Notes are shown but never copied; `text`
// is the one-line result (results joined with ", "), "" when nothing can be
// calculated yet.
(function (root, factory) {
    const api = factory();

    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }

    root.PAWSMath = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    const NORMAL_NA = Object.freeze({ Dog: 148, Cat: 156 });

    const isNum = value => typeof value === "number" && Number.isFinite(value);
    const has = value => isNum(value);
    const fmt = (value, decimals = 1) => value.toFixed(decimals);
    const signed = (value, decimals = 1) => (value > 0 ? "+" : "") + fmt(value, decimals);
    // Matches the master script's Master_FormatNumber: fixed decimals, trailing zeros trimmed.
    const trimmed = (value, decimals = 3) => {
        let text = value.toFixed(decimals);
        if (text.includes(".")) text = text.replace(/0+$/, "").replace(/\.$/, "");
        return text === "-0" ? "0" : text;
    };

    function build(items) {
        return {
            items,
            text: items.filter(item => item.kind === "result").map(item => item.text).join(", ")
        };
    }
    const result = text => ({ kind: "result", text });
    const note = text => ({ kind: "note", text });

    // ---------------------------------------------------------------
    // Sodium & electrolytes
    // ---------------------------------------------------------------

    // Cl:Na ratio + corrected Cl, Na:K ratio, Ca:Phos ratio, Ca x P product.
    // Each runs only when both of its (positive) values are entered.
    function electrolyteRatios({ species = "Dog", na, cl, k, ca, phos }) {
        const pos = v => has(v) && v > 0;
        const normalNa = NORMAL_NA[species] ?? NORMAL_NA.Dog;
        const items = [];
        if (pos(na) && pos(cl)) {
            items.push(result(`Cl:Na ratio: ${fmt(cl / na, 3)}`));
            items.push(result(`corrected Cl: ${fmt(cl * (normalNa / na), 1)}`));
        }
        if (pos(na) && pos(k)) items.push(result(`Na:K ratio: ${fmt(na / k, 1)}`));
        if (pos(ca) && pos(phos)) {
            items.push(result(`Ca:Phos ratio: ${fmt(ca / phos, 2)}`));
            items.push(result(`Ca x P product: ${fmt(ca * phos, 1)}`));
        }
        return build(items);
    }

    // Free water deficit (L) = BW x 0.6 x (serum Na / normal Na - 1)
    function freeWaterDeficit({ weight, na, normalNa }) {
        if (!has(weight) || !has(na) || !has(normalNa) || normalNa === 0) return build([]);
        if (na <= normalNa) return build([note("Serum Na is not above normal Na, so there is no free water deficit.")]);
        const liters = weight * 0.6 * (na / normalNa - 1);
        return build([result(`Free water deficit: ${fmt(liters, 2)} L (${Math.round(liters * 1000)} mL)`)]);
    }

    // Sodium deficit (mEq) = (target Na - patient Na) x 0.6 x lean BW
    function sodiumDeficit({ weight, na, target24h, normalNa }) {
        if (!has(weight) || !has(na)) return build([]);
        const tbw = 0.6 * weight;
        const items = [];
        if (has(target24h)) {
            items.push(target24h > na
                ? result(`Na deficit to correct over 24 h: ${fmt((target24h - na) * tbw)} mEq`)
                : note("The 24 h target is not above the patient's Na."));
        }
        if (has(normalNa)) {
            items.push(normalNa > na
                ? result(`Total Na deficit: ${fmt((normalNa - na) * tbw)} mmol`)
                : note("Patient Na is not below normal Na, so there is no total deficit."));
        }
        return build(items);
    }

    const INFUSATES = Object.freeze({
        "0.9% NaCl": { na: 154, k: 0 },
        "LRS": { na: 130, k: 4 },
        "Plasma-Lyte A / Normosol-R": { na: 140, k: 5 },
        "0.45% NaCl": { na: 77, k: 0 },
        "D5W": { na: 0, k: 0 },
        "3% NaCl": { na: 513, k: 0 },
        "7.2% NaCl": { na: 1232, k: 0 }
    });

    // Adrogue-Madias: change in serum Na from 1 L = (inf Na + inf K - serum Na) / (TBW + 1)
    function adrogueMadias({ weight, na, fluid = "Custom", infusateNa, infusateK, desiredChange }) {
        if (!has(weight) || !has(na) || !has(infusateNa)) return build([]);
        const k = has(infusateK) ? infusateK : 0;
        const tbw = 0.6 * weight;
        const delta = (infusateNa + k - na) / (tbw + 1);
        const name = fluid === "Custom" ? "infusate" : fluid;
        const items = [result(`Expected Δ Na per 1 L ${name}: ${signed(delta)} mEq/L`)];
        if (has(desiredChange) && desiredChange !== 0) {
            if (delta === 0 || (desiredChange > 0) !== (delta > 0)) {
                items.push(note("This fluid moves Na the other way from the desired change."));
            } else {
                items.push(result(`Volume for ${signed(desiredChange, 0)} mEq/L: ${fmt(desiredChange / delta, 2)} L`));
            }
        }
        return build(items);
    }

    // ---------------------------------------------------------------
    // Acid-base & blood gas
    // ---------------------------------------------------------------

    // PAO2 = FiO2 x (Patm - 47) - PaCO2 / R;  A-a = PAO2 - PaO2
    function aaGradient({ fio2Percent, patm, r, paco2, pao2 }) {
        if (!has(fio2Percent) || !has(patm) || !has(r) || r === 0 || !has(paco2)) return build([]);
        if (fio2Percent > 100) return build([note("Enter FiO₂ as a percent (21–100).")]);
        const alveolar = fio2Percent / 100 * (patm - 47) - paco2 / r;
        const items = [result(`PAO₂: ${fmt(alveolar)} mmHg`)];
        if (has(pao2)) items.push(result(`A–a gradient: ${fmt(alveolar - pao2)} mmHg`));
        return build(items);
    }

    // (1) |BE| x BW x 0.3;  (2) BW x (0.36 + 2.44 / current HCO3) x (target - current HCO3)
    function bicarbonate({ weight, baseExcess, hco3, targetHco3 }) {
        if (!has(weight)) return build([]);
        const items = [];
        if (has(baseExcess)) {
            if (baseExcess < 0) {
                const mEq = Math.abs(baseExcess) * weight * 0.3;
                items.push(result(`HCO₃ deficit (BE method): ${fmt(mEq)} mEq (${fmt(mEq)} mL 8.4% NaHCO₃)`));
            } else {
                items.push(note("Base excess is not negative, so the BE method gives no deficit."));
            }
        }
        if (has(hco3) && has(targetHco3) && hco3 > 0) {
            if (targetHco3 > hco3) {
                const mEq = weight * (0.36 + 2.44 / hco3) * (targetHco3 - hco3);
                items.push(result(`HCO₃ dose (variable distribution): ${fmt(mEq)} mEq (${fmt(mEq)} mL 8.4% NaHCO₃)`));
            } else {
                items.push(note("Target HCO₃ is not above the current HCO₃."));
            }
        }
        return build(items);
    }

    // Canine Fencl approach. Positive effect = alkalinizing.
    const FENCL = Object.freeze({
        ref: Object.freeze({ Na: 148, Cl: 111, Ph: 3.95, Alb: 3.75 }),
        coeff: Object.freeze({ Na: 0.25, Cl: 1, Ph: 0.58, Lac: -1, Alb: 3.7 })
    });

    function fencl({ sbe, na, cl, phos, lactate, albumin }) {
        const values = { sbe, na, cl, phos, lactate, albumin };
        const missing = Object.keys(values).filter(key => !has(values[key]));
        if (missing.length) throw new RangeError("Enter SBE, Na, Cl, phosphorus, lactate, and albumin.");
        if (na <= 0) throw new RangeError("Sodium must be greater than 0.");
        const { ref, coeff } = FENCL;
        const naEffect = coeff.Na * (na - ref.Na);
        const corrCl = (ref.Na / na) * cl;
        const clEffect = coeff.Cl * (ref.Cl - corrCl);
        const phEffect = coeff.Ph * (ref.Ph - phos);
        const lacEffect = coeff.Lac * lactate;
        const albEffect = coeff.Alb * (ref.Alb - albumin);
        const total = naEffect + clEffect + phEffect + lacEffect + albEffect;
        const unmeasuredAnions = sbe - total;
        const t = trimmed;

        const details = [
            "1. Sodium Effect:",
            `   Coefficient: ${t(coeff.Na)}`,
            `   Calculation: ${t(coeff.Na)} * (Na - Ref Na)`,
            `   Value: ${t(naEffect, 2)}`,
            "",
            "2. Chloride Effect:",
            `   Corrected Cl: (Ref Na / Na) * Cl = ${t(corrCl, 2)}`,
            "   Calculation: Ref Cl - Corrected Cl",
            `   Value: ${t(clEffect, 2)}`,
            "",
            "3. Phosphorus Effect:",
            `   Coefficient: ${t(coeff.Ph)}`,
            `   Calculation: ${t(coeff.Ph)} * (Ref Ph - Current Ph)`,
            `   Value: ${t(phEffect, 2)}`,
            "",
            "4. Lactate Effect:",
            `   Coefficient: ${t(coeff.Lac)}`,
            `   Calculation: ${t(coeff.Lac)} * Lactate`,
            `   Value: ${t(lacEffect, 2)}`,
            "",
            "5. Albumin Effect:",
            `   Coefficient: ${t(coeff.Alb)}`,
            `   Calculation: ${t(coeff.Alb)} * (Ref Alb - Current Alb)`,
            `   Value: ${t(albEffect, 2)}`,
            "",
            "6. Total Effect Calculation:",
            "   Total = Na + Cl + Ph + Lac + Alb",
            `   Total Fencl correction: ${t(total, 2)}`,
            "",
            "7. Unmeasured Anions Calculation:",
            `   Measured SBE: ${t(sbe, 2)}`,
            `   Calculation: SBE - Total Fencl correction = ${t(sbe, 2)} - ${t(total, 2)} = ${t(unmeasuredAnions, 2)}`,
            `   Unmeasured anions: ${t(unmeasuredAnions, 2)} mmol/L`
        ].join("\n");

        return {
            effects: { na: naEffect, cl: clEffect, phos: phEffect, lactate: lacEffect, albumin: albEffect },
            correctedCl: corrCl,
            total,
            unmeasuredAnions,
            formatted: { total: t(total, 2), unmeasuredAnions: t(unmeasuredAnions, 2) },
            details,
            summary: `Unmeasured anions (Fencl): ${t(unmeasuredAnions, 2)} mmol/L (SBE ${t(sbe, 2)} - Fencl total ${t(total, 2)})`
        };
    }

    // Canine expected compensation. Normal midpoint PCO2 35 mmHg, HCO3 24 mmol/L.
    const roundHalfUp1 = value => (Math.floor(value * 10 + 0.500000001) / 10).toFixed(1);

    function acidBaseCompensation({ mode, phase = "acute", primary, measured }) {
        if (mode !== "metabolic" && mode !== "respiratory") throw new RangeError("Choose a primary metabolic or respiratory disorder.");
        const metabolic = mode === "metabolic";
        const primaryName = metabolic ? "Primary HCO₃⁻" : "Primary PCO₂";
        const measuredName = metabolic ? "Measured PCO₂" : "Measured HCO₃⁻";
        if (!has(primary) || primary <= 0) throw new RangeError(`${primaryName} must be a number greater than zero.`);
        if (metabolic && primary === 24) throw new RangeError("Primary HCO₃⁻ must differ from 24 mmol/L.");
        if (!metabolic && primary === 35) throw new RangeError("Primary PCO₂ must differ from 35 mmHg.");
        if (!has(measured) || measured <= 0) throw new RangeError(`${measuredName} must be a number greater than zero.`);

        let disorder, expected, tolerance, analyte, unit, equation;
        if (metabolic) {
            disorder = `Primary metabolic ${primary < 24 ? "acidosis" : "alkalosis"}`;
            expected = 35 - ((24 - primary) * 0.7);
            tolerance = 3;
            analyte = "PCO₂";
            unit = "mmHg";
            equation = `35 - ((24 - ${roundHalfUp1(primary)}) × 0.7) = ${roundHalfUp1(expected)}`;
        } else {
            if (phase !== "acute" && phase !== "chronic") throw new RangeError("Choose an acute or chronic respiratory course.");
            const acidosis = primary > 35;
            const factor = phase === "acute" ? (acidosis ? 0.15 : 0.25) : (acidosis ? 0.35 : 0.55);
            disorder = `Primary ${phase} respiratory ${acidosis ? "acidosis" : "alkalosis"}`;
            expected = 24 - ((35 - primary) * factor);
            tolerance = 2;
            analyte = "HCO₃⁻";
            unit = "mmol/L";
            equation = `24 - ((35 - ${roundHalfUp1(primary)}) × ${factor.toFixed(2)}) = ${roundHalfUp1(expected)}`;
        }
        const lower = expected - tolerance;
        const upper = expected + tolerance;
        const comparison = measured < lower ? "below the expected compensation range"
            : measured > upper ? "above the expected compensation range"
            : "within the expected compensation range";
        const [e, lo, hi, m] = [expected, lower, upper, measured].map(roundHalfUp1);
        const summary = `${disorder}: expected ${analyte} ${e} ${unit} (${lo}–${hi} ${unit}); measured ${analyte} ${m} ${unit} is ${comparison}.`;
        const details = [
            `Primary disorder: ${disorder}`,
            "",
            `Expected ${analyte}: ${e} ${unit} ±${tolerance}`,
            `Expected range: ${lo}–${hi} ${unit}`,
            `Measured ${analyte}: ${m} ${unit}`,
            `Comparison: ${comparison}`,
            "",
            `Equation: ${equation}`
        ].join("\n");
        return { disorder, expected, lower, upper, comparison, summary, details };
    }

    // ---------------------------------------------------------------
    // Hematology
    // ---------------------------------------------------------------

    // N:L = neutrophils / lymphocytes;  Band % = bands / WBC x 100
    function neutrophilLymphocyte({ neutrophils, lymphocytes, wbc, bands }) {
        const items = [];
        if (has(neutrophils) && has(lymphocytes) && neutrophils > 0 && lymphocytes > 0) {
            items.push(result(`N:L ratio: ${fmt(neutrophils / lymphocytes, 2)}`));
        }
        if (has(bands) && has(wbc) && wbc > 0) {
            items.push(bands > wbc
                ? note("Bands cannot be more than the total WBC.")
                : result(`Band %: ${fmt(bands / wbc * 100, 1)}`));
        }
        return build(items);
    }

    // ---------------------------------------------------------------
    // ROX
    // ---------------------------------------------------------------
    const round1 = value => Math.round(value * 10) / 10;

    function roxInterpretation(hours, roxScores, ratios) {
        let msg = "Interpretation:\n";
        const rox = Object.entries(roxScores);
        const rat = Object.entries(ratios);
        if (hours === 0) {
            msg += "Baseline value at HFNO start; no cutoffs apply at time 0\n";
        } else if (hours >= 2 && hours <= 3) {
            for (const [key, val] of rox) {
                if (val < 2.85) msg += `At 2-3 hours (${key}): ROX < 2.85 (higher risk)\n`;
                else if (val < 4.88) msg += `At 2-3 hours (${key}): ROX 2.85-4.87 (intermediate risk)\n`;
                else msg += `At 2-3 hours (${key}): ROX >= 4.88 (lower need for mechanical ventilation)\n`;
            }
        } else if (hours === 6) {
            for (const [key, val] of rox) {
                if (val < 3.68) msg += `At 6 hours (${key}): ROX < 3.68 (92% specific for HFNO failure)\n`;
                else if (val >= 4.88) msg += `At 6 hours (${key}): ROX >= 4.88 (lower need for mechanical ventilation)\n`;
            }
            for (const [key, val] of rat) {
                if (val < 143) msg += `At 6 hours (${key}): ratio < 143 (predictive of HFNO failure)\n`;
            }
        } else if (hours === 7) {
            for (const [key, val] of rat) {
                if (val < 191) msg += `At 7 hours (${key}): ratio < 191 (83% predictive of HFNO failure)\n`;
            }
        } else if (hours === 12) {
            for (const [key, val] of rox) {
                if (val >= 4.88) msg += `At 12 hours (${key}): ROX >= 4.88 (lower need for mechanical ventilation)\n`;
            }
        }
        return msg + "\n";
    }

    function roxCutoffs(hours, roxScores, ratios, deltaEnabled) {
        const roxKeys = Object.keys(roxScores);
        const ratioKeys = Object.keys(ratios);
        let cutoffs = "";
        if (hours >= 2 && hours <= 3) {
            cutoffs += "\nCutoffs (2-3 hours):\n";
            for (const key of roxKeys) {
                cutoffs += `${key} ROX < 2.85\n`;
                cutoffs += `${key} ROX 2.85-4.87 (intermediate risk)\n`;
                cutoffs += `${key} ROX > 4.88 (lower need for mechanical ventilation)\n`;
            }
        } else if (hours === 6) {
            cutoffs += "\nCutoffs (6 hours):\n";
            for (const key of roxKeys) {
                cutoffs += `${key} ROX < 3.68 (92% specific for HFNO failure)\n`;
                cutoffs += `${key} ROX > 4.88 (lower need for mechanical ventilation)\n`;
            }
            for (const key of ratioKeys) cutoffs += `${key} < 143 (predictive of HFNO failure)\n`;
        } else if (hours === 7) {
            cutoffs += "\nCutoffs (7 hours):\n";
            for (const key of ratioKeys) cutoffs += `${key} < 191 (83% predictive of HFNO failure)\n`;
        } else if (hours === 12) {
            cutoffs += "\nCutoffs (12 hours):\n";
            for (const key of roxKeys) cutoffs += `${key} ROX > 4.88 (lower need for mechanical ventilation)\n`;
        }
        if (deltaEnabled && hours === 6) {
            cutoffs += "\nDelta Cutoffs (T6 - T0):\n";
            cutoffs += "Delta ROX < 2.08 predicts failure (94% sensitivity)\n";
        }
        return cutoffs;
    }

    // ROX = (SpO2/FiO2 or PaO2/FiO2) / RR.  ROX-HR (modified ROX) = ROX / HR x 100.
    // spo2 / pao2: pass null for an oxygen input not in use. hours: 0 = HFNO start (baseline).
    function calculateRox({ spo2 = null, pao2 = null, fio2, respiratoryRate, hours, modified = false, heartRate = null, previousRox = null }) {
        const useSpO2 = has(spo2);
        const usePaO2 = has(pao2);
        if (!useSpO2 && !usePaO2) throw new RangeError("Enter SpO2 and/or PaO2.");
        if (!has(fio2) || fio2 <= 0) throw new RangeError("FiO2 must be greater than 0.");
        if (fio2 > 1) throw new RangeError("Enter FiO2 as a decimal (e.g. 0.6 or 1.0).");
        if (!has(respiratoryRate) || respiratoryRate <= 0) throw new RangeError("Respiratory rate must be greater than 0.");
        if (modified && (!has(heartRate) || heartRate <= 0)) throw new RangeError("Modified ROX selected. Enter a heart rate greater than 0.");
        if (!has(hours) || hours < 0) throw new RangeError("Custom hours must be greater than 0. For time 0, choose '0 hours (HFNO start)'.");
        const deltaEnabled = previousRox !== null && previousRox !== undefined;
        if (deltaEnabled && !has(previousRox)) throw new RangeError("Delta selected. Provide previous ROX (T0).");
        if (deltaEnabled && hours === 0) throw new RangeError("Time 0 is the baseline, so there is no delta to calculate.");

        const s = useSpO2 ? round1(spo2) : null;
        const p = usePaO2 ? round1(pao2) : null;
        const rr = round1(respiratoryRate);
        const hr = modified ? round1(heartRate) : null;
        const fio2Display = fio2.toFixed(2);

        let details = "Inputs:\n";
        if (useSpO2) details += `SpO2: ${s} %\n`;
        if (usePaO2) details += `PaO2: ${p} mmHg\n`;
        details += `FiO2: ${fio2Display}\n`;
        details += `Respiratory rate: ${rr} breaths/min\n`;
        if (modified) details += `Heart rate: ${hr} beats/min\n`;
        details += `HFNO timeline: ${hours} hours${hours === 0 ? " (baseline, HFNO start)" : ""}\n\n`;

        const ratios = {};
        const roxScores = {};
        const modifiedScores = {};
        const addRatio = (key, value) => {
            ratios[key] = value / fio2;
            roxScores[key] = ratios[key] / rr;
            details += `${key} ratio: ${fmt(ratios[key])}\n`;
            details += `ROX: ${fmt(roxScores[key])}\n`;
            if (modified) {
                modifiedScores[key] = roxScores[key] / hr * 100;
                details += `ROX-HR (modified ROX): ${fmt(modifiedScores[key])}\n`;
            }
        };
        if (useSpO2) addRatio("S/F", s);
        if (usePaO2) addRatio("P/F", p);
        details += "\n";

        const interpretation = roxInterpretation(hours, roxScores, ratios);

        let deltaSection = "";
        let deltaRox = null;
        if (deltaEnabled) {
            const deltaLabel = `T${hours} - T0`;
            deltaSection = `\nDelta (${deltaLabel}):\n`;
            if (roxScores["S/F"] !== undefined) {
                deltaRox = roxScores["S/F"] - previousRox;
                if (roxScores["P/F"] !== undefined) deltaSection += "Delta ROX uses S/F (SpO2)\n";
            } else {
                deltaRox = roxScores["P/F"] - previousRox;
            }
            deltaSection += `Delta ROX: ${fmt(deltaRox)} (${deltaLabel})\n`;
            if (hours !== 6) deltaSection += "Delta cutoff (2.08) applies at 6 hours only\n";
            else if (deltaRox < 2.08) deltaSection += "Delta ROX < 2.08 predicts failure (94% sensitivity)\n";
        }

        const cutoffs = roxCutoffs(hours, roxScores, ratios, deltaEnabled);

        let summary = "ROX: " + Object.values(roxScores).map(v => fmt(v)).join(", ");
        if (modified) {
            summary += ` | ROX-HR (modified ROX): ${Object.values(modifiedScores).map(v => fmt(v)).join(", ")} | HR: ${hr}`;
        }
        summary += ` | RR: ${rr} | FiO2: ${fio2Display} | Time: ${hours}h`;
        if (useSpO2) summary += ` | SpO2: ${s}%`;
        if (usePaO2) summary += ` | PaO2: ${p}mmHg`;

        return {
            ratios,
            roxScores,
            modifiedScores,
            deltaRox,
            text: (details + interpretation + deltaSection + cutoffs).trim(),
            summary
        };
    }

    return Object.freeze({
        NORMAL_NA,
        INFUSATES,
        FENCL,
        acidBaseCompensation,
        aaGradient,
        adrogueMadias,
        bicarbonate,
        calculateRox,
        electrolyteRatios,
        fencl,
        freeWaterDeficit,
        neutrophilLymphocyte,
        sodiumDeficit
    });
});
