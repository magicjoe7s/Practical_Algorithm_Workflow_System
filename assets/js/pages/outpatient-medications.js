// Page code for tools/ pages using: outpatient-medications.
// --- OUTPATIENT MEDICATIONS ---
Calculators.OutpatientMeds = {
    sideEffects: {
        "Ondansetron": "Common side effects may include headache, drowsiness, and constipation.",
        "Maropitant": "May cause decreased appetite, drowsiness, and lethargy.",
        "Clavamox": "May cause diarrhea, vomiting, and loss of appetite.",
        "Prednisone": "May cause increased thirst, hunger, and urination. Long-term use requires careful monitoring.",
        "Carprofen": "Watch for vomiting, diarrhea, or changes in appetite. Report any tarry stools or unusual bleeding.",
        "Trazodone": "May cause sedation, lethargy, and gastrointestinal upset.",
        "Gabapentin": "Common side effects include sedation and mild incoordination.",
        "pimobendan (Vetmedin)": "This is a medication which increases the heart's pumping ability and dilates blood vessels (decreasing the workload on the heart). Side effects are rare but can include GI upset.",
        "clopidogrel (Plavix)": "This is a blood thinner medication that inhibits platelet function. This medication is generally well tolerated, but side effects include GI upset and increased risk of bleeding. *This medication is bitter when cut.* Cover in an empty gel capsule or hide completely in a treat to mask bitter taste.",
        "doxycycline": "May cause diarrhea, vomiting, and loss of appetite.",
        "enrofloxacin": "This is an antibiotic. Side effects include vomiting and diarrhea. This medication is best given on an empty stomach. If GI upset occurs, you may give with small amount of food.",
        "sucralfate": "Side effects are rare"
    },
    proviableNote: "Important note: PASTE:\nGIVE 2 TO 3 TIMES DAILY FOR THE FOLLOWING WEIGHT RANGES:\nDogs 21-50 lbs: 3-4 mL\nDogs > 50 lbs: 5 mL\nPaste should be given for 48 to 72 hours.\nCAPSULES:\nGIVE ONE CAPSULE BY MOUTH ONCE DAILY UNTIL FINISHED.",
    onMedChange: () => {
        const med = document.getElementById('out_med_select').value;
        const otherGroup = document.getElementById('out_med_other_group');
        const psylliumGroup = document.getElementById('out_psyllium_group');
        const sideEffects = document.getElementById('out_side_effects');
        const proviableGroup = document.getElementById('out_proviable_paste_group');
        const concGroup = document.getElementById('out_conc_group');
        const standardGroups = [
            document.getElementById('out_conc_grid'),
            document.getElementById('out_dose_freq_group'),
            document.getElementById('out_duration_group'),
            document.getElementById('out_next_dose_group'),
            document.getElementById('out_side_effects_group')
        ];
        const isMirtazapine = med === "Mirtazipine";
        const isPsyllium = med === "Psyllium";

        otherGroup.classList.add('hidden');
        psylliumGroup.classList.toggle('hidden', !isPsyllium);
        standardGroups.forEach(el => el.classList.toggle('hidden', isMirtazapine || isPsyllium));

        if (isMirtazapine || isPsyllium) {
            proviableGroup.classList.add('hidden');
            concGroup.classList.add('hidden');
            document.getElementById('out_proviable_paste_ml').value = "";
            document.getElementById('out_conc_value').value = "";
            sideEffects.value = "";
            return;
        }

        if (med === "Other") {
            otherGroup.classList.remove('hidden');
            sideEffects.value = "No predefined side effects available for custom medication.";
        } else if (med === "Proviable Forte Kit") {
            sideEffects.value = Calculators.OutpatientMeds.proviableNote;
        } else {
            sideEffects.value = Calculators.OutpatientMeds.sideEffects[med] || "";
        }

        const isProviable = med === "Proviable Forte Kit";
        proviableGroup.classList.toggle('hidden', !isProviable);
        concGroup.classList.toggle('hidden', isProviable);
        if (isProviable) document.getElementById('out_conc_value').value = "";
        else document.getElementById('out_proviable_paste_ml').value = "";
    },
    toggleDuration: () => {
        const untilDirected = document.getElementById('out_until_directed');
        const untilGone = document.getElementById('out_until_gone');
        const duration = document.getElementById('out_duration');

        if (untilDirected.checked) {
            untilGone.checked = false;
            duration.disabled = true;
            duration.value = "";
        } else if (untilGone.checked) {
            untilDirected.checked = false;
            duration.disabled = true;
            duration.value = "";
        } else {
            duration.disabled = false;
        }
    },
    generate: () => {
        const medSelect = document.getElementById('out_med_select');
        const med = medSelect.value;
        if (med === "Psyllium") {
            try {
                const species = document.getElementById('out_psyllium_species').value;
                const weight = Number(document.getElementById('out_psyllium_weight').value);
                const result = PAWSCore.calculatePsyllium({species, weight});
                document.getElementById('out_med_text_output').value = result.text;
                Calculators.OutpatientMeds.lastRes = result.text;
                Utils.showResult('out_med_result');
            } catch (error) {
                alert(error.message);
            }
            return;
        }
        if (med === "Mirtazipine") {
            let text = "**Mirtazapine Transdermal solution - 5 grams -** Apply a 1.5 cm strip on the skin of the inner ear every 24 hours as needed for appetite stimulation\n";
            text += "  - The most common side effects of this medication in cats are agitation, vocalization, restlessness, irritation of the ear, and vomiting. If you notice any of these signs, please contact MSU-CVM or your veterinarian. *Please give this medication 30-45 minutes before giving food*";
            document.getElementById('out_med_text_output').value = text;
            Calculators.OutpatientMeds.lastRes = text;
            Utils.showResult('out_med_result');
            return;
        }
        const other = Utils.getText('out_med_other').trim();
        const medName = (med === "Other") ? other : med;
        const concVal = Utils.getText('out_conc_value').trim();
        const concUnit = document.getElementById('out_conc_unit').value;
        const doseAmount = Utils.getText('out_dose_amount').trim();
        const doseUnit = document.getElementById('out_dose_unit').value;
        const frequency = Utils.getText('out_frequency').trim();
        const duration = Utils.getText('out_duration').trim();
        const untilDirected = document.getElementById('out_until_directed').checked;
        const untilGone = document.getElementById('out_until_gone').checked;
        const nextDose = Utils.getText('out_next_dose').trim();
        const pasteDose = Utils.getText('out_proviable_paste_ml').trim();

        if (!medName) { alert("Please select or enter a medication name."); return; }
        if (med !== "Proviable Forte Kit" && !concVal) { alert("Please enter the concentration."); return; }
        if (!doseAmount) { alert("Please enter the dose amount."); return; }
        if (!frequency) { alert("Please enter the frequency."); return; }
        if (!untilDirected && !untilGone && !duration) { alert("Please enter the duration or select a duration option."); return; }
        if (!nextDose) { alert("Please enter when the next dose is due."); return; }
        if (med === "Proviable Forte Kit" && !pasteDose) { alert("Please enter the paste mL per dose for Proviable Forte Kit."); return; }

        let durationText = "";
        if (untilDirected) durationText = "until otherwise directed";
        else if (untilGone) durationText = "until gone";
        else durationText = `${duration} days`;

        let text = "";
        if (med === "Proviable Forte Kit") {
            text = `**${medName}:** `;
        } else {
            text = `**${medName} (${concVal} ${concUnit}):** `;
        }
        text += `Please give ${doseAmount} ${doseUnit} by mouth ${frequency} times per day for ${durationText}\n`;
        text += `  - **Next Dose Due:** ${nextDose}\n`;

        if (med === "Proviable Forte Kit") {
            text += `  - **Paste:** ${pasteDose} mL per dose\n`;
            text += `  - **Important Note:** ${Calculators.OutpatientMeds.proviableNote.replace(/\n/g, " ")}\n`;
        }

        const se = Utils.getText('out_side_effects').trim();
        if (med !== "Other" && se) {
            text += `  - ${se}\n`;
        }

        document.getElementById('out_med_text_output').value = text;
        Calculators.OutpatientMeds.lastRes = text;
        Utils.showResult('out_med_result');
    },
    reset: () => {
        document.getElementById('out_med_select').value = "Ondansetron";
        document.getElementById('out_med_other').value = "";
        document.getElementById('out_conc_value').value = "";
        document.getElementById('out_conc_unit').value = "mg";
        document.getElementById('out_dose_amount').value = "";
        document.getElementById('out_dose_unit').value = "tablet(s)";
        document.getElementById('out_frequency').value = "";
        document.getElementById('out_duration').value = "";
        document.getElementById('out_until_directed').checked = false;
        document.getElementById('out_until_gone').checked = false;
        document.getElementById('out_next_dose').value = "";
        document.getElementById('out_proviable_paste_ml').value = "";
        document.getElementById('out_psyllium_species').value = "Dog";
        document.getElementById('out_psyllium_weight').value = "";
        document.getElementById('out_med_text_output').value = "";
        document.getElementById('out_duration').disabled = false;
        Utils.hideResult('out_med_result');
        Calculators.OutpatientMeds.onMedChange();
    },
    copy: () => Utils.copy(Calculators.OutpatientMeds.lastRes, document.querySelector('#outpatient_meds .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.OutpatientMeds.reset();
    initPage();
});
