// Page code for tools/ pages using: glasgow.
// --- GLASGOW ---
Calculators.Glasgow = {
    calculate: () => {
        const calculation = PAWSCore.calculateGlasgow({
            motor: Utils.getValue('gcs_motor'),
            brainstem: Utils.getValue('gcs_brain'),
            consciousness: Utils.getValue('gcs_loc')
        });
        Utils.setText('gcs_total', `${calculation.total} / 18`);
        const alert = document.getElementById('gcs_prognosis');
        alert.innerText = `${calculation.prognosis} Prognosis (${calculation.survival} Survival)\n${calculation.recommendation}`;
        alert.className = `alert-box ${calculation.severity}`;
        Utils.showResult('gcs_result');
        Calculators.Glasgow.lastRes = calculation.text;
    },
    reset: () => {
        document.querySelectorAll('#glasgow select').forEach(s => s.selectedIndex = 0);
        Utils.hideResult('gcs_result');
    },
    copy: () => Utils.copy(Calculators.Glasgow.lastRes, document.querySelector('#glasgow .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});
