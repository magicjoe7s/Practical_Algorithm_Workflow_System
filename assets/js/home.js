// Home page: builds the tool cards from PAWS_TOOLS (assets/js/tools.js).
//
// Transitional: tools that have not moved to their own page yet still live as
// sections of index.html. Links of the form #tool-<id> open them (so the browser
// back button and bookmarks work), and #cat-<key> scrolls to a home category.
const PAWSHome = {
    esc: s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])),

    render: () => {
        const container = document.getElementById('home_tools');
        if (!container) return;
        const { categories, tools } = PAWS_TOOLS;
        container.innerHTML = categories.map(category => {
            const cards = tools.filter(tool => tool.category === category.key).map(tool => {
                const href = tool.page || `#tool-${tool.id}`;
                return `<a class="tool-card" href="${PAWSHome.esc(href)}"><h3>${PAWSHome.esc(tool.title)}</h3><p>${PAWSHome.esc(tool.description)}</p></a>`;
            }).join('');
            return `<div class="home-section" id="cat-${category.key}"><h2 class="home-section-title">${PAWSHome.esc(category.title)}</h2><div class="home-grid">${cards}</div></div>`;
        }).join('');
    },

    showSection: (id) => {
        const target = document.getElementById(id);
        if (!target) return false;
        document.querySelectorAll('.calculator-section').forEach(sec => sec.classList.remove('active'));
        target.classList.add('active');
        document.getElementById('back-home')?.classList.toggle('hidden', id === 'home');
        window.scrollTo(0, 0);
        return true;
    },

    focusBlock: (blockId) => {
        window.requestAnimationFrame(() => {
            const block = document.getElementById(blockId);
            if (!block) return;
            document.querySelectorAll('.protocol-block').forEach(el => el.classList.remove('is-focused'));
            block.classList.add('is-focused');
            block.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.setTimeout(() => block.classList.remove('is-focused'), 2200);
        });
    },

    route: () => {
        const hash = decodeURIComponent(window.location.hash.slice(1));
        if (hash.startsWith('tool-')) {
            const tool = PAWS_TOOLS.tools.find(t => t.id === hash.slice(5));
            if (tool && tool.page) {
                window.location.replace(tool.page);
                return;
            }
            if (tool && PAWSHome.showSection(tool.section)) {
                if (tool.block) PAWSHome.focusBlock(tool.block);
                return;
            }
        }
        PAWSHome.showSection('home');
        if (hash.startsWith('cat-')) {
            document.getElementById(hash)?.scrollIntoView({ block: 'start' });
        }
    },

    init: () => {
        PAWSHome.render();
        window.addEventListener('hashchange', PAWSHome.route);
        PAWSHome.route();
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !document.getElementById('home').classList.contains('active')) {
                goHome();
                document.getElementById('tool_search')?.focus();
            }
        });
    }
};

// Still called by buttons inside index.html sections (e.g. Treatment "Back").
function goHome() {
    if (window.location.hash && window.location.hash !== '#home') {
        window.location.hash = 'home';
    } else {
        PAWSHome.showSection('home');
    }
}
