const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const repositoryRoot = path.resolve(__dirname, "..");
const listFiles = (dir, ext) => fs.readdirSync(path.join(repositoryRoot, dir), { recursive: true })
    .map(f => String(f).replace(/\\/g, "/"))
    .filter(f => f.endsWith(ext))
    .map(f => `${dir}/${f}`);
const applicationSources = [
    "index.html",
    "additional_calculators.html",
    ...listFiles("tools", ".html"),
    ...listFiles("src", ".js"),
    ...listFiles("assets/js", ".js")
].map(file => ({
    file,
    content: fs.readFileSync(path.join(repositoryRoot, file), "utf8")
}));

const prohibitedPrimitives = [
    { name: "fetch", pattern: /\bfetch\s*\(/ },
    { name: "XMLHttpRequest", pattern: /\bXMLHttpRequest\b/ },
    { name: "WebSocket", pattern: /\bWebSocket\b/ },
    { name: "EventSource", pattern: /\bEventSource\b/ },
    { name: "localStorage", pattern: /\blocalStorage\b/ },
    { name: "sessionStorage", pattern: /\bsessionStorage\b/ },
    { name: "cookies", pattern: /document\.cookie/ }
];

test("application sources contain no network or persistent-storage primitives", () => {
    for (const { file, content } of applicationSources) {
        for (const primitive of prohibitedPrimitives) {
            assert.doesNotMatch(
                content,
                primitive.pattern,
                `${file} unexpectedly uses ${primitive.name}`
            );
        }
    }
});

test("the application has no submitting forms", () => {
    for (const file of ["index.html", ...listFiles("tools", ".html")]) {
        const html = fs.readFileSync(path.join(repositoryRoot, file), "utf8");
        assert.doesNotMatch(html, /<form\b/i, `${file} has a form`);
        assert.doesNotMatch(html, /\baction\s*=/i, `${file} has a form action`);
    }
});

test("the local-only privacy notice remains visible", () => {
    const html = fs.readFileSync(path.join(repositoryRoot, "index.html"), "utf8");
    assert.match(html, /Local-only by design\./);
    assert.match(html, /does not upload, save, or share entered information/);
});
