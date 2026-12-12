// Page code for tools/ pages using: sedation-protocol.
// --- SEDATION PROTOCOL ---
Calculators.Sedation = {
    meds: [
        { id: "sed_alfaxalone", name: "alfaxalone", unit: "mg/kg" },
        { id: "sed_butorphanol", name: "butorphanol", unit: "mg/kg" },
        { id: "sed_dexmedetomidine", name: "dexmedetomidine", unit: "mcg/kg" },
        { id: "sed_ketamine", name: "ketamine", unit: "mg/kg" },
        { id: "sed_methadone", name: "methadone", unit: "mg/kg" },
        { id: "sed_midazolam", name: "midazolam", unit: "mg/kg" }
    ],
    roundToTenth: (value) => Math.round(value * 10) / 10,
    formatTotal: (value) => {
        const rounded = Calculators.Sedation.roundToTenth(value);
        return rounded.toFixed(1);
    },
    calculate: () => {
        const weight = Utils.getValue('sed_weight');
        if (!weight || weight <= 0) { alert("Please enter a valid weight."); return; }
        const format = document.getElementById('sed_format').value;
        const lines = [];

        Calculators.Sedation.meds.forEach(med => {
            const dose = Utils.getValue(`${med.id}_dose`);
            const routeEl = document.getElementById(`${med.id}_route`);
            const route = routeEl ? routeEl.value : "";
            if (dose !== null) {
                const unitLabel = med.unit === "mcg/kg" ? "mcg" : "mg";
                const total = Calculators.Sedation.formatTotal(dose * weight);
                lines.push(`${med.name} ${dose} ${med.unit} ${route} (${total} ${unitLabel})`);
            }
        });

        const otherName = Utils.getText('sed_other_name').trim();
        const otherDose = Utils.getValue('sed_other_dose');
        const otherRouteEl = document.getElementById('sed_other_route');
        const otherRoute = otherRouteEl ? otherRouteEl.value : "";
        if (otherName && otherDose !== null) {
            const total = Calculators.Sedation.formatTotal(otherDose * weight);
            lines.push(`${otherName} ${otherDose} mg/kg ${otherRoute} (${total} mg)`);
        }

        if (!lines.length) { alert("Enter at least one medication dose."); return; }

        let output = "";
        if (format === "Instinct") {
            output = lines.map(line => `- ${line}`).join("\n");
        } else {
            output = `- ${lines.join(", ")}`;
        }

        document.getElementById('sed_text_output').value = output;
        Calculators.Sedation.lastRes = output;
        Utils.showResult('sed_result');
    },
    reset: () => {
        document.getElementById('sed_weight').value = "";
        document.getElementById('sed_format').value = "Instinct";
        Calculators.Sedation.meds.forEach(med => {
            const doseEl = document.getElementById(`${med.id}_dose`);
            const routeEl = document.getElementById(`${med.id}_route`);
            if (doseEl) doseEl.value = "";
            if (routeEl) routeEl.value = "IV";
        });
        document.getElementById('sed_other_name').value = "";
        document.getElementById('sed_other_dose').value = "";
        document.getElementById('sed_other_route').value = "IV";
        document.getElementById('sed_text_output').value = "";
        Utils.hideResult('sed_result');
    },
    copy: () => Utils.copy(Calculators.Sedation.lastRes, document.querySelector('#sedation .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.Sedation.reset();
    initPage();
});
