import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { isUnsaved, listSaved, openMockup, saveMockup, setAligned, suggestName } from "../server/mockups-store.js";

function project(t) {
  const root = mkdtempSync(join(tmpdir(), "mockups-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "src", "mockup"), { recursive: true });
  const write = (file, text) => writeFileSync(join(root, "src", "mockup", file), text);
  const read = (file) => readFileSync(join(root, "src", "mockup", file), "utf8");
  write("Mockup.tsx", "// name: Login card\nexport default 1;\n");
  return { root, write, read };
}

test("suggests the frame name written by the AI, then the Figma link slug", (t) => {
  const { root, write } = project(t);
  assert.equal(suggestName(root, ""), "Login card");
  write("Mockup.tsx", "export default 1;\n");
  assert.equal(suggestName(root, "https://www.figma.com/design/abc/Pagina-Prezzi?node-id=1"), "Pagina Prezzi");
  assert.equal(suggestName(root, ""), "Mockup");
});

test("saves code and link, and brings both back", (t) => {
  const { root, write, read } = project(t);
  const id = saveMockup(root, { name: "Login card", figmaUrl: "https://figma.com/design/a/x", design: "repubblica" });
  assert.equal(isUnsaved(root), false);

  write("Mockup.tsx", "export default 2;\n");
  write("Extra.tsx", "export const x = 1;\n");
  assert.equal(isUnsaved(root), true);

  const opened = openMockup(root, id);
  assert.equal(opened.figmaUrl, "https://figma.com/design/a/x");
  assert.equal(opened.design, "repubblica");
  assert.match(read("Mockup.tsx"), /default 1/);
  assert.equal(existsSync(join(root, "src", "mockup", "Extra.tsx")), false);
  // what was on screen is not lost
  assert.match(readFileSync(join(root, "saved", ".backup", "Mockup.tsx"), "utf8"), /default 2/);
  assert.deepEqual(listSaved(root).map((i) => i.id), [id]);
});

test("the aligned check survives only if the code did not change", (t) => {
  const { root, write } = project(t);
  const id = saveMockup(root, { name: "Card" });
  setAligned(root, id, true);
  saveMockup(root, { name: "card" });
  assert.equal(listSaved(root)[0].aligned, true);
  write("Mockup.tsx", "export default 3;\n");
  saveMockup(root, { name: "card" });
  assert.equal(listSaved(root)[0].aligned, false);
  assert.equal(listSaved(root).length, 1);
});

test("names cannot overwrite each other or leave the folder", (t) => {
  const { root } = project(t);
  assert.equal(saveMockup(root, { name: "Home!" }), "home");
  assert.equal(saveMockup(root, { name: "Home?" }), "home-2");
  assert.equal(saveMockup(root, { name: "../../fuori" }), "fuori");
  assert.throws(() => saveMockup(root, { name: "..." }), /nome/);
  assert.throws(() => openMockup(root, "../src"), /non trovato/);
});
