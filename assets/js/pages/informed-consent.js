// Page code for tools/ pages using: informed-consent.
// --- INFORMED CONSENT ---
Calculators.Consent = {
    data: [
        { id: "consent_test", text: "Risks with diagnostic tests (Test may not yield results or unexpected findings from test that changes prognosis)." },
        { id: "consent_sedation", text: "Complications associated with sedation and anesthesia (hypotension, Acute Kidney Injury (AKI), ileus, regurgitation with subsequent aspiration pneumonia, cardiac arrhythmias, cardiac arrest, anaphylaxis, death)." },
        { id: "consent_hospitalization", text: "Complications associated with hospitalization (Hospital acquired infections, Gastrointestinal upset, medication errors or adverse reactions, fluid overload leading to heart failure, spread of infectious disease, complications from diagnostic procedures)." },
        { id: "consent_transfusion", text: "Complications associated with blood and plasma transfusions (Febrile Non-Hemolytic Transfusion Reaction (FNHTR), Allergic Reactions, Acute Hemolytic Transfusion Reaction, Transfusion Related Acute Lung Injury (TRALI), Transfusion-Associated Circulatory Overload (TACO), Dilutional Coagulopathy, Hypothermia, Citrate Toxicity, Infectious Disease Transmission, Air Embolism, Volume Overload, Metabolic Disturbances)." },
        { id: "consent_fna", text: "Complications associated with fine needle aspirates (infection, hemorrhage, damage to internal organs, gastrointestinal or other organ rupture leading to morbidity and mortality, non-diagnostic results)." },
        { id: "consent_ucath", text: "Complications associated with cystoscopy and urethral catheterization (urethral rupture, worsening UTI, bladder rupture, urethritis, urethral stricture, hemorrhage)." },
        { id: "consent_hfno", text: "Complications associated with High Flow Nasal Oxygen (complications associated with sedation, pneumothorax, oxygen toxicity, worsening despite proper therapy, needing mechanical ventilation, rhinitis, inflammation of the upper and lower airways, aerophagia)." },
        { id: "consent_ventilation", text: "Complications with mechanical ventilation (ventilator associated pneumonia (VAP), acute lung injury (ALI), ventilator induced lung injury (VILI), barotrauma, pneumothorax) and complications associated with intubation (pneumonia, acute lung injury, barotrauma, sepsis, accidental extubation causing respiratory compromise, requiring permanent or temporary tracheostomy, death)." },
        { id: "consent_surgery", text: "Risks associated with surgical procedures (hemorrhage, infection, dehiscence of the incision site, prolonged hospitalization requiring further testing and care, Acute Kidney Injury (AKI), inability to repair the defect/disease, recurrence or progression of disease despite intervention, unexpected findings that change prognosis)." },
        { id: "consent_brachy", text: "Risks associated with brachycephaly (upper airway obstruction, regurgitation, aspiration, respiratory distress requiring intubation, permanent tracheostomy, death)." },
        { id: "consent_ngt", text: "Complications associated with nasogastric tube placement (pneumothorax, aspiration pneumonia, bleeding, infection, damage to the nasal passages and airways)." },
        { id: "consent_ect", text: "Complications associated with dialysis and hemoperfusion (Dialysis disequilibrium syndrome, low blood pressure, low blood volume, infection of dialysis catheter, coagulopathy, clot formation), Complications associated with blood and plasma transfusions (Febrile Non-Hemolytic Transfusion Reaction (FNHTR), Allergic Reactions, Acute Hemolytic Transfusion Reaction, Transfusion Related Acute Lung Injury (TRALI), Transfusion-Associated Circulatory Overload (TACO), Dilutional Coagulopathy, Hypothermia, Citrate Toxicity, Infectious Disease Transmission, Air Embolism, Volume Overload, Metabolic Disturbances)." },
        { id: "consent_ile", text: "Complications associated with Intralipid Therapy (pancreatitis, lipemia, anaphylaxis, hemolysis, facial pruritis, acute kidney injury, acute lung injury)." },
        { id: "consent_vomiting", text: "Complications associated with induction of vomiting (aspiration leading to pneumonia or damage to the lungs, inability to recover ingested material, inflammation to the esophagus, mouth, and nasal passages, gastrointestinal irritation, nausea, sedation)." },
        { id: "consent_chest_tube", text: "Complications associated with chest tube placement (hemorrhage, infection, accidental lung or vascular injury, tube misplacement or blockage, and dislodgement, localized pain and swelling at the insertion site, subcutaneous emphysema, persistent pneumothorax, re-expansion pulmonary edema, and respiratory distress, which may necessitate additional interventions or extended supportive care)." },
        { id: "consent_long_line", text: "Complications associated with central line placement (complications associated with sedation, clot formation, bleeding, inappropriate placement, damage to vessels, infection and inflammation)." }
    ],
    labels: {
        consent_test: "Diagnostic tests",
        consent_sedation: "Sedation and anesthesia",
        consent_hospitalization: "Hospitalization",
        consent_transfusion: "Blood and plasma transfusions",
        consent_fna: "Fine needle aspirates",
        consent_ucath: "Cystoscopy and urethral catheterization",
        consent_hfno: "High Flow Nasal Oxygen",
        consent_ventilation: "Mechanical ventilation",
        consent_surgery: "Surgical procedures",
        consent_brachy: "Brachycephaly",
        consent_ngt: "Nasogastric tube placement",
        consent_ect: "Dialysis and hemoperfusion",
        consent_ile: "Intralipid therapy",
        consent_vomiting: "Emesis",
        consent_chest_tube: "Chest tube placement",
        consent_long_line: "Central catheter placement"
    },
    recommendedIds: ["consent_test", "consent_sedation"],
    selectedLabels: () => Calculators.Consent.data
        .filter(item => {
            const cb = document.getElementById(item.id);
            return cb && cb.checked;
        })
        .map(item => Calculators.Consent.labels[item.id] || item.id),
    updateUI: () => {
        const selected = Calculators.Consent.selectedLabels();
        Utils.setText('consent_count', `${selected.length} selected`);
        Utils.setText('consent_summary', selected.length ? selected.join(", ") : "No complications selected.");
    },
    setAll: (checked) => {
        Calculators.Consent.data.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb) cb.checked = checked;
        });
        Calculators.Consent.updateUI();
    },
    applyPreset: (preset) => {
        if (preset === "recommended") {
            Calculators.Consent.data.forEach(item => {
                const cb = document.getElementById(item.id);
                if (cb) cb.checked = Calculators.Consent.recommendedIds.includes(item.id);
            });
        }
        Calculators.Consent.updateUI();
    },
    init: () => {
        Calculators.Consent.data.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb) cb.addEventListener('change', Calculators.Consent.updateUI);
        });
        Calculators.Consent.updateUI();
    },
    generate: () => {
        let output = "";
        Calculators.Consent.data.forEach(item => {
            const cb = document.getElementById(item.id);
            if (cb && cb.checked) output += item.text + "\n\n";
        });
        if (!output) { alert("Please select at least one complication."); return; }
        document.getElementById('consent_text_output').value = output.trim() + "\n";
        Calculators.Consent.lastRes = output.trim() + "\n";
        Utils.showResult('consent_result');
    },
    reset: () => {
        Calculators.Consent.applyPreset('recommended');
        document.getElementById('consent_text_output').value = "";
        Utils.hideResult('consent_result');
        Calculators.Consent.updateUI();
    },
    copy: () => Utils.copy(Calculators.Consent.lastRes, document.querySelector('#consent .copy-btn'))
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.Consent.init();
    Calculators.Consent.reset();
    initPage();
});
