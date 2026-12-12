// Page code for tools/ pages using: fluid-rate.
// --- FLUIDS ---
Calculators.Fluids = {
    calculate: () => {
        const health = document.getElementById('flu_health').value;
        const species = document.getElementById('flu_species').value;
        const weight = Utils.getValue('flu_weight');
        Utils.clearError('fluids');

        try {
            const calculation = PAWSCore.calculateFluidRate({ health, species, weight });
            document.getElementById('flu_text_output').value = calculation.text;
            Calculators.Fluids.lastRes = calculation.text;
            Utils.showResult('flu_result');
        } catch (error) {
            Utils.hideResult('flu_result');
            Utils.showError('fluids', error.message, 'flu_weight');
        }
    },
    reset: () => {
        document.getElementById('flu_weight').value = '';
        document.getElementById('flu_text_output').value = '';
        Utils.clearError('fluids');
        Utils.hideResult('flu_result');
    },
    copy: () => Utils.copy(Calculators.Fluids.lastRes, document.querySelector('#fluids .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});
