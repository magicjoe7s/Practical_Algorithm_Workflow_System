// Page code for tools/ pages using: reference-scores.
// --- AHK REFERENCE CALCULATORS ---
Calculators.AHK = {
    last: {},
    field: (label, control) => `<div class="form-group"><label>${label}</label>${control}</div>`,
    select: (id, values) => `<select id="${id}">${values.map(v => `<option value="${v[0]}">${v[1]}</option>`).join('')}</select>`,
    checks: (id, items) => `<div id="${id}" class="option-grid">${items.map((x,i)=>`<label class="option-tile"><input type="checkbox" value="${i}" data-label="${x}"><span class="option-tile-body">${x}</span></label>`).join('')}</div>`,
    toggle: (id, text) => `<label class="ported-toggle"><input id="${id}" type="checkbox"><span>${text}</span></label>`,
    scoreFields: (prefix, names, values=[0,1,2,3,4]) => `<div class="calc-grid">${names.map((n,i)=>Calculators.AHK.field(n,Calculators.AHK.select(prefix+i,values.map(v=>[v,v])))).join('')}</div>`,
    render: () => {
        if (document.getElementById("caps_form")) {
            caps_form.innerHTML=Calculators.AHK.field("Scoring system",Calculators.AHK.select("caps_mode",[["CAPS","CAPS (Full)"],["sCAPS","sCAPS (Simplified)"]]))+`<div class="calc-grid">${Calculators.AHK.toggle("caps_sirs","SIRS present")}${Calculators.AHK.toggle("caps_coag","Coagulation disorder present")}${Calculators.AHK.field("Creatinine (mg/dL)",'<input id="caps_cr" type="number" step="0.1">')}${Calculators.AHK.field("Ionized calcium (mg/dL)",'<input id="caps_ca" type="number" step="0.1">')}${Calculators.AHK.field("Respiratory rate (sCAPS)",'<input id="caps_rr" type="number">')}</div><button class="calculate-btn" onclick="Calculators.AHK.calculate('caps')">Calculate</button>`;
        }
        if (document.getElementById("phs_form")) {
            const phsDomains = [
                ["Right atrial / right ventricular enlargement", [[0,"0 — No right-heart enlargement"],[1,"1 — Right atrial or right ventricular enlargement"],[2,"2 — Right atrial and right ventricular enlargement"]]],
                ["Right ventricular hypertrophy", [[0,"0 — Neither finding"],[1,"1 — RV free-wall hypertrophy or prominent papillary muscles"],[2,"2 — Both findings"]]],
                ["Interventricular septal (IVS) flattening", [[0,"0 — No IVS flattening"],[2,"2 — IVS flattening present"]]],
                ["Pulmonary artery enlargement", [[0,"0 — Neither finding"],[1,"1 — Pulmonary trunk or right pulmonary artery enlargement"],[2,"2 — Both findings"]]],
                ["Right-sided congestive signs", [[0,"0 — No effusion; caudal vena cava normal"],[1,"1 — Effusion or distended/noncompliant caudal vena cava"],[2,"2 — Both findings"]]]
            ];
            phs_form.innerHTML = `<div class="calc-grid">${phsDomains.map((domain,i)=>Calculators.AHK.field(domain[0],Calculators.AHK.select("phs_"+i,domain[1]))).join('')}</div><button class="calculate-btn" onclick="Calculators.AHK.calculate('phs')">Calculate Score</button>`;
        }
        if (document.getElementById("snakebite_form")) {
            snakebite_form.innerHTML=Calculators.AHK.scoreFields("sss_",["Local wound","Hematologic","Cardiovascular","Respiratory","Gastrointestinal","Neurologic"])+`<button class="calculate-btn" onclick="Calculators.AHK.calculate('snakebite')">Calculate</button>`;
        }
        if (document.getElementById("sirs_form")) {
            sirs_form.innerHTML=`<div class="calc-grid">${Calculators.AHK.field("Species",Calculators.AHK.select("sirs_species",[["Dog","Dog"],["Cat","Cat"]]))}${["Temperature °F","Heart rate","Respiratory rate","WBC /µL","Bands %"].map((x,i)=>Calculators.AHK.field(x,`<input id="sirs_${["t","h","r","w","b"][i]}" type="number" step="0.1">`)).join('')}</div><button class="calculate-btn" onclick="Calculators.AHK.calculate('sirs')">Calculate</button>`;
        }
        if (document.getElementById("compass_form")) {
            const comp=[["General signs / collapse",[0,1]],["Respiratory",[0,1,2]],["Gastrointestinal",[0,2,3]],["Neurologic",[0,2,3]],["Bleeding / coagulation",[0,3]],["Multi-organ dysfunction",[0,3]]];compass_form.innerHTML=`<div class="calc-grid">${comp.map((x,i)=>Calculators.AHK.field(x[0],Calculators.AHK.select("comp_"+i,x[1].map(v=>[v,v+" - "+["None","Mild","Moderate","Severe"][v]])))).join('')}${Calculators.AHK.field("Triage temperature (optional)",'<input id="comp_temp" type="number" step="0.1">')}${Calculators.AHK.field("Unit",Calculators.AHK.select("comp_unit",[["C","C"],["F","F"]]))}</div><button class="calculate-btn" onclick="Calculators.AHK.calculate('compass')">Evaluate</button>`;
        }
        if (document.getElementById("lepto_form")) {
            const lc=["Neutrophilic leukocytosis","Thrombocytopenia","Biochemical AKI","Cholestatic hepatopathy","Biochemical pancreatitis","Increased CK","Normoglycemic glucosuria","Active urine sediment","Pulmonary hemorrhage imaging","Supportive abdominal ultrasound","Arrhythmia or increased troponin"],ls=["single MAT titer >=1:800","positive acute-phase IgM","positive urine NAAT/PCR","reference-laboratory darkfield visualization"],lf=["fourfold or greater MAT increase","positive blood NAAT/PCR","reference-laboratory organism isolation"];lepto_form.innerHTML=`${Calculators.AHK.toggle("lepto_ill","Compatible systemic illness within the past 2 weeks")}<h3>Clinicopathologic abnormalities</h3>${Calculators.AHK.checks("lepto_c",lc)}<h3>Supportive laboratory criteria</h3>${Calculators.AHK.checks("lepto_s",ls)}<h3>Confirmatory laboratory criteria</h3>${Calculators.AHK.checks("lepto_f",lf)}${Calculators.AHK.toggle("lepto_vax","Recent leptospirosis vaccination")}<button class="calculate-btn" onclick="Calculators.AHK.calculate('lepto')">Evaluate</button>`;
        }
        if (document.getElementById("duke_form")) {
            duke_form.innerHTML=`${Calculators.AHK.toggle("duke_path","Valvular pathology")}<h3>Major criteria</h3>${Calculators.AHK.checks("duke_m",["Positive echocardiogram lesion/abscess","New valvular insufficiency","Major blood-culture criterion"])}<h3>Minor criteria</h3>${Calculators.AHK.checks("duke_n",["Dog >15 kg","Fever","Subaortic stenosis","Thromboembolic disease","Immune-mediated disease","Minor blood-culture criterion","Bartonella serology >=1:1024"])}<h3>Rejection criteria</h3>${Calculators.AHK.checks("duke_r",["Firm alternative diagnosis","Resolution with <4 days treatment","No pathologic valvular evidence"])}<button class="calculate-btn" onclick="Calculators.AHK.calculate('duke')">Evaluate</button>`;
        }
        if (document.getElementById("sepsis_form")) {
            sepsis_form.innerHTML=`<div class="calc-grid">${Calculators.AHK.toggle("sep_inf","Known or suspected infection")}${Calculators.AHK.toggle("sep_res","Adequately resuscitated / hypovolemia addressed")}${Calculators.AHK.toggle("sep_shock","Clinician-adjudicated septic shock")}</div><div id="sep_organs"></div><button class="calculate-btn" onclick="Calculators.AHK.calculate('sepsis')">Evaluate</button>`;PAWSSepsis.definitions.forEach(d=>{const box=document.createElement("details");box.innerHTML=`<summary><strong>${d.name}</strong></summary><div class="option-grid">`+d.criteria.map(c=>`<label class="option-tile"><input class="sepcrit" data-organ="${d.key}" value="${c[0]}" type="checkbox"><span class="option-tile-body">${c[1]}</span></label>`).join('')+`</div><label class="ported-toggle"><input class="sepex" value="${d.key}" type="checkbox"><span>Exclude this organ from sepsis counts</span></label>`;sep_organs.append(box)});
        }
    },
    chosen: id => Array.from(document.querySelectorAll(`#${id} input:checked`)).map(x=>x.dataset.label||x.value),
    value: id => {const e=document.getElementById(id);return e.value===""?NaN:Number(e.value)},
    show: (id,result) => {Calculators.AHK.last[id]=result.text;document.getElementById(id+"_output").value=result.text;Utils.showResult(id+"_result")},
    calculate: id => {try{let r;if(id==="caps")r=PAWSCore.calculateCaps({mode:caps_mode.value,sirs:caps_sirs.checked,coagulationDisorder:caps_coag.checked,creatinine:Calculators.AHK.value("caps_cr"),ionizedCalcium:Calculators.AHK.value("caps_ca"),respiratoryRate:Calculators.AHK.value("caps_rr")});if(id==="phs")r=PAWSCore.calculatePhs([0,1,2,3,4].map(i=>Calculators.AHK.value("phs_"+i)));if(id==="snakebite")r=PAWSCore.calculateSnakeBite([0,1,2,3,4,5].map(i=>Calculators.AHK.value("sss_"+i)));if(id==="sirs")r=PAWSCore.calculateSirs({species:sirs_species.value,temperature:Calculators.AHK.value("sirs_t"),heartRate:Calculators.AHK.value("sirs_h"),respiratoryRate:Calculators.AHK.value("sirs_r"),wbc:Calculators.AHK.value("sirs_w"),bands:Calculators.AHK.value("sirs_b")});if(id==="compass")r=PAWSCore.evaluateCompass({grades:[0,1,2,3,4,5].map(i=>Calculators.AHK.value("comp_"+i)),temperature:comp_temp.value===""?null:Calculators.AHK.value("comp_temp"),unit:comp_unit.value});if(id==="lepto")r=PAWSCore.evaluateLepto({illness:lepto_ill.checked,clinicopathCount:Calculators.AHK.chosen("lepto_c").length,supportive:Calculators.AHK.chosen("lepto_s"),confirmatory:Calculators.AHK.chosen("lepto_f"),recentVaccine:lepto_vax.checked});if(id==="duke")r=PAWSCore.evaluateDuke({pathology:duke_path.checked,majorCount:Calculators.AHK.chosen("duke_m").length,minorCount:Calculators.AHK.chosen("duke_n").length,rejections:Calculators.AHK.chosen("duke_r")});if(id==="sepsis"){const organs={},excluded={};document.querySelectorAll(".sepcrit:checked").forEach(x=>(organs[x.dataset.organ]??=[]).push(x.value));document.querySelectorAll(".sepex:checked").forEach(x=>excluded[x.value]=true);r=PAWSSepsis.evaluate({infection:sep_inf.checked,resuscitated:sep_res.checked,adjudicatedShock:sep_shock.checked,organs,excluded})}Calculators.AHK.show(id,r)}catch(e){Utils.showError(id,e.message)}},
    reset: id => {Calculators.AHK.render();Utils.clearError(id);Utils.hideResult(id+"_result");document.getElementById(id+"_output").value=""},
    copy: (id,btn) => Utils.copy(Calculators.AHK.last[id]||"",btn)
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.AHK.render();
    initPage();
});
