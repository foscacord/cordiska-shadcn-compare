// Saved mockups on disk: saved/<id>/code (a copy of src/mockup) + meta.json.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { safeName } from "./theme.js";

const current = (root) => join(root, "src", "mockup");
const store = (root) => join(root, "saved");

const files = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true }).map(String).filter((f) => statSync(join(dir, f)).isFile()).sort()
    : [];

const sameCode = (a, b) => {
  const names = files(a);
  return names.join() === files(b).join() && names.every((f) => readFileSync(join(a, f)).equals(readFileSync(join(b, f))));
};

const readMeta = (root, id) => {
  try {
    return JSON.parse(readFileSync(join(store(root), id, "meta.json"), "utf8"));
  } catch {
    return null; // not a saved mockup (.backup) or a half-written one
  }
};

const writeMeta = (root, id, meta) => writeFileSync(join(store(root), id, "meta.json"), `${JSON.stringify(meta, null, 2)}\n`);

export function listSaved(root) {
  if (!existsSync(store(root))) return [];
  return readdirSync(store(root))
    .map((id) => ({ id, ...readMeta(root, id) }))
    .filter((item) => item.name)
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

// the AI writes `// name: …` with the Figma frame name; the link slug is the fallback
export function suggestName(root, figmaUrl = "") {
  const dir = current(root);
  const ordered = files(dir).sort((a, b) => Number(b === "Mockup.tsx") - Number(a === "Mockup.tsx"));
  for (const file of ordered) {
    const found = readFileSync(join(dir, file), "utf8").match(/^\/\/[ \t]*name:[ \t]*(.+)$/im);
    if (found) return found[1].trim().slice(0, 80);
  }
  const slug = figmaUrl.match(/figma\.com\/(?:design|file|proto)\/[^/?]+\/([^/?]+)/)?.[1];
  if (!slug) return "Mockup";
  try {
    return decodeURIComponent(slug).replace(/-+/g, " ").trim().slice(0, 80) || "Mockup";
  } catch {
    return "Mockup";
  }
}

// what a developer receives: every file of the code on screen, each under its path
export const readCode = (root) =>
  files(current(root))
    .filter((f) => !f.endsWith(".json"))
    .map((f) => `// src/mockup/${f.replaceAll("\\", "/")}\n${readFileSync(join(current(root), f), "utf8").trimEnd()}\n`)
    .join("\n");

export const isUnsaved = (root) => !listSaved(root).some((item) => sameCode(current(root), join(store(root), item.id, "code")));

export function saveMockup(root, { name, figmaUrl, design }, now = new Date()) {
  const title = String(name ?? "").trim().slice(0, 80);
  const base = safeName(title);
  if (!base) throw new Error("Scrivi un nome con almeno una lettera o un numero");
  // same name (ignoring case) updates it; a different name with the same folder name gets -2, -3…
  let id = base;
  let previous = readMeta(root, id);
  for (let n = 2; previous && previous.name.toLowerCase() !== title.toLowerCase(); n++) {
    id = `${base}-${n}`;
    previous = readMeta(root, id);
  }
  const code = join(store(root), id, "code");
  const unchanged = previous !== null && sameCode(current(root), code);
  rmSync(code, { recursive: true, force: true });
  cpSync(current(root), code, { recursive: true });
  writeMeta(root, id, {
    name: title,
    figmaUrl: String(figmaUrl ?? ""),
    design: String(design ?? ""),
    // the check was about the old code
    aligned: unchanged && previous.aligned,
    savedAt: now.toISOString(),
  });
  return id;
}

const find = (root, id) => {
  const item = listSaved(root).find((i) => i.id === id);
  if (!item) throw new Error("Salvataggio non trovato");
  return item;
};

export function setAligned(root, id, aligned) {
  const { id: _, ...meta } = find(root, id);
  writeMeta(root, id, { ...meta, aligned: aligned === true });
}

export function backupMockup(root) {
  const backup = join(store(root), ".backup");
  rmSync(backup, { recursive: true, force: true });
  mkdirSync(backup, { recursive: true });
  cpSync(current(root), backup, { recursive: true });
}

export function openMockup(root, id) {
  const item = find(root, id);
  const from = join(store(root), id, "code");
  const to = current(root);
  backupMockup(root);
  // copy first, delete after: the preview never sees a missing Mockup.tsx
  cpSync(from, to, { recursive: true });
  const keep = new Set(files(from));
  for (const file of files(to)) if (!keep.has(file)) rmSync(join(to, file));
  return item;
}
