// Local-only API (dev server) for "Genera": runs the student's Claude Code, one job at a time.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { CLAUDE_ARGS, cleanEnv, generationPrompt, parseFigmaLink, readEvent, REPORT } from "./generate.js";
import { jsonRoute } from "./http.js";
import { backupMockup } from "./mockups-store.js";

const TIMEOUT_MS = 8 * 60_000;
const windows = process.platform === "win32";

export function generateApi(root) {
  let job = { status: "idle", step: "", error: "", startedAt: 0 };
  let child = null;

  const issues = () => {
    try {
      const list = JSON.parse(readFileSync(join(root, REPORT), "utf8")).issues;
      return list.map((i) => `${i.layer}: ${i.problem} → ${i.choice}`);
    } catch {
      return [];
    }
  };
  const state = () => ({ ...job, issues: issues() });

  const finish = (status, error = "") => {
    if (job.status === "running") job = { ...job, status, error };
  };
  // the CLI starts helpers (the Figma bridge): stop the whole tree
  const kill = () => {
    if (!child?.pid) return;
    if (windows) spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"]);
    else child.kill();
  };

  function start(figmaUrl, lang, follow) {
    if (job.status === "running") throw new Error("Sto già generando");
    const frame = parseFigmaLink(figmaUrl);
    backupMockup(root);
    job = { status: "running", step: "starting", error: "", startedAt: Date.now() };
    // on Windows `claude` can be a .cmd file, which needs cmd.exe; the arguments are constants
    const options = { cwd: root, env: cleanEnv(process.env) };
    child = windows ? spawn("cmd", ["/d", "/c", "claude", ...CLAUDE_ARGS], options) : spawn("claude", CLAUDE_ARGS, options);
    const timer = setTimeout(() => {
      finish("error", "Troppo tempo: ho fermato la generazione");
      kill();
    }, TIMEOUT_MS);
    createInterface({ input: child.stdout }).on("line", (line) => {
      const update = readEvent(line);
      if (update?.step && job.status === "running") job = { ...job, step: update.step };
      if (update?.status) finish(update.status, update.error);
    });
    child.stderr.resume();
    child.stdin.on("error", () => {});
    child.stdin.end(generationPrompt(frame, lang, follow));
    const missing = "Non trovo Claude Code: installalo e fai l'accesso";
    child.on("error", () => finish("error", missing));
    child.on("close", () => {
      clearTimeout(timer);
      finish("error", job.step === "starting" ? missing : "La tua AI si è fermata con un errore");
    });
  }

  return {
    name: "generate-api",
    configureServer(server) {
      server.httpServer?.on("close", kill);
      jsonRoute(server, "/api/generate", {
        get: state,
        post: ({ action, figmaUrl, lang, follow }) => {
          if (action === "start") start(figmaUrl, lang, follow);
          else if (action === "stop") {
            finish("idle");
            kill();
          } else throw new Error("Richiesta non valida");
          return state();
        },
      });
    },
  };
}
