// Local-only API (dev server): the chosen design lives on disk, so the student's AI can read it.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { safeName, themeFromDesign } from "./theme.js";

const MAX_BYTES = 200_000;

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
      server.middlewares.use("/api/designs", (req, res) => {
        const send = (code, data) => {
          res.statusCode = code;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(data));
        };
        if (req.method === "GET") return send(200, { designs: list(), active: active() });
        // JSON only: a form on another website cannot send this without a CORS preflight.
        if (req.method !== "POST" || !req.headers["content-type"]?.startsWith("application/json")) {
          return send(405, { error: "Richiesta non valida" });
        }
        const chunks = [];
        let size = 0;
        req.on("data", (chunk) => {
          size += chunk.length;
          if (size <= MAX_BYTES) chunks.push(chunk);
        });
        req.on("end", () => {
          if (size > MAX_BYTES) return send(413, { error: "File troppo grande (max 200 KB)" });
          try {
            const { name: raw, content } = JSON.parse(Buffer.concat(chunks).toString("utf8"));
            const name = safeName(raw);
            if (!name) return send(400, { error: "Nome del file non valido" });
            if (typeof content === "string") {
              mkdirSync(dir, { recursive: true });
              writeFileSync(join(dir, `${name}.md`), content);
            }
            if (!list().includes(name)) return send(404, { error: "Design non trovato" });
            activate(name);
            send(200, { designs: list(), active: name });
          } catch {
            send(400, { error: "Non sono riuscito a salvare il design" });
          }
        });
      });
    },
  };
}
