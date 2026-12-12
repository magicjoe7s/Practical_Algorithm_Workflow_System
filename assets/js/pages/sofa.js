// Page code for tools/ pages using: sofa.
// --- SOFA ---
Calculators.SOFA = {
    calculate: () => {
        const calculation = PAWSCore.calculateSofa({
            respiratory: Utils.getValue('sofa_resp'),
            coagulation: Utils.getValue('sofa_coag'),
            liver: Utils.getValue('sofa_liver'),
            cardiovascular: Utils.getValue('sofa_cv'),
            cns: Utils.getValue('sofa_cns'),
            renal: Utils.getValue('sofa_renal')
        });
        Utils.setText('sofa_total', `${calculation.total} / 24`);
        Utils.showResult('sofa_result');
        Calculators.SOFA.lastRes = calculation.text;
    },
    reset: () => {
        document.querySelectorAll('#sofa select').forEach(s => s.selectedIndex = 0);
        Utils.hideResult('sofa_result');
    },
    copy: () => Utils.copy(Calculators.SOFA.lastRes, document.querySelector('#sofa .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});
