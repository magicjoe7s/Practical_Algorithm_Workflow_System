// Page code for tools/ pages using: nutrition-support.
// --- NUTRITION SUPPORT ---
(function(){
    const PO_DATA = {
        Dog: [
            { n: "RC GI Low Fat (dry)", k: 3.227 },
            { n: "RC GI Low Fat (wet)", k: 0.910 },
            { n: "Purina EN (dry)", k: 3.800 },
            { n: "Purina EN (wet)", k: 1.139 },
            { n: "RC Hydrolyzed protein (wet)", k: 1.016 },
            { n: "Purina Puppy (wet)", k: 1.19 },
            { n: "Purina NF (wet)", k: 1.04 },
            { n: "RC Hepatic", k: 1.37 },
            { n: "Hills i/d (wet)", k: 1.04 },
            { n: "Hills k/d (wet)", k: 1.04 },
            { n: "Hills g/d (wet)", k: 1.05 },
            { n: "Hills z/d", k: 0.97 },
            { n: "Purina HA (dry)", k: 3.782 },
            { n: "Purina HA (wet)", k: 0.905 },
            { n: "Ultamino (dry)", k: 3.766 },
            { n: "Hills a/d", k: 1.2 },
            { n: "Chicken", k: 1.84 }
        ],
        Cat: [
            { n: "Chicken", k: 1.84 },
            { n: "EN (fel wet)", k: 1.02 },
            { n: "EN (fel dry)", k: 3.8 },
            { n: "Hills i/d (fel wet)", k: 1.11 },
            { n: "Hills i/d (fel dry)", k: 4.04 },
            { n: "Purina DM (fel wet)", k: 1.04 },
            { n: "Purina NF (fel wet)", k: 1.05 },
            { n: "Purina NF (fel dry)", k: 4.09 },
            { n: "Hills k/d (fel wet)", k: 1.17 },
            { n: "Hills c/d (fel wet)", k: 1.14 },
            { n: "Hills m/d (fel wet)", k: 1.11 },
            { n: "RC SO (fel dry)", k: 3.71 }
        ],
        Defaults: {
            Dog: ["RC GI Low Fat (dry)", "RC GI Low Fat (wet)", "Purina EN (wet)", "RC Hydrolyzed protein (wet)"],
            Cat: ["Chicken", "EN (fel wet)", "EN (fel dry)", "Hills i/d (fel wet)", "Hills i/d (fel dry)"]
        }
    };
    const TUBE_PRESETS = [
        { name: "Royal Canin Recovery Liquid", kcal: "1.0" },
        { name: "Royal Canin Gastrointestinal Low Fat Liquid", kcal: "1.0" },
        { name: "Royal Canin Renal Liquid", kcal: "1.0" },
        { name: "Royal Canin Hepatic Liquid", kcal: "1.0" },
        { name: "Royal Canin GI Liquid / GI High Energy", kcal: "1.0" },
        { name: "Clinicare Canine/Feline (Abbott)", kcal: "1.0" },
        { name: "RF Liquid Diet (Abbott)", kcal: "1.0" },
        { name: "Vivonex RTF", kcal: "1.0" },
        { name: "Peptamen AF", kcal: "1.2" }
    ];
    const START_RER_OPTIONS = [25, 33, 50, 75, 100];
    const DEFAULT_TUBE_PRESET = "Royal Canin Gastrointestinal Low Fat Liquid";
    let poCustomDiets = [];

    const todayString = () => {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${now.getFullYear()}-${month}-${day}`;
    };

    const parseLocalDate = (value) => {
        const [year, month, day] = value.split('-').map(Number);
        return new Date(year, month - 1, day);
    };

    const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

    const formatDateShort = (date) => date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });

    const roundToTenth = (value) => Math.round(value * 10) / 10;

    const setResult = (text) => {
        document.getElementById('ns_text_output').value = text;
        Calculators.NutritionSupport.lastRes = text;
        Utils.showResult('ns_result');
    };

    const tubePresetByName = (name) => TUBE_PRESETS.find((preset) => preset.name === name);

    Calculators.NutritionSupport = {
        init: () => {
            Calculators.NutritionSupport.populateTubePresets();
            Calculators.NutritionSupport.reset();
        },

        setMode: (mode) => {
            document.querySelectorAll('#ns_mode_buttons .mode-btn').forEach((btn) => {
                btn.classList.toggle('active', btn.dataset.mode === mode);
            });
            document.getElementById('ns_po_panel').classList.toggle('hidden', mode !== 'po');
            document.getElementById('ns_tube_panel').classList.toggle('hidden', mode !== 'tube');
            Utils.hideResult('ns_result');
        },

        initPoDiets: () => {
            const species = document.getElementById('fpc_species').value;
            const container = document.getElementById('fpc_diet_list');
            container.innerHTML = "";
            const standard = PO_DATA[species] || [];
            const custom = poCustomDiets.map((diet) => ({ n: `${diet.n} (custom)`, k: diet.k }));
            [...standard, ...custom].forEach((diet, idx) => {
                const row = document.createElement('div');
                row.className = 'diet-item';
                const id = `ns_diet_${idx}`;
                const safeName = diet.n.replace(/"/g, '&quot;');
                row.innerHTML = `<input type="checkbox" id="${id}" value="${safeName}" data-kcal="${diet.k}"><label for="${id}">${diet.n} (${diet.k} kcal/g)</label>`;
                container.appendChild(row);
            });
            Calculators.NutritionSupport.selectPoDefaults();
        },

        togglePoAll: (select) => {
            document.querySelectorAll('#fpc_diet_list input[type="checkbox"]').forEach((cb) => {
                cb.checked = select;
            });
        },

        selectPoDefaults: () => {
            Calculators.NutritionSupport.togglePoAll(false);
            const species = document.getElementById('fpc_species').value;
            const defaults = PO_DATA.Defaults[species] || [];
            document.querySelectorAll('#fpc_diet_list input[type="checkbox"]').forEach((cb) => {
                if (defaults.includes(cb.value)) cb.checked = true;
            });
        },

        addPoCustomDiet: () => {
            const name = Utils.getText('fpc_custom_name').trim();
            const kcal = Utils.getValue('fpc_custom_kcal');
            if (!name || !kcal || kcal <= 0) {
                alert("Enter a valid custom diet name and kcal/g value.");
                return;
            }
            if (poCustomDiets.some((diet) => diet.n.toLowerCase() === name.toLowerCase())) {
                alert("That custom diet already exists.");
                return;
            }
            poCustomDiets.push({ n: name, k: kcal });
            document.getElementById('fpc_custom_name').value = "";
            document.getElementById('fpc_custom_kcal').value = "";
            Calculators.NutritionSupport.initPoDiets();
            Calculators.NutritionSupport.togglePoAll(false);
            const checkboxes = document.querySelectorAll('#fpc_diet_list input[type="checkbox"]');
            if (checkboxes.length > 0) checkboxes[checkboxes.length - 1].checked = true;
        },

        calculatePO: () => {
            const weight = Utils.getValue('fpc_weight');
            const feedings = Utils.getValue('fpc_feedings');
            const rerPercent = Utils.getValue('fpc_rer_perc');
            if (!weight || weight <= 0 || !feedings || feedings <= 0 || !rerPercent || rerPercent <= 0) {
                alert("Please enter valid positive values for weight, feedings/day, and RER %.");
                return;
            }
            const selected = [];
            document.querySelectorAll('#fpc_diet_list input:checked').forEach((cb) => {
                selected.push({ n: cb.value, k: parseFloat(cb.dataset.kcal) });
            });
            if (selected.length === 0) {
                alert("Select at least one diet.");
                return;
            }
            const rer = 70 * Math.pow(weight, 0.75);
            const adjustedDaily = rer * (rerPercent / 100);
            const perMeal = adjustedDaily / feedings;
            let output = `Feeding Plan - ${rerPercent}% RER\n`;
            output += `RER: ${Math.round(rer)} kcal\n`;
            output += `Per meal: ${Math.round(perMeal)} kcal (${feedings} meals)\n`;
            output += `Preferred diets:\n`;
            selected.forEach((diet) => {
                const cleanName = diet.n.replace(/ \(custom\)$/i, '');
                if (!diet.k || diet.k <= 0) {
                    output += `${cleanName}: UNKNOWN kcal/g - cannot calculate\n`;
                    return;
                }
                output += `${cleanName}: ${Math.ceil(perMeal / diet.k)} g per meal\n`;
            });
            setResult(output);
        },

        populateTubePresets: () => {
            const select = document.getElementById('ns_tube_preset');
            if (!select) return;
            select.innerHTML = "";
            TUBE_PRESETS.forEach((preset) => {
                const option = document.createElement('option');
                option.value = preset.name;
                option.textContent = preset.name;
                select.appendChild(option);
            });
        },

        onTubeDietSourceChange: () => {
            const source = document.getElementById('ns_tube_diet_source').value;
            const presetSelect = document.getElementById('ns_tube_preset');
            presetSelect.disabled = source !== 'Commercial';
            if (source === 'Commercial') {
                Calculators.NutritionSupport.onTubePresetChange();
            }
        },

        onTubePresetChange: () => {
            if (document.getElementById('ns_tube_diet_source').value !== 'Commercial') return;
            const preset = tubePresetByName(document.getElementById('ns_tube_preset').value);
            if (!preset) return;
            document.getElementById('ns_tube_food_type').value = preset.name;
            document.getElementById('ns_tube_kcal_ml').value = preset.kcal;
        },

        toggleTubeFeedingMode: () => {
            const mode = document.getElementById('ns_tube_feeding_mode').value;
            document.getElementById('ns_tube_bolus_group').classList.toggle('hidden', mode !== 'Bolus');
            document.getElementById('ns_tube_trickle_group').classList.toggle('hidden', mode !== 'Trickle');
        },

        calculateTube: (scheduleType) => {
            const weight = Utils.getValue('ns_tube_weight');
            const species = document.getElementById('ns_tube_species').value;
            const foodType = Utils.getText('ns_tube_food_type').trim();
            const kcalPerMl = Utils.getValue('ns_tube_kcal_ml');
            const kcalPerMlRaw = Utils.getText('ns_tube_kcal_ml').trim();
            const startRer = parseInt(document.getElementById('ns_tube_start_rer').value, 10);
            const feedingMode = document.getElementById('ns_tube_feeding_mode').value;
            const feedsPerDay = Utils.getValue('ns_tube_feeds_per_day');
            const hoursPerDay = Utils.getValue('ns_tube_hours_per_day');
            const startDateValue = Utils.getText('ns_tube_start_date');

            if (!weight || weight <= 0) {
                alert("Please enter a valid weight greater than 0.");
                return;
            }
            if (!kcalPerMl || kcalPerMl <= 0) {
                alert("Please enter a valid caloric density greater than 0.");
                return;
            }
            if (feedingMode === 'Bolus' && (!feedsPerDay || feedsPerDay <= 0)) {
                alert("Please enter a valid number of bolus feeds per day.");
                return;
            }
            if (feedingMode === 'Trickle' && (!hoursPerDay || hoursPerDay <= 0 || hoursPerDay > 24)) {
                alert("Please enter a valid trickle feeding duration between 0 and 24 hours per day.");
                return;
            }
            if (!startDateValue) {
                alert("Please enter a start date.");
                return;
            }

            const startIndex = START_RER_OPTIONS.indexOf(startRer);
            if (startIndex === -1) {
                alert("Please select a valid starting RER %.");
                return;
            }

            const rer = species === 'Cat'
                ? 70 + (30 * weight)
                : 70 * Math.pow(weight, 0.75);
            const weightRaw = Utils.getText('ns_tube_weight').trim();
            const timeLabel = scheduleType === 'ICU' ? '7a' : '8a';
            let output = `Food type: ${foodType} (${kcalPerMlRaw} kcal/ml)\n`;
            output += `Species: ${species} | Weight: ${weightRaw} kg | Mode: ${feedingMode}\n`;
            output += `RER: ${rer.toFixed(1)} kcal/day\n`;
            if (feedingMode === 'Bolus') {
                output += `Bolus frequency: ${parseInt(feedsPerDay, 10)} feeds/day\n`;
            }
            if (feedingMode === 'Trickle') {
                output += `Trickle duration: ${Number(hoursPerDay).toFixed(1)} hr/day\n`;
            }
            output += `\n`;

            let currentDate = parseLocalDate(startDateValue);
            for (let i = startIndex; i < START_RER_OPTIONS.length; i++) {
                const percentage = START_RER_OPTIONS[i];
                const dailyKcal = rer * (percentage / 100);
                const dailyMl = dailyKcal / kcalPerMl;
                const mealMl = dailyMl / feedsPerDay;
                const trickleRate = dailyMl / hoursPerDay;
                const dateText = formatDateShort(currentDate);
                if (i === startIndex) {
                    output += `${dateText} - `;
                } else if (i === START_RER_OPTIONS.length - 1) {
                    output += `${dateText} ${timeLabel} and beyond - `;
                } else {
                    output += `${dateText} ${timeLabel} - `;
                }
                output += `${percentage}% RER | ${dailyKcal.toFixed(1)} kcal/day | ${dailyMl.toFixed(1)} ml/day`;
                if (feedingMode === 'Bolus') {
                    output += ` | ${Math.round(mealMl)} ml/feed`;
                }
                if (feedingMode === 'Trickle') {
                    output += ` | ${roundToTenth(trickleRate).toFixed(1)} ml/hr`;
                }
                output += `\n`;

                if (i < START_RER_OPTIONS.length - 1) {
                    currentDate = addDays(currentDate, i === startIndex ? 2 : 1);
                }
            }

            setResult(output);
        },

        reset: () => {
            poCustomDiets = [];
            document.getElementById('fpc_weight').value = "";
            document.getElementById('fpc_species').value = "Dog";
            document.getElementById('fpc_feedings').value = "4";
            document.getElementById('fpc_rer_perc').value = "100";
            document.getElementById('fpc_custom_name').value = "";
            document.getElementById('fpc_custom_kcal').value = "";
            Calculators.NutritionSupport.initPoDiets();

            document.getElementById('ns_tube_weight').value = "";
            document.getElementById('ns_tube_species').value = "Dog";
            document.getElementById('ns_tube_diet_source').value = "Commercial";
            document.getElementById('ns_tube_preset').value = DEFAULT_TUBE_PRESET;
            document.getElementById('ns_tube_food_type').value = "";
            document.getElementById('ns_tube_kcal_ml').value = "";
            document.getElementById('ns_tube_start_rer').value = "25";
            document.getElementById('ns_tube_feeding_mode').value = "Bolus";
            document.getElementById('ns_tube_feeds_per_day').value = "4";
            document.getElementById('ns_tube_hours_per_day').value = "24";
            document.getElementById('ns_tube_start_date').value = todayString();
            Calculators.NutritionSupport.onTubeDietSourceChange();
            Calculators.NutritionSupport.toggleTubeFeedingMode();

            document.getElementById('ns_text_output').value = "";
            Calculators.NutritionSupport.lastRes = "";
            Calculators.NutritionSupport.setMode('po');
            Utils.hideResult('ns_result');
        },

        copy: () => Utils.copy(Calculators.NutritionSupport.lastRes, document.querySelector('#nutrition_support .copy-btn'))
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    Calculators.NutritionSupport.init();
    initPage();
});
