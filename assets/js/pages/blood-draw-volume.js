// Page code for tools/ pages using: blood-draw-volume.
// --- VAMPIRE (Blood Draw) ---
Calculators.Vampire = {
    formatMlValue: (value) => {
        const rounded = Math.round(value * 10) / 10;
        return Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1);
    },
    estimateDraw: () => {
        const cbc = Utils.getValue('vamp_cbc_runs');
        const gas = Utils.getValue('vamp_gas_runs');
        const vector = document.getElementById('vamp_vector_panel').checked;
        const cbcRuns = cbc === null ? 0 : cbc;
        const gasRuns = gas === null ? 0 : gas;

        if (cbcRuns < 0 || gasRuns < 0) {
            alert("Enter valid non-negative test counts.");
            return "__invalid__";
        }
        if (!Number.isInteger(cbcRuns) || !Number.isInteger(gasRuns)) {
            alert("Use whole numbers for test counts.");
            return "__invalid__";
        }
        if (cbcRuns === 0 && gasRuns === 0 && !vector) {
            return "";
        }

        const minTotal = (cbcRuns * 0.5) + (gasRuns * 0.3) + (vector ? 1.0 : 0);
        const maxTotal = (cbcRuns * 1.0) + (gasRuns * 1.0) + (vector ? 2.5 : 0);
        const details = [];
        if (cbcRuns > 0) details.push(`  CBC/Chemistry: ${cbcRuns} run(s) at 0.5-1.0 mL each`);
        if (gasRuns > 0) details.push(`  Blood gas: ${gasRuns} run(s) at 0.3-1.0 mL each`);
        if (vector) details.push(`  Vector borne panel: 1.0-2.5 mL`);

        return {
            min: Calculators.Vampire.formatMlValue(minTotal),
            max: Calculators.Vampire.formatMlValue(maxTotal),
            details: details.join("\n")
        };
    },
    calculate: () => {
        const species = document.getElementById('vamp_species').value;
        const weight = Utils.getValue('vamp_weight');
        if (!weight || weight <= 0) { alert("Please enter a valid positive weight."); return; }
        const rates = species === "Dog" ? { lower: 80, upper: 90 } : { lower: 50, upper: 60 };
        const dailyPct = 0.01;
        const weeklyPct = 0.075;
        const tbvLower = Math.floor(weight * rates.lower);
        const tbvUpper = Math.ceil(weight * rates.upper);
        const rawSddLower = weight * rates.lower * dailyPct;
        const rawSddUpper = weight * rates.upper * dailyPct;
        const rawSwdLower = weight * rates.lower * weeklyPct;
        const rawSwdUpper = weight * rates.upper * weeklyPct;
        let sddLower, sddUpper, swdLower, swdUpper;
        if (weight <= 5) {
            sddLower = rawSddLower.toFixed(1); sddUpper = rawSddUpper.toFixed(1);
            swdLower = rawSwdLower.toFixed(1); swdUpper = rawSwdUpper.toFixed(1);
        } else {
            sddLower = Math.floor(rawSddLower); sddUpper = Math.ceil(rawSddUpper);
            swdLower = Math.floor(rawSwdLower); swdUpper = Math.ceil(rawSwdUpper);
        }
        const estimatedDraw = Calculators.Vampire.estimateDraw();
        if (estimatedDraw === "__invalid__") return;
        let result = `1. Total Blood Volume:\t${tbvLower} - ${tbvUpper} mL\n`;
        result += `2. Safe Daily Draw (1%):\t${sddLower} - ${sddUpper} mL\n`;
        result += `3. Safe Weekly Draw (7.5%):\t${swdLower} - ${swdUpper} mL\n\n`;
        if (estimatedDraw) {
            result += `Estimated Blood Drawn:\t${estimatedDraw.min} - ${estimatedDraw.max} mL\n`;
            result += `${estimatedDraw.details}\n\n`;
        }
        result += `Note: TBV is whole mL. Safe draws are whole mL for >5kg animals,\nand precise to 1 decimal place for <=5kg animals.`;
        document.getElementById('vamp_text_output').value = result;
        Calculators.Vampire.lastRes = result;
        Utils.showResult('vamp_result');
    },
    reset: () => {
        document.getElementById('vamp_weight').value = '';
        document.getElementById('vamp_cbc_runs').value = '';
        document.getElementById('vamp_gas_runs').value = '';
        document.getElementById('vamp_vector_panel').checked = false;
        document.getElementById('vamp_text_output').value = '';
        Utils.hideResult('vamp_result');
    },
    copy: () => Utils.copy(Calculators.Vampire.lastRes, document.querySelector('#vampire .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});
