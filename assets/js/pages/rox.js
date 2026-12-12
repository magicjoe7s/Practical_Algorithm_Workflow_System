// Page code for tools/ pages using: rox.
// --- ROX --- logic in src/math.js (PAWSMath.calculateRox)
Calculators.ROX = {
    mode: "SpO2",
    modified: false,
    lastRes: "",
    setMode: (mode) => {
        Calculators.ROX.mode = mode;
        document.querySelectorAll('#rox .mode-btn[data-mode]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
        });
        document.getElementById('rox_spo2_group').classList.toggle('hidden', !(mode === "SpO2" || mode === "Both"));
        document.getElementById('rox_pao2_group').classList.toggle('hidden', !(mode === "PaO2" || mode === "Both"));
    },
    setModified: (enabled) => {
        Calculators.ROX.modified = enabled;
        const btn = document.getElementById('rox_modified_btn');
        btn.textContent = `Modified ROX: ${enabled ? "On" : "Off"}`;
        btn.classList.toggle('active', enabled);
        btn.setAttribute('aria-pressed', String(enabled));
        document.getElementById('rox_hr_group').classList.toggle('hidden', !enabled);
        if (!enabled) document.getElementById('rox_hr').value = "";
    },
    toggleCustomHours: () => {
        const tl = document.getElementById('rox_timeline').value;
        const group = document.getElementById('rox_custom_group');
        group.classList.toggle('hidden', tl !== 'custom');
        if (tl !== 'custom') document.getElementById('rox_custom_hours').value = "";
        // Time 0 is the baseline, so there is nothing to compare it with.
        const deltaCheck = document.getElementById('rox_delta_check');
        const isBaseline = tl === "0";
        if (isBaseline) deltaCheck.checked = false;
        deltaCheck.disabled = isBaseline;
        Calculators.ROX.toggleDelta();
    },
    toggleDelta: () => {
        const enabled = document.getElementById('rox_delta_check').checked;
        document.getElementById('rox_delta_group').classList.toggle('hidden', !enabled);
        if (!enabled) document.getElementById('rox_prev_rox').value = "";
    },
    calculate: () => {
        Utils.clearError('rox');
        const mode = Calculators.ROX.mode;
        const tl = document.getElementById('rox_timeline').value;
        let hours;
        if (tl === "custom") {
            hours = Utils.getValue('rox_custom_hours');
            if (hours === null || hours <= 0) {
                Utils.showError('rox', "Custom hours must be greater than 0. For time 0, choose '0 hours (HFNO start)'.", 'rox_custom_hours');
                return;
            }
        } else {
            hours = parseFloat(tl);
        }
        const deltaEnabled = document.getElementById('rox_delta_check').checked;
        const prevRox = Utils.getValue('rox_prev_rox');
        if (deltaEnabled && prevRox === null) {
            Utils.showError('rox', "Delta selected. Provide previous ROX (T0).", 'rox_prev_rox');
            return;
        }
        try {
            const r = PAWSMath.calculateRox({
                spo2: mode === "PaO2" ? null : Utils.getValue('rox_spo2'),
                pao2: mode === "SpO2" ? null : Utils.getValue('rox_pao2'),
                fio2: Utils.getValue('rox_fio2'),
                respiratoryRate: Utils.getValue('rox_rr'),
                hours,
                modified: Calculators.ROX.modified,
                heartRate: Utils.getValue('rox_hr'),
                previousRox: deltaEnabled ? prevRox : null
            });
            document.getElementById('rox_text_output').value = r.text;
            Calculators.ROX.lastRes = r.summary;
            Utils.showResult('rox_result');
        } catch (e) {
            Utils.showError('rox', e.message);
        }
    },
    reset: () => {
        document.querySelectorAll('#rox input[type="number"]').forEach(i => i.value = '');
        document.getElementById('rox_timeline').value = "3";
        document.getElementById('rox_delta_check').checked = false;
        Calculators.ROX.toggleCustomHours();
        Calculators.ROX.setMode("SpO2");
        Calculators.ROX.setModified(false);
        Utils.clearError('rox');
        Utils.hideResult('rox_result');
    },
    copy: () => Utils.copy(Calculators.ROX.lastRes, document.querySelector('#rox .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.ROX.reset();
    initPage();
});
