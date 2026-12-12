// Page code for tools/ pages using: hospitalization-plan.
// --- HOSPITALIZATION PLAN ---
Calculators.HospPlan = {
    treatments: [
        { id: "hosplan_treat_hosp", text: "Hospitalization" },
        { id: "hosplan_treat_iv_catheter", text: "IV catheter placement" },
        { id: "hosplan_treat_iv_fluids", text: "IV fluids" },
        { id: "hosplan_treat_antibiotic", text: "Antibiotic therapy" },
        { id: "hosplan_treat_pain", text: "Pain management" },
        { id: "hosplan_treat_ng_tube", text: "Nasogastric tube placement" },
        { id: "hosplan_treat_cvc", text: "Central venous catheter placement" },
        { id: "hosplan_treat_oxygen", text: "Oxygen supplementation" },
        { id: "hosplan_treat_hf_oxygen", text: "High flow oxygen" },
        { id: "hosplan_treat_mech_vent", text: "Mechanical ventilation" },
        { id: "hosplan_treat_dialysis", text: "Dialysis/hemoperfusion" },
        { id: "hosplan_treat_as_needed", text: "Treatments as needed" },
        { id: "hosplan_treat_antiemetic", text: "Antiemetic therapy" }
    ],
    diagnostics: [
        { id: "hosplan_diag_cbc", text: "Complete blood count" },
        { id: "hosplan_diag_chemistry", text: "Serum chemistry" },
        { id: "hosplan_diag_coags", text: "Coagulation panel" },
        { id: "hosplan_diag_blood_type", text: "Blood Typing" },
        { id: "hosplan_diag_abd_xray", text: "Abdominal radiographs" },
        { id: "hosplan_diag_chest_xray", text: "Thoracic radiographs" },
        { id: "hosplan_diag_ua", text: "Urinalysis" },
        { id: "hosplan_diag_fna", text: "Fine needle aspirate" },
        { id: "hosplan_diag_ultrasound", text: "Abdominal ultrasound" },
        { id: "hosplan_diag_ct", text: "CT scan" },
        { id: "hosplan_diag_serial", text: "Serial diagnostics as needed" }
    ],
    standardTreatmentIds: ["hosplan_treat_hosp", "hosplan_treat_iv_catheter", "hosplan_treat_as_needed"],
    standardDiagnosticIds: ["hosplan_diag_serial"],
    icuTreatmentIds: [
        "hosplan_treat_hosp", "hosplan_treat_iv_catheter", "hosplan_treat_iv_fluids",
        "hosplan_treat_pain", "hosplan_treat_oxygen", "hosplan_treat_cvc", "hosplan_treat_as_needed"
    ],
    icuDiagnosticIds: [
        "hosplan_diag_cbc", "hosplan_diag_chemistry", "hosplan_diag_coags",
        "hosplan_diag_blood_type", "hosplan_diag_ua", "hosplan_diag_serial", "hosplan_diag_chest_xray"
    ],
    joinList: (items) => items.join(", "),
    parseLines: (value) => value.split("\n").map(s => s.trim()).filter(Boolean),
    selectedFrom: (items) => items.filter(item => {
        const cb = document.getElementById(item.id);
        return cb && cb.checked;
    }).map(item => item.text),
    updateUI: () => {
        const treatments = Calculators.HospPlan.selectedFrom(Calculators.HospPlan.treatments);
        const diagnostics = Calculators.HospPlan.selectedFrom(Calculators.HospPlan.diagnostics);
        Utils.setText('hosplan_treat_count', `${treatments.length} selected`);
        Utils.setText('hosplan_diag_count', `${diagnostics.length} selected`);
        Utils.setText('hosplan_treat_summary', treatments.length ? treatments.join(", ") : "No treatments selected.");
        Utils.setText('hosplan_diag_summary', diagnostics.length ? diagnostics.join(", ") : "No diagnostics selected.");
    },
    setGroup: (group, checked) => {
        const items = group === 'treatments' ? Calculators.HospPlan.treatments : Calculators.HospPlan.diagnostics;
        items.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb) cb.checked = checked;
        });
        Calculators.HospPlan.updateUI();
    },
    setAll: (checked) => {
        Calculators.HospPlan.treatments.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb) cb.checked = checked;
        });
        Calculators.HospPlan.diagnostics.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb) cb.checked = checked;
        });
        Calculators.HospPlan.updateUI();
    },
    applyPreset: (preset) => {
        const treatmentIds = preset === 'icu' ? Calculators.HospPlan.icuTreatmentIds : Calculators.HospPlan.standardTreatmentIds;
        const diagnosticIds = preset === 'icu' ? Calculators.HospPlan.icuDiagnosticIds : Calculators.HospPlan.standardDiagnosticIds;
        Calculators.HospPlan.treatments.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb) cb.checked = treatmentIds.includes(item.id);
        });
        Calculators.HospPlan.diagnostics.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb) cb.checked = diagnosticIds.includes(item.id);
        });
        Calculators.HospPlan.updateUI();
    },
    init: () => {
        [...Calculators.HospPlan.treatments, ...Calculators.HospPlan.diagnostics].forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb) cb.addEventListener('change', Calculators.HospPlan.updateUI);
        });
        Calculators.HospPlan.updateUI();
    },
    generate: () => {
        const selectedTreatments = [];
        const selectedDiagnostics = [];
        const outputParts = [];

        const consultValue = Utils.getText('hosplan_consult').trim();
        if (consultValue) outputParts.push(`Plan to consult ${consultValue} service`);

        Calculators.HospPlan.treatments.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb && cb.checked) selectedTreatments.push(item.text);
        });

        const additionalValue = Utils.getText('hosplan_additional').trim();
        if (additionalValue) selectedTreatments.push(...Calculators.HospPlan.parseLines(additionalValue));

        Calculators.HospPlan.diagnostics.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb && cb.checked) selectedDiagnostics.push(item.text);
        });

        const miscValue = Utils.getText('hosplan_misc').trim();
        if (miscValue) selectedDiagnostics.push(...Calculators.HospPlan.parseLines(miscValue));

        if (selectedTreatments.length) {
            const treatmentText = Calculators.HospPlan.joinList(selectedTreatments);
            outputParts.push(`Treatments (${treatmentText})`);
        }
        if (selectedDiagnostics.length) {
            const diagText = Calculators.HospPlan.joinList(selectedDiagnostics);
            outputParts.push(`Diagnostics (${diagText})`);
        }

        const transferValue = Utils.getText('hosplan_transfer').trim();
        if (transferValue) outputParts.push(`with transfer to ${transferValue} service`);

        if (!outputParts.length) {
            alert("Please make at least one selection or enter a service.");
            return;
        }

        const fullText = outputParts.join(" ");
        document.getElementById('hosplan_text_output').value = fullText;
        Calculators.HospPlan.lastRes = fullText;
        Utils.showResult('hosplan_result');
    },
    reset: () => {
        Calculators.HospPlan.applyPreset('standard');
        document.getElementById('hosplan_additional').value = "";
        document.getElementById('hosplan_misc').value = "";
        document.getElementById('hosplan_consult').value = "";
        document.getElementById('hosplan_transfer').value = "";
        document.getElementById('hosplan_text_output').value = "";
        Utils.hideResult('hosplan_result');
        Calculators.HospPlan.updateUI();
    },
    copy: () => Utils.copy(Calculators.HospPlan.lastRes, document.querySelector('#hosplan .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.HospPlan.init();
    Calculators.HospPlan.reset();
    initPage();
});
