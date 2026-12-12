// Page code for tools/ pages using: treatment-contingencies.
// --- TREATMENT SHEET CONTINGENCIES ---
Calculators.Treatment = {
    protocolText: {
        insulin_protocol_1:
`Protocol 1 - Insulin Monitoring
BG > 250: 0.1 U/kg/hr, Dextrose d/c
BG 200-249: 0.075 U/kg/hr, Dextrose 2.5%
BG 150-199: 0.05 U/kg/hr, Dextrose 2.5%
BG 100-149: 0.025 U/kg/hr, Dextrose 5%
BG < 100: d/c until next check, Dextrose 5%`,
        insulin_protocol_2:
`Protocol 2 (DKA) - Infusion Rate Adjustment
BG > 250 mg/dL: Insulin 10 mL/hr, Dextrose none
BG 200-250 mg/dL: Insulin 7 mL/hr, Dextrose 2.5%
BG 150-200 mg/dL: Insulin 5 mL/hr, Dextrose 2.5%
BG 100-150 mg/dL: Insulin 5 mL/hr, Dextrose 5%
BG < 100 mg/dL: Stop insulin, Dextrose 5%`,
        potassium_table:
`Potassium Supplementation Table
K < 2.0: add 20 mEq to 250 mL / 80 mEq to 1 L, max 6 mL/kg/hr
K 2.1-2.5: add 15 mEq to 250 mL / 60 mEq to 1 L, max 8 mL/kg/hr
K 2.6-3.0: add 10 mEq to 250 mL / 40 mEq to 1 L, max 12 mL/kg/hr
K 3.1-3.5: add 7 mEq to 250 mL / 28 mEq to 1 L, max 18 mL/kg/hr
K 3.6-5.0: add 5 mEq to 250 mL / 20 mEq to 1 L, max 25 mL/kg/hr`,
        pressor_osc:
`Norepinephrine Sliding Scale - Oscillometric
MAP > 95: decrease norepinephrine by 0.1 mcg/kg/min
MAP 70-95: maintain current dose
MAP < 70: increase norepinephrine by 0.1 mcg/kg/min`,
        pressor_doppler:
`Norepinephrine Sliding Scale - Doppler
Doppler BP > 110: decrease norepinephrine by 0.1 mcg/kg/min
Doppler BP 80-100: maintain current dose
Doppler BP < 80: increase norepinephrine by 0.1 mcg/kg/min`,
        heparin_cri:
`Heparin CRI - Titration Protocol
80 U/kg bolus over 2 min, then 600 U/kg/day (25 U/kg/hr)
Record total volume infused in treatment notes (mandatory)
< 1.3-1.5 x baseline: add 400 U/kg/day (41 U/kg/hr)
1.3-1.5 x baseline: OK (no change)
> 1.5 x baseline: minus 300 U/kg/day (-12.5 U/kg/hr)
> 2 x baseline: stop for 1 hr or -500 U/kg/day (20 U/kg/hr)
If close to baseline, give 20-30 U/kg bolus to bump without increasing CRI rate`,
        pain_score:
`Please perform an NCSU pain score. If any individual score is >3 or if the cumulative score is >6, please administer pain medications scheduled at this hour. If patient does not meet these criteria, pain medications can be skipped.`,
        oxygen_titration:
`Perform SpO₂ check. Titrate O₂ % based on the below instructions:
SpO₂ >97% → decrease O₂ by 10%
SpO₂ 93-96% → maintain O₂ concentration
SpO₂ <92% → increase O₂ by 10%`,
        bleach_bath:
`BLEACH BATH 1:100 dilution DO NOT USE FULL STRENGTH BLEACH: Dilute 1/2 tsp (2.5mls) of bleach into 1 cup of water. Please wear gloves and apply the diluted bleach with a cotton ball, soft cloth or sponge or by a form of bath onto the skin/wound Solutions are only good for 24 hours once mixed, please discard after each use.`,
        amlodipine_loading:
`Amlodipine Loading
Cat:
- Start with 1/4 tablet (2.5/4 = 0.625 = 0.1 mg/kg), check in 1-2 hours
- If still high give another 1/4 tablet (0.625 mg), repeat until BP < 180
- Then in 12 hours repeat total dose that was titrate
Dog:
- 0.1 mg/kg amlodipine PO q 1 hr until BP < 160 mm Hg, or a total of 5 doses are given (0.5 mg/kg)
Goal:
- Minimal goal: prehypertensive SBP < 160
- End-organ damage noted in dogs SBP > 160 mmHg
- Ideal goal: normotensive SBP < 140
Maintenance Instructions:
- If systolic BP > 160, give
- If systolic BP 130-159, ask clinician. report last SBP
- If systolic BP < 130, skip and alert clinician`
    },
    potassiumMap: {
        lt2: { add250: 20, add1000: 80, maxRate: 6 },
        "2_1_2_5": { add250: 15, add1000: 60, maxRate: 8 },
        "2_6_3_0": { add250: 10, add1000: 40, maxRate: 12 },
        "3_1_3_5": { add250: 7, add1000: 28, maxRate: 18 },
        "3_6_5_0": { add250: 5, add1000: 20, maxRate: 25 }
    },
    copy: (key, btn) => {
        const text = Calculators.Treatment.protocolText[key];
        if (!text) { alert("Protocol not found."); return; }
        Utils.copy(text, btn);
    },
    buildUrineOutputText: (hoursValue) =>
        `Please calculate urine output over the past ${hoursValue} hours in ml/hr. Then adjust replacement fluids (LRS/Normasol-R/Plasmalyte) to match this rate for the next ${hoursValue} hours. If urine production is >5 ml/kg/hr or no urine has been produced in >2 hours, please contact primary clinician.`,
    copyUrineOutput: (btn) => {
        const response = window.prompt(
            "Enter the number of hours to use for both the look-back and replacement interval.",
            "4"
        );
        if (response === null) return;

        const hoursValue = response.trim();
        if (!/^\d+(\.\d+)?$/.test(hoursValue) || Number(hoursValue) <= 0) {
            alert("Please enter a valid positive number of hours.");
            return;
        }

        Utils.copy(Calculators.Treatment.buildUrineOutputText(hoursValue), btn);
    },
    calcK: () => {
        const level = document.getElementById('k_supp_level').value;
        const weight = Utils.getValue('k_supp_weight');
        if (!weight || weight <= 0) { alert("Please enter a valid weight."); return; }

        const row = Calculators.Treatment.potassiumMap[level];
        const maxRate = row.maxRate * weight;
        document.getElementById('k_supp_250').innerText = `${row.add250} mEq`;
        document.getElementById('k_supp_1000').innerText = `${row.add1000} mEq`;
        document.getElementById('k_supp_rate').innerText = `${maxRate.toFixed(1)} mL/hr (max ${row.maxRate} mL/kg/hr)`;
        Utils.showResult('k_supp_result');
    },
    toggleKMode: () => {
        const mode = document.querySelector('input[name="k_supp_mode"]:checked').value;
        const tableMode = document.getElementById('k_supp_table_mode');
        const doseMode = document.getElementById('k_supp_dose_mode');

        if (mode === 'table') {
            tableMode.classList.remove('hidden');
            doseMode.classList.add('hidden');
            Utils.hideResult('k_dose_result');
        } else {
            tableMode.classList.add('hidden');
            doseMode.classList.remove('hidden');
            Utils.hideResult('k_supp_result');
        }
    },
    calcKByDose: () => {
        const dose = Utils.getValue('k_dose_mEqkg');
        const weight = Utils.getValue('k_dose_weight');
        const rate = Utils.getValue('k_dose_rate');
        const volume = Utils.getValue('k_dose_volume');

        if (!dose || dose <= 0) { alert("Please enter a valid dose."); return; }
        if (!weight || weight <= 0) { alert("Please enter a valid weight."); return; }
        if (!rate || rate <= 0) { alert("Please enter a valid fluid rate."); return; }
        if (!volume || volume <= 0) { alert("Please enter a valid bag volume."); return; }

        const meqPerL = (dose * weight * 1000) / rate;
        const addToBag = meqPerL * (volume / 1000);
        const concEl = document.getElementById('k_dose_conc');
        const warnEl = document.getElementById('k_dose_warn');
        concEl.innerText = `${meqPerL.toFixed(2)} mEq/L`;
        document.getElementById('k_dose_math').innerText =
            `mEq/L = (${dose} x ${weight} x 1000) / ${rate} = ${meqPerL.toFixed(2)}; ` +
            `mEq to add = ${meqPerL.toFixed(2)} x (${volume} / 1000) = ${addToBag.toFixed(2)}`;
        document.getElementById('k_dose_add').innerText = `${addToBag.toFixed(2)} mEq`;
        if (meqPerL > 60) {
            concEl.style.color = "#C62828";
            concEl.style.fontWeight = "700";
            warnEl.style.color = "#C62828";
            warnEl.style.fontWeight = "700";
            warnEl.innerText = "Warning: exceeds 60 mEq/L";
        } else {
            concEl.style.color = "";
            concEl.style.fontWeight = "";
            warnEl.style.color = "";
            warnEl.style.fontWeight = "";
            warnEl.innerText = "Below 60 mEq/L";
        }
        Utils.showResult('k_dose_result');
    }
};

// Links like treatment-contingencies.html#tx_heparin highlight that protocol.
function focusProtocolBlockFromHash() {
    const block = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (!block || !block.classList.contains('protocol-block')) return;
    block.classList.add('is-focused');
    window.requestAnimationFrame(() => block.scrollIntoView({ block: 'start' }));
    window.setTimeout(() => block.classList.remove('is-focused'), 2200);
}

document.addEventListener('DOMContentLoaded', () => {
    Utils.hideResult('k_supp_result');
    focusProtocolBlockFromHash();
    initPage();
});
