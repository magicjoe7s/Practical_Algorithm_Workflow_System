const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { categories, tools } = require("../assets/js/tools.js");

const toolPages = fs.readdirSync("tools").filter(f => f.endsWith(".html")).map(f => `tools/${f}`);
const sitePages = ["index.html", ...toolPages];
const read = file => fs.readFileSync(file, "utf8");
const index = read("index.html");

test("every tool has a unique id, a known category, and exactly one location", () => {
    const ids = new Set();
    const categoryKeys = new Set(categories.map(c => c.key));
    for (const tool of tools) {
        assert.ok(!ids.has(tool.id), `duplicate tool id ${tool.id}`);
        ids.add(tool.id);
        assert.ok(categoryKeys.has(tool.category), `${tool.id} has unknown category ${tool.category}`);
        assert.ok(tool.title && tool.description, `${tool.id} needs a title and description`);
        assert.ok(Boolean(tool.page) !== Boolean(tool.section), `${tool.id} needs either a page or a section`);
    }
});

test("every listed page exists, and every page in tools/ is listed", () => {
    const listed = [...new Set(tools.filter(t => t.page).map(t => t.page.split("#")[0]))];
    for (const page of listed) assert.ok(fs.existsSync(page), `${page} is listed but missing`);
    for (const page of toolPages) assert.ok(listed.includes(page), `${page} is not in assets/js/tools.js`);
});

test("tools still inside index.html point at sections and blocks that exist", () => {
    for (const tool of tools.filter(t => t.section)) {
        assert.match(index, new RegExp(`<section id="${tool.section}"`), `${tool.id}: section ${tool.section} missing`);
        if (tool.block) assert.match(index, new RegExp(`id="${tool.block}"`), `${tool.id}: block ${tool.block} missing`);
    }
});

test("links into a page section point at an element that exists", () => {
    for (const tool of tools.filter(t => t.page && t.page.includes("#"))) {
        const [file, id] = tool.page.split("#");
        assert.match(read(file), new RegExp(`id="${id}"`), `${tool.id}: #${id} missing from ${file}`);
    }
});

test("moved tools no longer have a section in index.html", () => {
    for (const page of toolPages) {
        const ids = [...read(page).matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
        for (const id of ids) assert.doesNotMatch(index, new RegExp(`<section id="${id}"`), `${id} is in both ${page} and index.html`);
    }
});

const navLinks = (html, file) => {
    const nav = html.match(/<nav class="site-nav"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(nav, `${file} has no site navigation`);
    return [...nav[1].matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)]
        .map(([, href, text]) => `${href.replace(/^(\.\.\/)?index\.html/, "")}|${text}`);
};

test("every page has the same header navigation and the same footer", () => {
    const expected = categories.map(c => `#cat-${c.key}|${c.nav}`);
    for (const file of sitePages) {
        const html = read(file);
        assert.deepEqual(navLinks(html, file), expected, `${file} header navigation differs`);
        assert.match(html, /<span class="footer-privacy">Local-only: calculations stay in this browser\. Nothing you enter is uploaded or saved\.<\/span>/, `${file} footer privacy line`);
        assert.match(html, /<span id="app_footer_meta">/, `${file} footer version line`);
        assert.match(html, /class="app-title"/, `${file} site title`);
    }
});

test("tool pages have a breadcrumb that matches their category, and a page title", () => {
    for (const tool of tools.filter(t => t.page && !t.page.includes("#"))) {
        const html = read(tool.page);
        const category = categories.find(c => c.key === tool.category);
        assert.match(html, new RegExp(`<a href="\\.\\./index\\.html#cat-${tool.category}">${category.title}</a>`), `${tool.page} breadcrumb category`);
        assert.ok(html.includes(`<span aria-current="page">${tool.title.replace(/&/g, "&amp;")}</span>`), `${tool.page} breadcrumb title`);
        assert.ok(html.includes(`<title>${tool.title.replace(/&/g, "&amp;")} - PAWS</title>`), `${tool.page} <title>`);
    }
});

test("all local links, scripts and stylesheets resolve", () => {
    for (const file of sitePages) {
        const html = read(file);
        const dir = path.dirname(file);
        const refs = [...html.matchAll(/\b(?:href|src)="([^"#]*)(?:#([^"]*))?"/g)];
        for (const [, target, hash] of refs) {
            if (!target) continue; // same-page anchor
            assert.doesNotMatch(target, /^[a-z]+:/i, `${file} links off-site: ${target}`);
            const resolved = path.join(dir, target);
            assert.ok(fs.existsSync(resolved), `${file} links to missing ${target}`);
            if (hash && hash.startsWith("cat-") && resolved.endsWith("index.html")) {
                assert.ok(categories.some(c => `cat-${c.key}` === hash), `${file} links to unknown category #${hash}`);
            }
        }
    }
});
