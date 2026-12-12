// Page code for tools/ pages using: feline-shock-index.
// --- FSI ---
Calculators.FSI = {
    calculate: () => {
        Utils.clearError('fsi');
        try {
            const calculation = PAWSCore.calculateShockIndex({
                species: document.getElementById('fsi_species').value,
                heartRate: Utils.getValue('fsi_hr'),
                systolicBloodPressure: Utils.getValue('fsi_sbp')
            });
            Utils.setText('fsi_val', calculation.index);
            const div = document.getElementById('fsi_interpretation');
            div.innerText = calculation.interpretation;
            div.className = `alert-box ${calculation.severity}`;
            Utils.showResult('fsi_result');
            Calculators.FSI.lastRes = calculation.text;
        } catch (error) {
            Utils.hideResult('fsi_result');
            const focusId = Utils.getValue('fsi_hr') ? 'fsi_sbp' : 'fsi_hr';
            Utils.showError('fsi', error.message, focusId);
        }
    },
    reset: () => {
        document.querySelectorAll('#fsi input').forEach(i => i.value = '');
        Utils.clearError('fsi');
        Utils.hideResult('fsi_result');
    },
    copy: () => Utils.copy(Calculators.FSI.lastRes, document.querySelector('#fsi .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});
