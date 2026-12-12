// Page code for tools/ pages using: animal-trauma-triage.
// --- ATT ---
Calculators.ATT = {
    calculate: () => {
        const perf = Utils.getValue('att_perfusion');
        const card = Utils.getValue('att_cardiac');
        const resp = Utils.getValue('att_resp');
        const eye = Utils.getValue('att_eye');
        const skel = Utils.getValue('att_skel');
        const neuro = Utils.getValue('att_neuro');
        const species = document.getElementById('att_species').value;
        const total = perf + card + resp + eye + skel + neuro;
        const cutoff = species === 'dog' ? 6 : 5;
        const interpretation = total >= cutoff ? `Higher risk (score ≥ ${cutoff})` : `Lower risk (score < ${cutoff})`;
        Utils.setText('att_total', `${total} / 18`);
        Utils.setText('att_interpretation', interpretation + '. Higher scores indicate decreased likelihood of survival.');
        Utils.showResult('att_result');
        Calculators.ATT.lastRes = `ATT Score (${species}): ${total}/18 — ${interpretation}\n(Perf:${perf}, Card:${card}, Resp:${resp}, Eye:${eye}, Skel:${skel}, Neuro:${neuro})`;
    },
    reset: () => {
        document.querySelectorAll('#att select').forEach(s => s.selectedIndex = 0);
        Utils.hideResult('att_result');
    },
    copy: () => Utils.copy(Calculators.ATT.lastRes, document.querySelector('#att .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});
