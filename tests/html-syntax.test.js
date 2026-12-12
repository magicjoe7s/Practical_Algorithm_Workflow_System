const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const toolPages = fs.readdirSync("tools").filter(f => f.endsWith(".html")).map(f => `tools/${f}`);
const pages = ["index.html", "additional_calculators.html", "veterinary_calculators.html", ...toolPages];

for (const file of pages) {
    test(`${file} inline JavaScript parses`, () => {
        const html = fs.readFileSync(file, "utf8");
        const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
        for (const [, source] of scripts) {
            assert.doesNotThrow(() => new Function(source));
        }
    });
}

for (const file of ["index.html", ...toolPages]) {
    test(`${file} loads the shared stylesheet and code, and its local scripts parse`, () => {
        const html = fs.readFileSync(file, "utf8");
        const dir = path.dirname(file);
        const scripts = [...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/gi)].map(m => m[1]);
        const styles = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/gi)].map(m => m[1]);
        const resolve = src => path.normalize(path.join(dir, src)).replace(/\\/g, "/");
        assert.ok(scripts.map(resolve).includes("assets/js/common.js"), "shared page code is loaded");
        assert.ok(styles.map(resolve).includes("assets/css/paws.css"), "shared stylesheet is loaded");
        for (const src of [...scripts, ...styles]) {
            assert.doesNotMatch(src, /^(https?:)?\/\//, `${src} must be a local file`);
            assert.ok(fs.existsSync(resolve(src)), `${src} is missing`);
        }
        for (const src of scripts) {
            const source = fs.readFileSync(resolve(src), "utf8");
            assert.doesNotThrow(() => new Function(source), `${src} does not parse`);
        }
    });
}
