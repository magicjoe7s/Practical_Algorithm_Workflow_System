// Math calculator pages (tools/*.html in the Math category).
// --- MATH CALCULATORS (.math panel) --- logic in src/math.js (PAWSMath)
// Each spec: { title, formula, species?, fields, compute(values, species) -> { items, text, details? } }
// field: { key, label (string or fn(values)), def?, catDef?, negative?, type?: "select", options?, presets?, visible?: fn(values) }
Calculators.MATH = {
    species: "Dog",
    last: {},
    specs: {
        math_lytes: {
            title: "Electrolyte Ratios",
            formula: "Na + Cl: Cl:Na ratio, corrected Cl = Cl × (normal Na ÷ Na)  ·  Na + K: Na:K ratio  ·  Ca + Phos: Ca:Phos ratio, Ca × P product. Fill in any pair.",
            species: true,
            fields: [
                { key: "na", label: "Na (mEq/L)" },
                { key: "cl", label: "Cl (mEq/L)" },
                { key: "k", label: "K (mEq/L)" },
                { key: "ca", label: "Ca (mg/dL)" },
                { key: "phos", label: "Phos (mg/dL)" }
            ],
            compute: (v, species) => PAWSMath.electrolyteRatios({ species, ...v })
        },
        math_freewater: {
            title: "Free Water Deficit",
            formula: "Deficit (L) = BW (kg) × 0.6 × (serum Na ÷ normal Na − 1)",
            species: true,
            fields: [
                { key: "weight", label: "Body weight (kg)" },
                { key: "na", label: "Serum Na (mEq/L)" },
                { key: "normalNa", label: "Normal Na (mEq/L)", def: "148", catDef: "156" }
            ],
            compute: v => PAWSMath.freeWaterDeficit(v)
        },
        math_nadeficit: {
            title: "Sodium Deficit",
            formula: "Deficit (mEq) = (target Na − patient Na) × 0.6 × lean BW (kg). 24 h uses your 24 h target; total uses normal Na.",
            species: true,
            fields: [
                { key: "weight", label: "Lean body weight (kg)" },
                { key: "na", label: "Patient Na (mEq/L)" },
                { key: "target24h", label: "Target Na at 24 h (mEq/L)" },
                { key: "normalNa", label: "Normal Na (mEq/L)", def: "148", catDef: "156" }
            ],
            compute: v => PAWSMath.sodiumDeficit(v)
        },
        math_adrogue: {
            title: "Adrogué–Madias",
            formula: "Δ serum Na per 1 L = (infusate Na + infusate K − serum Na) ÷ (TBW + 1), TBW = 0.6 × BW",
            fields: [
                { key: "weight", label: "Body weight (kg)" },
                { key: "na", label: "Serum Na (mEq/L)" },
                { key: "fluid", label: "Infusate", type: "select", options: ["0.9% NaCl", "LRS", "Plasma-Lyte A / Normosol-R", "0.45% NaCl", "D5W", "3% NaCl", "7.2% NaCl", "Custom"],
                  presets: name => PAWSMath.INFUSATES[name] ? { infusateNa: PAWSMath.INFUSATES[name].na, infusateK: PAWSMath.INFUSATES[name].k } : null },
                { key: "infusateNa", label: "Infusate Na (mEq/L)" },
                { key: "infusateK", label: "Infusate K (mEq/L)" },
                { key: "desiredChange", label: "Desired Na change (mEq/L, optional)", negative: true }
            ],
            compute: v => PAWSMath.adrogueMadias(v)
        },
        math_compensation: {
            title: "Blood Gas Compensation (Canine)",
            formula: "Normal midpoint: PCO₂ 35 mmHg | HCO₃⁻ 24 mmol/L. Metabolic: expected PCO₂ = 35 − (24 − HCO₃⁻) × 0.7 (±3). Respiratory: expected HCO₃⁻ = 24 − (35 − PCO₂) × factor (±2); acute 0.15 acidosis / 0.25 alkalosis, chronic 0.35 / 0.55.",
            fields: [
                { key: "mode", label: "Primary disorder", type: "select", options: [["metabolic", "Primary metabolic"], ["respiratory", "Primary respiratory"]] },
                { key: "phase", label: "Respiratory course", type: "select", options: [["acute", "Acute"], ["chronic", "Chronic"]], visible: v => v.mode === "respiratory" },
                { key: "primary", label: v => v.mode === "respiratory" ? "Primary PCO₂ (mmHg)" : "Primary HCO₃⁻ (mmol/L)" },
                { key: "measured", label: v => v.mode === "respiratory" ? "Measured HCO₃⁻ (mmol/L)" : "Measured PCO₂ (mmHg)" }
            ],
            compute: v => {
                if (v.primary === null || v.measured === null) return { items: [], text: "" };
                try {
                    const r = PAWSMath.acidBaseCompensation(v);
                    return { items: [{ kind: "result", text: r.summary }], text: r.summary, details: r.details };
                } catch (e) {
                    return { items: [{ kind: "note", text: e.message }], text: "" };
                }
            }
        },
        math_aa: {
            title: "A–a Gradient",
            formula: "PAO₂ = FiO₂ × (Patm − 47) − PaCO₂ ÷ R; A–a = PAO₂ − PaO₂. Room air at sea level ≈ 150 − PaCO₂ ÷ 0.8",
            fields: [
                { key: "fio2Percent", label: "FiO₂ (%)", def: "21" },
                { key: "patm", label: "Barometric pressure (mmHg)", def: "760" },
                { key: "r", label: "Respiratory quotient (R)", def: "0.8" },
                { key: "paco2", label: "PaCO₂ (mmHg)" },
                { key: "pao2", label: "PaO₂ (mmHg)" }
            ],
            compute: v => PAWSMath.aaGradient(v)
        },
        math_bicarb: {
            title: "Bicarbonate Supplementation",
            formula: "Base excess: |BE| × BW × 0.3. Variable distribution: BW × (0.36 + 2.44 ÷ current HCO₃) × Δ HCO₃. 8.4% NaHCO₃ = 1 mEq/mL",
            fields: [
                { key: "weight", label: "Body weight (kg)" },
                { key: "baseExcess", label: "Base excess (mEq/L, e.g. -12)", negative: true },
                { key: "hco3", label: "Current HCO₃ (mEq/L)" },
                { key: "targetHco3", label: "Target HCO₃ (mEq/L)" }
            ],
            compute: v => PAWSMath.bicarbonate(v)
        },
        math_nl: {
            title: "N:L Ratio + Band %",
            formula: "N:L = neutrophils ÷ lymphocytes; Band % = bands ÷ WBC × 100. Use absolute counts in the same units.",
            fields: [
                { key: "neutrophils", label: "Neutrophils (absolute)" },
                { key: "lymphocytes", label: "Lymphocytes (absolute)" },
                { key: "wbc", label: "WBC (total)" },
                { key: "bands", label: "Bands (absolute)" }
            ],
            compute: v => PAWSMath.neutrophilLymphocyte(v)
        }
    },
    esc: s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])),
    defaultFor: (field) => (Calculators.MATH.species === "Cat" && field.catDef !== undefined) ? field.catDef : (field.def ?? ""),
    render: (id) => {
        const M = Calculators.MATH, spec = M.specs[id], section = document.getElementById(id);
        const controls = spec.fields.map(f => {
            const ctrlId = `${id}_${f.key}`;
            let control;
            if (f.type === "select") {
                control = `<select id="${ctrlId}">${f.options.map(o => {
                    const [value, text] = Array.isArray(o) ? o : [o, o];
                    return `<option value="${M.esc(value)}">${M.esc(text)}</option>`;
                }).join('')}</select>`;
            } else {
                control = `<input type="number" step="any" inputmode="decimal" id="${ctrlId}" value="${M.esc(M.defaultFor(f))}">`;
            }
            return `<div class="form-group" id="${ctrlId}_group"><label for="${ctrlId}" id="${ctrlId}_label"></label>${control}</div>`;
        }).join('');
        const speciesRow = spec.species ? `<div class="form-group"><label>Species</label><div class="mode-buttons">${["Dog", "Cat"].map(s =>
            `<button class="mode-btn" type="button" data-species="${s}" onclick="Calculators.MATH.setSpecies('${id}','${s}')">${s}</button>`).join('')}</div></div>` : "";
        section.innerHTML = `<div class="calc-header"><h2 tabindex="-1">${M.esc(spec.title)}</h2><button class="reset-btn" onclick="Calculators.MATH.reset('${id}')">Reset</button></div>
            <div class="calc-form"><p class="ported-result-note math-formula">${M.esc(spec.formula)}</p>${speciesRow}<div class="calc-grid">${controls}</div></div>
            <div id="${id}_result" class="result-box" role="status" aria-live="polite"><h3 class="ported-result-title">Result</h3>
            <textarea id="${id}_output" class="text-output-box" readonly></textarea>
            <button class="copy-btn" onclick="Calculators.MATH.copy('${id}', this)">Copy Results</button></div>`;
        spec.fields.forEach(f => {
            const el = document.getElementById(`${id}_${f.key}`);
            el.addEventListener(f.type === "select" ? "change" : "input", () => {
                if (f.presets) M.applyPreset(id, f);
                M.refresh(id);
            });
        });
        spec.fields.filter(f => f.presets).forEach(f => M.applyPreset(id, f));
        M.syncSpecies(id);
        M.refresh(id);
    },
    applyPreset: (id, field) => {
        const preset = field.presets(document.getElementById(`${id}_${field.key}`).value);
        if (!preset) return;
        Object.entries(preset).forEach(([key, value]) => { document.getElementById(`${id}_${key}`).value = value; });
    },
    syncSpecies: (id) => {
        document.querySelectorAll(`#${id} .mode-btn[data-species]`).forEach(btn => {
            const active = btn.dataset.species === Calculators.MATH.species;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
    },
    // Species is remembered across the math calculators for this page session (memory only).
    setSpecies: (id, species) => {
        const M = Calculators.MATH;
        M.species = species;
        M.specs[id].fields.filter(f => f.catDef !== undefined).forEach(f => {
            document.getElementById(`${id}_${f.key}`).value = M.defaultFor(f);
        });
        M.syncSpecies(id);
        M.refresh(id);
    },
    values: (id) => {
        const values = {};
        Calculators.MATH.specs[id].fields.forEach(f => {
            const el = document.getElementById(`${id}_${f.key}`);
            if (f.type === "select") { values[f.key] = el.value; return; }
            const n = el.value.trim() === "" ? null : Number(el.value);
            values[f.key] = (n === null || !Number.isFinite(n) || (n < 0 && !f.negative)) ? null : n;
        });
        return values;
    },
    refresh: (id) => {
        const M = Calculators.MATH, spec = M.specs[id], v = M.values(id);
        spec.fields.forEach(f => {
            document.getElementById(`${id}_${f.key}_label`).textContent = typeof f.label === "function" ? f.label(v) : f.label;
            if (f.visible) document.getElementById(`${id}_${f.key}_group`).classList.toggle('hidden', !f.visible(v));
        });
        const r = spec.compute(v, M.species);
        const shown = r.items.map(item => item.kind === "note" ? `Note: ${item.text}` : item.text).join("\n");
        document.getElementById(`${id}_output`).value = (shown || "(fill in the values above)") + (r.details ? `\n\n${r.details}` : "");
        M.last[id] = r.text;
        const copyBtn = document.querySelector(`#${id} .copy-btn`);
        copyBtn.disabled = !r.text;
    },
    reset: (id) => {
        Calculators.MATH.render(id);
        document.querySelector(`#${id} input`)?.focus();
    },
    copy: (id, btn) => {
        const text = Calculators.MATH.last[id];
        if (text) Utils.copy(text, btn);
    },
    // Renders every math calculator whose section is on this page.
    init: () => Object.keys(Calculators.MATH.specs).filter(id => document.getElementById(id)).forEach(Calculators.MATH.render)
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.MATH.init();
    initPage();
});
