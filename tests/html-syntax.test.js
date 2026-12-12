const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

for (const file of ["index.html", "additional_calculators.html", "veterinary_calculators.html"]) {
    test(`${file} inline JavaScript parses`, () => {
        const html = fs.readFileSync(file, "utf8");
        const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
        for (const [, source] of scripts) {
            assert.doesNotThrow(() => new Function(source));
        }
    });
}

test("index.html local scripts and stylesheets exist and scripts parse", () => {
    const html = fs.readFileSync("index.html", "utf8");
    const scripts = [...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/gi)].map(m => m[1]);
    const styles = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/gi)].map(m => m[1]);
    assert.ok(scripts.includes("assets/js/common.js"), "shared page code is loaded");
    assert.ok(styles.includes("assets/css/paws.css"), "shared stylesheet is loaded");
    for (const src of [...scripts, ...styles]) {
        assert.doesNotMatch(src, /^(https?:)?\/\//, `${src} must be a local file`);
        assert.ok(fs.existsSync(path.join(src)), `${src} is missing`);
    }
    for (const src of scripts) {
        const source = fs.readFileSync(src, "utf8");
        assert.doesNotThrow(() => new Function(source), `${src} does not parse`);
    }
});
