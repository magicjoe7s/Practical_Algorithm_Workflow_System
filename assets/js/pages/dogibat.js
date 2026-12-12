// Page code for tools/ pages using: dogibat.
// --- DOGIBAT ---
Calculators.DOGiBAT = {
    categories: [
        {
            key: 'skin',
            label: 'Skin',
            options: [
                { text: '0 - No', score: 0 },
                { text: '1 - Petechiae/ecchymoses at a single site', score: 1 },
                { text: '2 - Petechiae/ecchymoses at >1 anatomic site', score: 2 }
            ]
        },
        {
            key: 'catheter_bleed',
            label: 'Catheter/venipuncture/other cutaneous bleed',
            options: [
                { text: '0 - No', score: 0 },
                { text: '1 - Self-limiting and <5 minutes', score: 1 },
                { text: '2 - >5 minutes and/or requires intervention to control', score: 2 }
            ]
        },
        {
            key: 'oral_mucosa',
            label: 'Oral mucosa',
            options: [
                { text: '0 - No', score: 0 },
                { text: '1 - Petechiae', score: 1 },
                { text: '2 - Frank hemorrhage', score: 2 }
            ]
        },
        {
            key: 'intraocular',
            label: 'Intraocular',
            options: [
                { text: '0 - No', score: 0 },
                { text: '1 - Funduscopic', score: 1 },
                { text: '2 - Hyphema', score: 2 }
            ]
        },
        {
            key: 'epistaxis',
            label: 'Epistaxis',
            options: [
                { text: '0 - No', score: 0 },
                { text: '1 - Unilateral and <5 minutes', score: 1 },
                { text: '2 - Bilateral or >5 minutes', score: 2 }
            ]
        },
        {
            key: 'gastrointestinal',
            label: 'Gastrointestinal',
            options: [
                { text: '0 - Occult blood negative', score: 0 },
                { text: '1 - Occult blood positive', score: 1 },
                { text: '2 - Hematemesis, hematochezia, or melena', score: 2 }
            ]
        },
        {
            key: 'urinary',
            label: 'Urinary',
            options: [
                { text: '0 - No', score: 0 },
                { text: '1 - Microscopic (dipstick)', score: 1 },
                { text: '2 - Macroscopic', score: 2 }
            ]
        },
        {
            key: 'pulmonary_hemorrhage',
            label: 'Pulmonary hemorrhage (suspected/observed)',
            options: [
                { text: '0 - No', score: 0 },
                { text: '2 - Yes', score: 2 }
            ]
        },
        {
            key: 'intracranial_hemorrhage',
            label: 'Intracranial hemorrhage (suspected/observed)',
            options: [
                { text: '0 - No', score: 0 },
                { text: '2 - Yes', score: 2 }
            ]
        }
    ],
    lastRes: "",
    getSeverity: (total) => {
        if (total === 0) return { label: 'No active bleeding detected', cls: 'normal' };
        if (total <= 3) return { label: 'Mild bleeding', cls: 'warning' };
        if (total <= 7) return { label: 'Moderate bleeding', cls: 'warning' };
        return { label: 'Severe bleeding', cls: 'critical' };
    },
    buildSummary: (total, severity, selectedResults) => {
        let summary = `DOGiBAT Score: ${total}\n`;
        summary += `Severity: ${severity}\n`;
        summary += `Breakdown:\n`;
        selectedResults.forEach((result) => {
            summary += `- ${result.label}: ${result.text}\n`;
        });
        return summary.trim();
    },
    calculate: () => {
        const selectedResults = [];
        let total = 0;

        for (const category of Calculators.DOGiBAT.categories) {
            const select = document.getElementById(`dogibat_${category.key}`);
            if (!select) {
                alert(`Configuration error: Missing control for ${category.label}`);
                return;
            }

            const selectedOption = category.options[select.selectedIndex];
            if (!selectedOption) {
                alert(`Invalid selection for ${category.label}`);
                select.focus();
                return;
            }

            total += selectedOption.score;
            selectedResults.push({
                label: category.label,
                text: selectedOption.text,
                score: selectedOption.score
            });
        }

        const severity = Calculators.DOGiBAT.getSeverity(total);
        Utils.setText('dogibat_total', String(total));
        Utils.setText('dogibat_severity', severity.label);

        const alertBox = document.getElementById('dogibat_alert');
        alertBox.innerText = severity.label;
        alertBox.className = `alert-box ${severity.cls}`;

        const summary = Calculators.DOGiBAT.buildSummary(total, severity.label, selectedResults);
        document.getElementById('dogibat_text_output').value = summary;
        Calculators.DOGiBAT.lastRes = summary;
        Utils.showResult('dogibat_result');
    },
    reset: () => {
        document.querySelectorAll('#dogibat select').forEach((select) => {
            select.selectedIndex = 0;
        });
        Utils.setText('dogibat_total', '--');
        Utils.setText('dogibat_severity', '--');
        const alertBox = document.getElementById('dogibat_alert');
        alertBox.innerText = 'No active bleeding detected';
        alertBox.className = 'alert-box normal';
        document.getElementById('dogibat_text_output').value = '';
        Calculators.DOGiBAT.lastRes = "";
        Utils.hideResult('dogibat_result');
    },
    copy: () => Utils.copy(Calculators.DOGiBAT.lastRes, document.querySelector('#dogibat .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.DOGiBAT.reset();
    initPage();
});
