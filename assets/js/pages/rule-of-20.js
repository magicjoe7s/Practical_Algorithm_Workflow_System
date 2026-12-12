// Page code for tools/ pages using: rule-of-20.
// --- KIRBY'S RULE OF 20 ---
Calculators.RuleOf20 = {
    init: () => {
        const list = document.getElementById('rule20_list');
        if (!list) return;
        list.addEventListener('click', (event) => {
            const target = event.target;
            if (target && target.matches('button[data-rule20]')) {
                const isOn = target.classList.toggle('is-on');
                target.setAttribute('aria-pressed', isOn ? 'true' : 'false');
                Calculators.RuleOf20.checkAll();
            }
        });
    },
    checkAll: () => {
        const checks = document.querySelectorAll('button[data-rule20]');
        const allChecked = Array.from(checks).every(btn => btn.classList.contains('is-on'));
        const result = document.getElementById('rule20_result');
        if (!result) return;
        if (allChecked) result.classList.remove('hidden');
        else result.classList.add('hidden');
    },
    reset: () => {
        document.querySelectorAll('button[data-rule20]').forEach(btn => {
            btn.classList.remove('is-on');
            btn.setAttribute('aria-pressed', 'false');
        });
        const result = document.getElementById('rule20_result');
        if (result) result.classList.add('hidden');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Calculators.RuleOf20.init();
    initPage();
});
