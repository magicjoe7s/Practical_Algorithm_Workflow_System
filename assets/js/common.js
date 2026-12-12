// PAWS shared page code: app metadata, result/error/copy helpers, home search,
// and accessibility enhancements. Loaded as a classic script so pages also work
// when opened directly from disk.
window.Calculators = window.Calculators || {};
const APP_META = {
    version: "1.5.0",
    lastUpdated: "2026-09-20",
    signature: "Created by: Joseph Evans, DVM"
};

const Utils = {
    getValue: (id) => {
        const el = document.getElementById(id);
        return (el && el.value !== "") ? parseFloat(el.value) : null;
    },
    getText: (id) => {
        const el = document.getElementById(id);
        return el ? el.value : "";
    },
    setText: (id, text) => {
        const el = document.getElementById(id);
        if (el) el.innerText = text;
    },
    showResult: (id) => {
        const el = document.getElementById(id);
        el.classList.remove('hidden');
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
    hideResult: (id) => {
        document.getElementById(id).classList.add('hidden');
    },
    clearError: (sectionId) => {
        const section = document.getElementById(sectionId);
        if (!section) return;
        section.querySelectorAll('.field-error').forEach(error => error.remove());
        section.querySelectorAll('[aria-invalid="true"]').forEach(control => {
            control.removeAttribute('aria-invalid');
            control.removeAttribute('aria-describedby');
        });
    },
    showError: (sectionId, message, focusId) => {
        const section = document.getElementById(sectionId);
        if (!section) return;
        Utils.clearError(sectionId);
        const error = document.createElement('div');
        error.id = `${sectionId}_error`;
        error.className = 'field-error';
        error.setAttribute('role', 'alert');
        error.textContent = message;
        const calculateButton = section.querySelector('.calculate-btn');
        if (calculateButton) {
            calculateButton.insertAdjacentElement('beforebegin', error);
        } else {
            section.prepend(error);
        }
        const control = focusId ? document.getElementById(focusId) : null;
        if (control) {
            control.setAttribute('aria-invalid', 'true');
            control.setAttribute('aria-describedby', error.id);
            control.focus();
        }
    },
    copy: async (text, btn) => {
        try {
            await navigator.clipboard.writeText(text);
            Utils.feedback(btn);
        } catch (err) {
            const ta = document.createElement("textarea");
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            try {
                document.execCommand('copy');
                Utils.feedback(btn);
            } catch (e) { alert("Copy failed. Please copy manually."); }
            document.body.removeChild(ta);
        }
    },
    feedback: (btn) => {
        const original = btn.innerText;
        btn.innerText = "Copied!";
        btn.style.backgroundColor = "#4C8C4A"; // Lighter Green
        setTimeout(() => {
            btn.innerText = original;
            btn.style.backgroundColor = "";
        }, 2000);
    }
};

function initHomeSearch() {
    const input = document.getElementById('tool_search');
    const status = document.getElementById('tool_search_status');
    const empty = document.getElementById('tool_search_empty');
    if (!input || !status || !empty) return;

    const cards = Array.from(document.querySelectorAll('#home .tool-card'));
    const sections = Array.from(document.querySelectorAll('#home .home-section'));

    const filterTools = () => {
        const query = input.value.trim().toLocaleLowerCase();
        let visibleCount = 0;

        cards.forEach(card => {
            const isVisible = !query || card.textContent.toLocaleLowerCase().includes(query);
            card.classList.toggle('hidden', !isVisible);
            if (isVisible) visibleCount += 1;
        });

        sections.forEach(section => {
            const hasVisibleCard = Array.from(section.querySelectorAll('.tool-card'))
                .some(card => !card.classList.contains('hidden'));
            section.classList.toggle('hidden', !hasVisibleCard);
        });

        empty.classList.toggle('hidden', visibleCount !== 0);
        status.textContent = query
            ? `${visibleCount} tool${visibleCount === 1 ? '' : 's'} found`
            : `${cards.length} tools available`;
    };

    input.addEventListener('input', filterTools);
    filterTools();
}

function enhanceAccessibility() {
    document.querySelectorAll('.tool-card[onclick]').forEach(card => {
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                card.click();
            }
        });
    });

    document.querySelectorAll('.form-group').forEach(group => {
        const label = group.querySelector('label');
        const control = group.querySelector('input, select, textarea');
        if (label && control && control.id && !label.htmlFor) {
            label.htmlFor = control.id;
        }
    });

    document.querySelectorAll('.result-box').forEach(result => {
        result.setAttribute('role', 'status');
        result.setAttribute('aria-live', 'polite');
    });

    document.querySelectorAll('.calculator-section h2').forEach(heading => {
        heading.setAttribute('tabindex', '-1');
    });

}


// Call once a page has rendered its tool forms: fills in the footer version line
// and applies the accessibility enhancements to the finished page.
function initPage() {
    const footer = document.getElementById('app_footer_meta');
    if (footer) {
        footer.innerText = `Version ${APP_META.version} | Last Updated ${APP_META.lastUpdated} | ${APP_META.signature}`;
    }
    enhanceAccessibility();
}

// Back/home buttons inside tool markup. (index.html replaces this while some
// tools still live there; see assets/js/home.js.)
function goHome() {
    const home = document.querySelector('.app-title a');
    window.location.href = home ? home.getAttribute('href') : 'index.html';
}
