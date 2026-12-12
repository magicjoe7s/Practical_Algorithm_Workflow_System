// Page code for tools/ pages using: bsa.
// --- BODY SURFACE AREA (BSA) ---
Calculators.BSA = {
    coefficients: {
        Dog: 0.101,
        Cat: 0.100
    },
    charts: {
        Dog: `Weight (kg)    BSA (m2)
0.5            0.064
1.0            0.101
1.5            0.132
2.0            0.160
2.5            0.186
3.0            0.210
3.5            0.233
4.0            0.255
4.5            0.275
5.0            0.295
6.0            0.333
7.0            0.370
8.0            0.404
9.0            0.437
10.0           0.469
11.0           0.500
12.0           0.529
13.0           0.558
14.0           0.587
15.0           0.614
16.0           0.641
17.0           0.668
18.0           0.694
19.0           0.719
20.0           0.744
21.0           0.769
22.0           0.793
23.0           0.817
24.0           0.840
25.0           0.864
26.0           0.886
27.0           0.909
28.0           0.931
29.0           0.953
30.0           0.975
31.0           0.997
32.0           1.018
33.0           1.039
34.0           1.060
35.0           1.081
36.0           1.101
37.0           1.121
38.0           1.142
39.0           1.162
40.0           1.181
41.0           1.201
42.0           1.220
43.0           1.240
44.0           1.259
45.0           1.278
46.0           1.297
47.0           1.315
48.0           1.334
49.0           1.352
50.0           1.371
51.0           1.389
52.0           1.407
53.0           1.425
54.0           1.443
55.0           1.461`,
        Cat: `Weight (kg)    BSA (m2)
0.5            0.063
1.0            0.100
1.5            0.131
2.0            0.159
2.5            0.184
3.0            0.208
3.5            0.231
4.0            0.252
4.5            0.273
5.0            0.292
5.5            0.312
6.0            0.330
6.5            0.348
7.0            0.366
7.5            0.383
8.0            0.400
8.5            0.416
9.0            0.433
9.5            0.449
10.0           0.464
10.5           0.479
11.0           0.495
11.5           0.509
12.0           0.524`
    },
    lastRes: "",
    calculate: () => {
        const species = document.getElementById('bsa_species').value;
        const weight = Utils.getValue('bsa_weight');
        Utils.clearError('bsa');

        try {
            const calculation = PAWSCore.calculateBsa({ species, weight });
            Utils.setText('bsa_species_result', calculation.species);
            Utils.setText('bsa_weight_result', `${calculation.weight.toFixed(2)} kg`);
            Utils.setText('bsa_value_result', `${calculation.bsa.toFixed(3)} m2`);
            Utils.setText('bsa_equation_result', calculation.equation);
            Calculators.BSA.lastRes = calculation.text;
            Utils.showResult('bsa_result');
        } catch (error) {
            Utils.hideResult('bsa_result');
            Utils.showError('bsa', error.message, 'bsa_weight');
        }
    },
    updateChart: () => {
        const species = document.getElementById('bsa_species').value;
        document.getElementById('bsa_chart_label').innerText = `${species} reference chart`;
        document.getElementById('bsa_chart_output').value = Calculators.BSA.charts[species];
    },
    toggleChart: () => {
        Calculators.BSA.updateChart();
        document.getElementById('bsa_chart').classList.toggle('hidden');
    },
    reset: () => {
        document.getElementById('bsa_species').value = "Dog";
        document.getElementById('bsa_weight').value = "";
        Utils.setText('bsa_species_result', '--');
        Utils.setText('bsa_weight_result', '--');
        Utils.setText('bsa_value_result', '--');
        Utils.setText('bsa_equation_result', '--');
        document.getElementById('bsa_chart').classList.add('hidden');
        document.getElementById('bsa_chart_output').value = "";
        document.getElementById('bsa_chart_label').innerText = "";
        Utils.clearError('bsa');
        Utils.hideResult('bsa_result');
        Calculators.BSA.lastRes = "";
    },
    copy: () => Utils.copy(Calculators.BSA.lastRes, document.querySelector('#bsa .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.BSA.reset();
    initPage();
});
