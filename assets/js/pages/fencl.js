// Fencl acid-base page (tools/fencl.html).
// --- FENCL (Acid-Base) --- logic in src/math.js (PAWSMath.fencl)
Calculators.FENCL = {
    lastSummary: "",
    lastDetails: "",
    calculate: () => {
        Utils.clearError('fencl');
        try {
            const r = PAWSMath.fencl({
                sbe: Utils.getValue('fencl_sbe'),
                na: Utils.getValue('fencl_na'),
                cl: Utils.getValue('fencl_cl'),
                phos: Utils.getValue('fencl_ph'),
                lactate: Utils.getValue('fencl_lac'),
                albumin: Utils.getValue('fencl_alb')
            });
            document.getElementById('fencl_headline').textContent =
                `Unmeasured anions: ${r.formatted.unmeasuredAnions} mmol/L · Total Fencl correction: ${r.formatted.total} mmol/L`;
            document.getElementById('fencl_text_output').value = r.details;
            Calculators.FENCL.lastSummary = r.summary;
            Calculators.FENCL.lastDetails = r.details;
            Utils.showResult('fencl_result');
        } catch (e) {
            Utils.showError('fencl', e.message);
        }
    },
    reset: () => {
        document.querySelectorAll('#fencl input').forEach(i => i.value = '');
        document.getElementById('fencl_text_output').value = '';
        Calculators.FENCL.lastSummary = "";
        Calculators.FENCL.lastDetails = "";
        Utils.clearError('fencl');
        Utils.hideResult('fencl_result');
    },
    copy: (btn) => Utils.copy(Calculators.FENCL.lastSummary, btn),
    copyDetails: (btn) => Utils.copy(Calculators.FENCL.lastDetails, btn)
};

document.addEventListener('DOMContentLoaded', initPage);
