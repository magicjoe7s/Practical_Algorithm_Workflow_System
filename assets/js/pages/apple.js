// Page code for tools/ pages using: apple.
// --- APPLE CALCULATOR (UPDATED FULL/FAST LOGIC) ---
Calculators.APPLE = {
    config: {
        APPLEfast: {
            maxScore: 50,
            prognosisCutoff: 25,
            mortality: { intercept: -7.549, coefficient: 0.291 },
            ranges: {
                glucose: [[0,84,7], [84,103,8], [103,165,9], [165,274,10], [274,9999,0]],
                albumin: [[0,2.6,8], [2.6,3.1,7], [3.1,3.3,6], [3.3,3.6,0], [3.6,99,2]],
                lactate: [[0,2.0,0], [2.0,8.0,4], [8.0,10.0,8], [10.0,999,12]],
                platelet: [[0,151,5], [151,201,6], [201,261,3], [261,421,0], [421,9999,1]],
                mentation: {0:0, 1:4, 2:6, 3:7, 4:14} // Map
            }
        },
        APPLEfull: {
            maxScore: 80,
            prognosisCutoff: 40,
            mortality: { intercept: -8.294, coefficient: 0.237 },
            ranges: {
                creatinine: [[0,0.63,0], [0.63,1.36,1], [1.36,2.27,8], [2.27,99,9]],
                wbc: [[0,5.1,9], [5.1,8.6,0], [8.6,18.1,2], [18.1,999,3]],
                albumin: [[0,2.6,8], [2.6,3.1,7], [3.1,3.3,6], [3.3,3.6,0], [3.6,99,2]],
                spo2: [[0,90,10], [90,95,4], [95,98,1], [98,101,0]],
                bilirubin: [[0,0.24,0], [0.24,0.47,6], [0.47,0.94,4], [0.94,99,3]],
                rr: [[0,25,0], [25,37,3], [37,49,5], [49,61,6], [61,999,5]],
                age: [[0,3,0], [3,6,6], [6,9,8], [9,99,7]],
                lactate: [[0,2.0,0], [2.0,8.0,4], [8.0,10.0,8], [10.0,999,12]],
                mentation: {0:0, 1:5, 2:7, 3:8, 4:13}, // Different map than Fast
                fluid: {0:0, 1:4, 2:3}
            }
        }
    },

    toggleMode: () => {
        const mode = document.querySelector('input[name="apple_mode"]:checked').value;
        if(mode === 'fast') {
            document.getElementById('apple_form_fast').classList.remove('hidden');
            document.getElementById('apple_form_full').classList.add('hidden');
        } else {
            document.getElementById('apple_form_fast').classList.add('hidden');
            document.getElementById('apple_form_full').classList.remove('hidden');
        }
        Utils.hideResult('apple_result');
    },

    getScore: (val, ranges) => {
        if (val === null) return 0;
        for(let r of ranges) {
            // range is [min, max, score]
            if(val >= r[0] && val < r[1]) return r[2];
        }
        return 0;
    },

    calculate: () => {
        const mode = document.querySelector('input[name="apple_mode"]:checked').value;
        const cfg = mode === 'fast' ? Calculators.APPLE.config.APPLEfast : Calculators.APPLE.config.APPLEfull;
        let total = 0;
        let inputsText = "";

        if (mode === 'fast') {
            const ment = Utils.getValue('apple_fast_mentation'); // 0-4 int
            const glu = Utils.getValue('apple_fast_glucose');
            const alb = Utils.getValue('apple_fast_albumin');
            const lac = Utils.getValue('apple_fast_lactate');
            const plt = Utils.getValue('apple_fast_platelet');

            if ([glu, alb, lac, plt].some(v => v === null)) { alert("Please fill all numeric fields."); return; }

            total += cfg.ranges.mentation[ment] || 0;
            total += Calculators.APPLE.getScore(glu, cfg.ranges.glucose);
            total += Calculators.APPLE.getScore(alb, cfg.ranges.albumin);
            total += Calculators.APPLE.getScore(lac, cfg.ranges.lactate);
            total += Calculators.APPLE.getScore(plt, cfg.ranges.platelet);
            
            inputsText = `(Glu:${glu}, Alb:${alb}, Lac:${lac}, Plt:${plt}, Ment:${ment})`;

        } else {
            const creat = Utils.getValue('apple_full_creat');
            const wbc = Utils.getValue('apple_full_wbc');
            const alb = Utils.getValue('apple_full_albumin');
            const spo2 = Utils.getValue('apple_full_spo2');
            const bili = Utils.getValue('apple_full_bili');
            const rr = Utils.getValue('apple_full_rr');
            const age = Utils.getValue('apple_full_age');
            const lac = Utils.getValue('apple_full_lactate');
            const ment = Utils.getValue('apple_full_mentation');
            const fluid = Utils.getValue('apple_full_fluid');

            if ([creat, wbc, alb, spo2, bili, rr, age, lac].some(v => v === null)) { alert("Please fill all numeric fields."); return; }

            total += Calculators.APPLE.getScore(creat, cfg.ranges.creatinine);
            total += Calculators.APPLE.getScore(wbc, cfg.ranges.wbc);
            total += Calculators.APPLE.getScore(alb, cfg.ranges.albumin);
            total += Calculators.APPLE.getScore(spo2, cfg.ranges.spo2);
            total += Calculators.APPLE.getScore(bili, cfg.ranges.bilirubin);
            total += Calculators.APPLE.getScore(rr, cfg.ranges.rr);
            total += Calculators.APPLE.getScore(age, cfg.ranges.age);
            total += Calculators.APPLE.getScore(lac, cfg.ranges.lactate);
            total += cfg.ranges.mentation[ment] || 0;
            total += cfg.ranges.fluid[fluid] || 0;

            inputsText = `Full Score Inputs`; 
        }

        // Probability P = 1 / (1 + e^(-(intercept + coeff*score)))
        // (Note: AHK uses P = e^R / (1 + e^R) which is the same as 1 / (1 + e^-R))
        const R = cfg.mortality.intercept + (cfg.mortality.coefficient * total);
        const prob = 1 / (1 + Math.exp(-R));
        const mortPct = (prob * 100).toFixed(1);

        const prognosis = total > cfg.prognosisCutoff 
            ? `Worse prognosis (Score > ${cfg.prognosisCutoff})` 
            : `Better prognosis (Score ≤ ${cfg.prognosisCutoff})`;

        Utils.setText('apple_score_val', `${total} / ${cfg.maxScore}`);
        Utils.setText('apple_mortality_val', `${mortPct}%`);
        Utils.setText('apple_prognosis_text', prognosis);
        Utils.showResult('apple_result');

        Calculators.APPLE.lastRes = `APPLE Score (${mode === 'fast' ? 'Fast' : 'Full'}): ${total}/${cfg.maxScore}\n${prognosis}\nEst. Mortality: ${mortPct}%\n${inputsText}`;
    },
    reset: () => {
        document.querySelectorAll('#apple input').forEach(i => i.value = '');
        document.getElementById('apple_fast_mentation').selectedIndex = 0;
        document.getElementById('apple_full_mentation').selectedIndex = 0;
        document.getElementById('apple_full_fluid').selectedIndex = 0;
        Utils.hideResult('apple_result');
    },
    copy: () => Utils.copy(Calculators.APPLE.lastRes, document.querySelector('#apple .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});
