// Loads each tool page's scripts (in page order, in a bare sandbox with no real
// DOM) and checks the page is wired up: the scripts run, the page registers its
// start-up code, and every Calculators.X.y / function named by an inline handler
// (onclick, onchange, ... in the HTML or in markup the page code generates) exists.
// This catches a page missing a script or calling something that was renamed.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const toolPages = fs.readdirSync("tools").filter(f => f.endsWith(".html")).map(f => `tools/${f}`);

function stubElement() {
    return new Proxy(function () {}, {
        get: (target, prop) => {
            if (prop === Symbol.toPrimitive) return () => "";
            if (prop === "classList") return { add() {}, remove() {}, toggle() {}, contains: () => false };
            if (prop === "style" || prop === "dataset") return {};
            if (prop === "value" || prop === "innerHTML" || prop === "textContent" || prop === "innerText") return "";
            return stubElement();
        },
        apply: () => stubElement(),
        set: () => true
    });
}

function loadPage(file) {
    const html = fs.readFileSync(file, "utf8");
    const listeners = [];
    const document = {
        addEventListener: (type, fn) => listeners.push({ type, fn }),
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: () => [],
        createElement: () => stubElement(),
        body: stubElement()
    };
    const sandbox = { document, console, navigator: {}, setTimeout, clearTimeout };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    const scripts = [...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map(m => path.join(path.dirname(file), m[1]));
    let sources = "";
    for (const src of scripts) {
        const code = fs.readFileSync(src, "utf8");
        sources += code + "\n";
        assert.doesNotThrow(() => vm.runInContext(code, sandbox, { filename: src }), `${src} fails to load on ${file}`);
    }
    return { html, sandbox, listeners, sources };
}

const isFunction = (sandbox, expression) => {
    try {
        return vm.runInContext(`typeof (${expression}) === "function"`, sandbox);
    } catch {
        return false;
    }
};

for (const file of toolPages) {
    test(`${file} scripts load and its handlers exist`, () => {
        const { html, sandbox, listeners, sources } = loadPage(file);
        assert.ok(listeners.some(l => l.type === "DOMContentLoaded"), `${file} registers no start-up code`);
        assert.ok(isFunction(sandbox, "initPage"), "initPage is available");

        const handlerCode = [...(html + sources).matchAll(/\bon[a-z]+="([^"]+)"/g)].map(m => m[1]);
        const startup = listeners.filter(l => l.type === "DOMContentLoaded").map(l => l.fn.toString()).join("\n");
        const referenced = new Set();
        for (const code of [...handlerCode, startup]) {
            for (const m of code.matchAll(/\b(Calculators\.\w+\.\w+)\s*\(/g)) referenced.add(m[1]);
            for (const m of code.matchAll(/(?:^|[^.\w])(goHome|initPage|switchTab|openTreatmentBlock)\s*\(/g)) referenced.add(m[1]);
        }
        for (const name of referenced) {
            assert.ok(isFunction(sandbox, name), `${file}: ${name} is not defined`);
        }
    });
}
