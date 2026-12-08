import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";

const root = resolve("site");
const htmlPath = resolve(root, "index.html");
const jsPath = resolve(root, "app.js");
const cssPath = resolve(root, "styles.css");

for (const path of [htmlPath, jsPath, cssPath, resolve(root, "favicon.svg")]) {
  assert.ok(existsSync(path), `Missing Netlify site asset: ${path}`);
}

const html = readFileSync(htmlPath, "utf8");
const js = readFileSync(jsPath, "utf8");
const css = readFileSync(cssPath, "utf8");

assert.match(html, /<title>[^<]+<\\/title>/i, "The demo page needs a title.");
assert.match(html, /<main\\b/i, "The demo page needs a main landmark.");
assert.match(html, /id="demo"/, "The interactive demo section is missing.");
assert.match(html, /id="priority-list"/, "The project overview list is missing.");
assert.match(html, /id="issue-rows"/, "The issue list is missing.");
assert.match(html, /id="handoff-text"/, "The handoff preview is missing.");
assert.match(html, /href="\\/styles\\.css"/, "The stylesheet must be linked.");
assert.match(html, /src="\\/app\\.js"/, "The demo script must be linked.");

const ids = [...html.matchAll(/\\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], "HTML element IDs must be unique.");

for (const id of ["toast", "menu", "nav", "search", "filter", "copy", "refresh", "close-modal", "modal"]) {
  assert.ok(ids.includes(id), `Missing element required by the demo script: #${id}`);
}

const referencedIds = [...js.matchAll(/byId\\(["']([^"']+)["']\\)/g)].map((match) => match[1]);
for (const id of referencedIds) {
  assert.ok(ids.includes(id), `The demo script refers to a missing HTML element: #${id}`);
}

for (const hash of [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1])) {
  assert.ok(ids.includes(hash), `Broken in-page link: #${hash}`);
}

const syntax = spawnSync(process.execPath, ["--check", jsPath], { encoding: "utf8" });
assert.equal(syntax.status, 0, `The demo JavaScript has a syntax error:\\n${syntax.stderr || syntax.stdout}`);

assert.ok(js.includes("renderPriority();") && js.includes("renderIssues();") && js.includes("renderHandoffs();"), "The sample workspace must initialize all three views.");
assert.ok(css.includes(".workspace") && css.includes("@media"), "The demo needs workspace styling and responsive layout.");

console.log(`Netlify demo validation passed: ${ids.length} unique page IDs, ${referencedIds.length} checked JavaScript element references, JavaScript syntax, navigation targets, and required assets.`);
