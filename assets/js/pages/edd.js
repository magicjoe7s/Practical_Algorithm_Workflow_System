// Page code for tools/ pages using: edd.
// --- EDD (LVDd) ---
Calculators.EDD = {
    config: {
        minWeight: 2.0,
        maxWeight: 75.0,
        minMeasured: 0.5,
        maxMeasured: 10.0,
        decimalPlaces: 2
    },
    table: [
        { weight: 2, mean: 1.7, min: 1.5, max: 2.0 },
        { weight: 3.5, mean: 2.1, min: 1.7, max: 2.4 },
        { weight: 5, mean: 2.3, min: 2.0, max: 2.7 },
        { weight: 7.5, mean: 2.6, min: 2.2, max: 3.1 },
        { weight: 10, mean: 2.9, min: 2.4, max: 3.4 },
        { weight: 12.5, mean: 3.1, min: 2.6, max: 3.7 },
        { weight: 15, mean: 3.3, min: 2.8, max: 3.9 },
        { weight: 17.5, mean: 3.5, min: 2.9, max: 4.1 },
        { weight: 20, mean: 3.6, min: 3.1, max: 4.3 },
        { weight: 22.5, mean: 3.8, min: 3.2, max: 4.4 },
        { weight: 25, mean: 3.9, min: 3.3, max: 4.6 },
        { weight: 27.5, mean: 4.0, min: 3.4, max: 4.7 },
        { weight: 30, mean: 4.1, min: 3.5, max: 4.9 },
        { weight: 32.5, mean: 4.2, min: 3.6, max: 5.0 },
        { weight: 35, mean: 4.3, min: 3.7, max: 5.1 },
        { weight: 40, mean: 4.5, min: 3.8, max: 5.3 },
        { weight: 45, mean: 4.7, min: 4.0, max: 5.6 },
        { weight: 50, mean: 4.9, min: 4.1, max: 5.7 },
        { weight: 55, mean: 5.0, min: 4.2, max: 5.9 },
        { weight: 60, mean: 5.2, min: 4.4, max: 6.1 },
        { weight: 65, mean: 5.3, min: 4.5, max: 6.3 },
        { weight: 70, mean: 5.4, min: 4.6, max: 6.4 },
        { weight: 75, mean: 5.5, min: 4.7, max: 6.5 }
    ],
    lastRes: "",
    closest: (weight) => {
        let closest = null;
        let minDiff = Infinity;
        for (const entry of Calculators.EDD.table) {
            const diff = Math.abs(weight - entry.weight);
            if (diff < minDiff) {
                minDiff = diff;
                closest = entry;
            }
        }
        if (!closest) { throw new Error("EDD reference table is empty."); }
        return {
            mean: closest.mean,
            min: closest.min,
            max: closest.max,
            roundedWeight: closest.weight
        };
    },
    interpret: (measured, reference) => {
        const rangeSize = reference.max - reference.min;
        const lowerQuartile = reference.min + (rangeSize * 0.25);
        const upperQuartile = reference.max - (rangeSize * 0.25);
        const decimals = Calculators.EDD.config.decimalPlaces;

        if (measured < reference.min) {
            return {
                status: "LOW",
                details: `Below normal range (< ${reference.min.toFixed(decimals)} cm)`
            };
        }
        if (measured > reference.max) {
            return {
                status: "HIGH",
                details: `Above normal range (> ${reference.max.toFixed(decimals)} cm)`
            };
        }
        if (measured < lowerQuartile) {
            return {
                status: "LOW NORMAL",
                details: `Lower 25% of normal range (${reference.min.toFixed(decimals)} - ${lowerQuartile.toFixed(decimals)} cm)`
            };
        }
        if (measured > upperQuartile) {
            return {
                status: "HIGH NORMAL",
                details: `Upper 25% of normal range (${upperQuartile.toFixed(decimals)} - ${reference.max.toFixed(decimals)} cm)`
            };
        }
        return {
            status: "NORMAL",
            details: `Within middle 50% of normal range (${lowerQuartile.toFixed(decimals)} - ${upperQuartile.toFixed(decimals)} cm)`
        };
    },
    calculate: () => {
        const weight = Utils.getValue('edd_weight');
        if (!weight || weight <= 0) { alert("Please enter a valid weight."); return; }

        const config = Calculators.EDD.config;
        if (weight < config.minWeight || weight > config.maxWeight) {
            alert(`Please enter a weight between ${config.minWeight.toFixed(1)} and ${config.maxWeight.toFixed(1)} kg.`);
            return;
        }

        const measuredStr = document.getElementById('edd_measured').value.trim();
        let hasMeasured = false;
        let measured = 0;

        if (measuredStr !== "") {
            measured = parseFloat(measuredStr);
            if (!Number.isFinite(measured) || measured <= 0 || measured < config.minMeasured || measured > config.maxMeasured) {
                alert(`Please enter a measured EDD between ${config.minMeasured.toFixed(1)} and ${config.maxMeasured.toFixed(1)} cm.`);
                return;
            }
            hasMeasured = true;
        }

        const eddData = Calculators.EDD.closest(weight);
        const decimals = config.decimalPlaces;
        let output = `Patient Weight: ${weight.toFixed(1)} kg`;
        if (weight !== eddData.roundedWeight) {
            output += ` (Ref: ${eddData.roundedWeight.toFixed(1)} kg)`;
        }
        output += `\nLVDd Mean: ${eddData.mean.toFixed(decimals)} cm`;
        output += `\nNormal Range: ${eddData.min.toFixed(decimals)} - ${eddData.max.toFixed(decimals)} cm`;

        if (hasMeasured) {
            const interpretation = Calculators.EDD.interpret(measured, eddData);
            output += `\nMeasured: ${measured.toFixed(decimals)} cm`;
            output += `\nStatus: ${interpretation.status}`;
            if (interpretation.details) output += `\nDetails: ${interpretation.details}`;
        }

        document.getElementById('edd_text_output').value = output;
        Calculators.EDD.lastRes = output;
        Utils.showResult('edd_result');
    },
    reset: () => {
        document.getElementById('edd_weight').value = '';
        document.getElementById('edd_measured').value = '';
        document.getElementById('edd_text_output').value = '';
        Utils.hideResult('edd_result');
    },
    copy: () => Utils.copy(Calculators.EDD.lastRes, document.querySelector('#edd .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});
