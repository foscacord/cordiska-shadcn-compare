// Local-only API (dev server): the chosen design lives on disk, so the student's AI can read it.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsonRoute } from "./http.js";
import { safeName, themeFromDesign } from "./theme.js";

export function designsApi(root) {
  const dir = join(root, "designs");
  const stateFile = join(dir, ".active");

  const list = () => {
    mkdirSync(dir, { recursive: true });
    return readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort();
  };
  // a design that was removed or renamed falls back to the default
  const active = () => {
    const name = existsSync(stateFile) ? readFileSync(stateFile, "utf8").trim() : "";
    return list().includes(name) ? name : "shadcn-default";
  };
  const activate = (name) => {
    const markdown = readFileSync(join(dir, `${name}.md`), "utf8");
    writeFileSync(join(root, "DESIGN.md"), markdown);
    writeFileSync(join(root, "src", "design-theme.css"), themeFromDesign(markdown));
    writeFileSync(stateFile, name);
  };

  return {
    name: "designs-api",
    configureServer(server) {
      jsonRoute(server, "/api/designs", {
        get: () => ({ designs: list(), active: active() }),
        post: ({ name: raw, content }) => {
          const name = safeName(raw);
          if (!name) throw new Error("Nome del file non valido");
          if (typeof content === "string") {
            mkdirSync(dir, { recursive: true });
            writeFileSync(join(dir, `${name}.md`), content);
          }
          if (!list().includes(name)) throw new Error("Design non trovato");
          activate(name);
          return { designs: list(), active: name };
        },
      });
    },
  };
}
