// The one list of PAWS tools. The home page cards and search are built from it,
// and tests check that every listed page exists and every page in tools/ is listed.
//
// page: path from the site root. A "#id" suffix links into a section of a page
// (e.g. one protocol on the treatment contingencies page).
// To add a tool: add its page in tools/ (copy an existing one), add its code in
// assets/js/pages/, then add an entry here.
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.PAWS_TOOLS = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    const categories = [
        { key: "intake", title: "Intake Tools", nav: "Intake" },
        { key: "hospital", title: "Calculators for Hospitalized Patients", nav: "Hospital" },
        { key: "treatment", title: "Treatment Sheet Contingencies", nav: "Treatment" },
        { key: "prognostic", title: "Prognostic Calculators", nav: "Prognostic" },
        { key: "math", title: "Math Calculators", nav: "Math" }
    ];

    const tools = [
        { id: "consent", category: "intake", page: "tools/informed-consent.html", title: "Informed Consent", description: "Generate complication text for informed consent documentation." },
        { id: "hosplan", category: "intake", page: "tools/hospitalization-plan.html", title: "Hospitalization Plan", description: "Build a treatment and diagnostic plan for hospitalized patients." },
        { id: "outpatient_meds", category: "intake", page: "tools/outpatient-medications.html", title: "Outpatient Medications", description: "Generate discharge medication instructions with side effects and timing." },

        { id: "nutrition_support", category: "hospital", page: "tools/nutrition-support.html", title: "Nutrition Support", description: "Switch between PO feeding and tube feeding workflows in one calculator." },
        { id: "fluids", category: "hospital", page: "tools/fluid-rate.html", title: "Fluid Rate", description: "Calculate maintenance and replacement fluid rates." },
        { id: "sedation", category: "hospital", page: "tools/sedation-protocol.html", title: "Sedation Protocol", description: "Generate weight-based sedation protocols with mg/mcg totals." },
        { id: "vampire", category: "hospital", page: "tools/blood-draw-volume.html", title: "Blood Draw Volume", description: "Calculate safe blood draw limits and estimate cumulative blood loss from testing." },
        { id: "bsa", category: "hospital", page: "tools/bsa.html", title: "BSA Calculator", description: "Estimate body surface area by species and weight, with quick chart lookup." },
        { id: "edd", category: "hospital", page: "tools/edd.html", title: "EDD (LVDd)", description: "Estimate normal LVDd range by weight (optional measured EDD)." },
        { id: "phs", category: "hospital", page: "tools/pulmonary-hypertension-score.html", title: "Pulmonary Hypertension Score", description: "Score five focused cardiac ultrasound domains using clearly defined findings." },

        { id: "treatment_contingencies", category: "treatment", page: "tools/treatment-contingencies.html", title: "Treatment Sheet Contingencies", description: "Insulin, potassium, pressor, and heparin CRI protocols." },
        { id: "tx_insulin", category: "treatment", page: "tools/treatment-contingencies.html#tx_insulin", title: "Insulin Monitoring", description: "Open insulin monitoring protocols directly." },
        { id: "tx_potassium_table", category: "treatment", page: "tools/treatment-contingencies.html#tx_potassium_table", title: "Potassium Table", description: "Jump straight to the potassium supplementation reference table." },
        { id: "tx_potassium_calc", category: "treatment", page: "tools/treatment-contingencies.html#tx_potassium_calc", title: "Potassium Calculator", description: "Open the potassium supplementation calculator directly." },
        { id: "tx_pressor", category: "treatment", page: "tools/treatment-contingencies.html#tx_pressor", title: "Pressor Monitoring", description: "Jump to the norepinephrine sliding-scale instructions." },
        { id: "tx_amlodipine", category: "treatment", page: "tools/treatment-contingencies.html#tx_amlodipine", title: "Amlodipine Loading", description: "Open the hypertension loading and maintenance guidance." },
        { id: "tx_heparin", category: "treatment", page: "tools/treatment-contingencies.html#tx_heparin", title: "Heparin CRI", description: "Jump directly to the heparin titration protocol." },
        { id: "tx_urine_output", category: "treatment", page: "tools/treatment-contingencies.html#tx_urine_output", title: "Urine Output", description: "Open the urine output contingency and prompt for the interval." },
        { id: "tx_pain_score", category: "treatment", page: "tools/treatment-contingencies.html#tx_pain_score", title: "Pain Score", description: "Jump directly to the pain score contingency." },

        { id: "caps", category: "prognostic", page: "tools/caps.html", title: "CAPS / sCAPS", description: "Canine acute pancreatitis severity scoring." },
        { id: "snakebite", category: "prognostic", page: "tools/snake-bite-severity.html", title: "Snake Bite Severity", description: "Six-domain envenomation severity assessment." },
        { id: "sirs", category: "prognostic", page: "tools/sirs.html", title: "SIRS", description: "Species-specific canine and feline SIRS screening." },
        { id: "compass", category: "prognostic", page: "tools/compass-heat-illness.html", title: "COMPASS Heat Illness", description: "Canine heat-related illness grading and temperature modifier." },
        { id: "lepto", category: "prognostic", page: "tools/leptospirosis.html", title: "Leptospirosis Criteria", description: "ACVIM clinical, probable, and confirmed case definition." },
        { id: "duke", category: "prognostic", page: "tools/modified-duke.html", title: "Modified Duke Criteria", description: "Definite, possible, or rejected endocarditis classification." },
        { id: "sepsis", category: "prognostic", page: "tools/sepsis-assessment.html", title: "Sepsis Assessment", description: "Eight-system organ dysfunction and septic-shock concern." },
        { id: "apple", category: "prognostic", page: "tools/apple.html", title: "APPLE Score", description: "Acute Patient Physiologic and Laboratory Evaluation (Fast & Full models)." },
        { id: "glasgow", category: "prognostic", page: "tools/glasgow.html", title: "Glasgow Coma Scale", description: "Modified scale for assessing level of consciousness." },
        { id: "sofa", category: "prognostic", page: "tools/sofa.html", title: "SOFA Score", description: "Sequential Organ Failure Assessment for sepsis." },
        { id: "rox", category: "prognostic", page: "tools/rox.html", title: "ROX Score", description: "HFNO failure prediction using S/F or P/F ratio and RR." },
        { id: "fsi", category: "prognostic", page: "tools/feline-shock-index.html", title: "Feline Shock Index", description: "Evaluate shock status in cats (HR/SBP)." },
        { id: "att", category: "prognostic", page: "tools/animal-trauma-triage.html", title: "Animal Trauma Triage", description: "Score perfusion, cardiac, respiratory, and other systems." },
        { id: "dogibat", category: "prognostic", page: "tools/dogibat.html", title: "DOGiBAT Score", description: "Canine ITP bleeding assessment with site-by-site severity scoring." },
        { id: "rule_of_20", category: "prognostic", page: "tools/rule-of-20.html", title: "Kirby's Rule of 20", description: "Checklist for critical care patient review." },

        { id: "electrolyte-ratios", category: "math", page: "tools/electrolyte-ratios.html", title: "Electrolyte Ratios", description: "Cl:Na ratio, corrected Cl, Na:K, Ca:Phos ratio, and Ca x P product." },
        { id: "free-water-deficit", category: "math", page: "tools/free-water-deficit.html", title: "Free Water Deficit", description: "Free water deficit from body weight and serum sodium." },
        { id: "sodium-deficit", category: "math", page: "tools/sodium-deficit.html", title: "Sodium Deficit", description: "24-hour and total sodium deficit for hyponatremia." },
        { id: "adrogue-madias", category: "math", page: "tools/adrogue-madias.html", title: "Adrogué–Madias", description: "Expected change in serum Na per liter of infusate." },
        { id: "fencl", category: "math", page: "tools/fencl.html", title: "Fencl Acid-Base", description: "Fencl corrections (canine) and unmeasured anions from SBE." },
        { id: "blood-gas-compensation", category: "math", page: "tools/blood-gas-compensation.html", title: "Blood Gas Compensation", description: "Expected canine metabolic or respiratory compensation." },
        { id: "aa-gradient", category: "math", page: "tools/aa-gradient.html", title: "A–a Gradient", description: "Alveolar PAO₂ and alveolar–arterial oxygen gradient." },
        { id: "bicarbonate", category: "math", page: "tools/bicarbonate.html", title: "Bicarbonate Supplementation", description: "HCO₃ dose by base excess or variable distribution." },
        { id: "nl-ratio", category: "math", page: "tools/nl-ratio.html", title: "N:L Ratio + Band %", description: "Neutrophil:lymphocyte ratio and band percentage." }
    ];

    return Object.freeze({
        categories: Object.freeze(categories.map(c => Object.freeze(c))),
        tools: Object.freeze(tools.map(t => Object.freeze(t)))
    });
});
