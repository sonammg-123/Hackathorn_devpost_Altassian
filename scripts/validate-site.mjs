import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";

const root = resolve("site");
const htmlPath = resolve(root, "index.html");
const jsPath = resolve(root, "app.js");
const cssPath = resolve(root, "styles.css");

for (const path of [htmlPath, jsPath, cssPath, resolve(root, "favicon.svg")]) {
  assert.ok(existsSync(path), "Missing Netlify site asset: " + path);
}

const html = readFileSync(htmlPath, "utf8");
const js = readFileSync(jsPath, "utf8");
const css = readFileSync(cssPath, "utf8");

assert.ok(/<title>[^<]+<\/title>/i.test(html), "The demo page needs a title.");
assert.ok(/<main\b/i.test(html), "The demo page needs a main landmark.");
assert.ok(html.includes('id="demo"'), "The interactive demo section is missing.");
assert.ok(html.includes('id="priority-list"'), "The project overview list is missing.");
assert.ok(html.includes('id="issue-rows"'), "The issue list is missing.");
assert.ok(html.includes('id="handoff-text"'), "The handoff preview is missing.");
assert.ok(html.includes('href="/styles.css"'), "The stylesheet must be linked.");
assert.ok(html.includes('src="/app.js"'), "The demo script must be linked.");
assert.ok(html.includes('href="https://joeygpt.netlify.app/"') && html.includes('Create account / Sign in with Google'), "The live JoeyGPT account entry point is missing.");
assert.ok(html.includes('class="joey-fab"') && html.includes('Try live JoeyGPT'), "The live JoeyGPT launcher is missing.");
assert.ok(html.includes('id="try-joey"'), "The live JoeyGPT onboarding section is missing.");
assert.ok(!html.includes("<iframe"), "The live assistant should open directly instead of relying on an embedded iframe.");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], "HTML element IDs must be unique.");

for (const id of ["toast", "menu", "nav", "search", "filter", "copy", "refresh", "close-modal", "modal"]) {
  assert.ok(ids.includes(id), "Missing element required by the demo script: #" + id);
}

// These controls are intentionally inserted into the issue inspector when a
// user selects a sample issue. Confirm their markup is present in the renderer.
const dynamicIds = new Set(["detail-handoff", "detail-task"]);
for (const id of dynamicIds) {
  assert.ok(js.includes('id="' + id + '"'), "Missing dynamically rendered control: #" + id);
}

const referencedIds = [...js.matchAll(/byId\(["']([^"']+)["']\)/g)].map((match) => match[1]);
for (const id of referencedIds) {
  assert.ok(
    ids.includes(id) || dynamicIds.has(id),
    "The demo script refers to a missing HTML or dynamically rendered element: #" + id
  );
}

for (const hash of [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1])) {
  assert.ok(ids.includes(hash), "Broken in-page link: #" + hash);
}

const syntax = spawnSync(process.execPath, ["--check", jsPath], { encoding: "utf8" });
assert.equal(syntax.status, 0, "The demo JavaScript has a syntax error:\n" + (syntax.stderr || syntax.stdout));

assert.ok(
  js.includes("renderPriority();") && js.includes("renderIssues();") && js.includes("renderHandoffs();"),
  "The sample workspace must initialize all three views."
);
assert.ok(css.includes(".workspace") && css.includes("@media"), "The demo needs workspace styling and responsive layout.");
assert.ok(html.includes('class="sandwich-layer bread-bottom"') && html.includes('class="sandwich-layer bread-top"'), "The animated sandwich needs its bread layers.");
assert.ok(["butter", "lettuce", "tomato", "cheese", "filling"].every((layer) => html.includes('sandwich-layer ' + layer)), "The animated sandwich is missing a filling layer.");
assert.ok(css.includes("@keyframes layer-arrive") && css.includes("prefers-reduced-motion"), "The sandwich assembly needs an animation and a reduced-motion fallback.");
assert.ok(css.includes(".live-start") && css.includes(".live-capabilities"), "The live JoeyGPT onboarding section needs its styling.");

console.log(
  "Netlify demo validation passed: " + ids.length + " unique static page IDs, " +
  referencedIds.length + " checked JavaScript element references, dynamically rendered controls, JavaScript syntax, navigation targets, and required assets."
);
