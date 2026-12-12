// Home page (index.html): builds the tool cards from PAWS_TOOLS (assets/js/tools.js),
// then sets up search. Category links (#cat-<key>) scroll to that group.
const PAWSHome = {
    esc: s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])),

    render: () => {
        const container = document.getElementById('home_tools');
        if (!container) return;
        const { categories, tools } = PAWS_TOOLS;
        container.innerHTML = categories.map(category => {
            const cards = tools.filter(tool => tool.category === category.key).map(tool =>
                `<a class="tool-card" href="${PAWSHome.esc(tool.page)}"><h3>${PAWSHome.esc(tool.title)}</h3><p>${PAWSHome.esc(tool.description)}</p></a>`
            ).join('');
            return `<div class="home-section" id="cat-${category.key}"><h2 class="home-section-title">${PAWSHome.esc(category.title)}</h2><div class="home-grid">${cards}</div></div>`;
        }).join('');
    },

    // Old single-page links (index.html#tool-<id>) go to the tool's own page.
    redirectOldLink: () => {
        const hash = decodeURIComponent(window.location.hash.slice(1));
        if (!hash.startsWith('tool-')) return false;
        const tool = PAWS_TOOLS.tools.find(t => t.id === hash.slice(5));
        if (!tool) return false;
        window.location.replace(tool.page);
        return true;
    },

    // The cards are added after the browser's own jump to #cat-..., so jump again.
    scrollToCategory: () => {
        const hash = window.location.hash.slice(1);
        if (hash.startsWith('cat-')) document.getElementById(hash)?.scrollIntoView({ block: 'start' });
    },

    init: () => {
        if (PAWSHome.redirectOldLink()) return;
        PAWSHome.render();
        initPage();
        initHomeSearch();
        PAWSHome.scrollToCategory();
        window.addEventListener('hashchange', () => PAWSHome.redirectOldLink() || PAWSHome.scrollToCategory());
    }
};

document.addEventListener('DOMContentLoaded', PAWSHome.init);
