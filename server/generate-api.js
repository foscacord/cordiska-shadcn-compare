// Local-only API (dev server) for "Genera": runs the student's Claude Code, one job at a time.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { CLAUDE_ARGS, cleanEnv, FIX_ARGS, fixPrompt, generationPrompt, keepRemaining, parseFigmaLink, readEvent, REPORT } from "./generate.js";
import { jsonRoute } from "./http.js";
import { backupMockup } from "./mockups-store.js";

const TIMEOUT_MS = 8 * 60_000;
const windows = process.platform === "win32";

export function generateApi(root) {
  let job = { status: "idle", step: "", error: "", startedAt: 0 };
  let child = null;

  // what the designer can change in Figma, apart from what concerns the code
  const report = () => {
    try {
      return JSON.parse(readFileSync(join(root, REPORT), "utf8")).issues;
    } catch {
      return [];
    }
  };
  const lines = (list) => list.map((i) => `${i.layer}: ${i.problem} → ${i.choice}`);
  const state = () => {
    const all = report();
    return { ...job, issues: lines(all.filter((i) => i.where !== "code")), codeIssues: lines(all.filter((i) => i.where === "code")) };
  };

  const finish = (status, error = "") => {
    if (job.status === "running") job = { ...job, status, error };
  };
  // the CLI starts helpers (the Figma bridge): stop the whole tree
  const kill = () => {
    if (!child?.pid) return;
    if (windows) spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"]);
    else child.kill();
  };

  function start(kind, figmaUrl, lang, duplicate) {
    if (job.status === "running") throw new Error("Sto già generando");
    const frame = parseFigmaLink(figmaUrl);
    const differences = state().issues;
    if (kind === "fix" && !differences.length) throw new Error("Non c'è niente da sistemare in Figma");
    if (kind !== "fix") backupMockup(root);
    const args = kind === "fix" ? FIX_ARGS : CLAUDE_ARGS;
    job = { status: "running", kind, duplicate, step: "starting", error: "", summary: "", startedAt: Date.now() };
    // on Windows `claude` can be a .cmd file, which needs cmd.exe; the arguments are constants
    const options = { cwd: root, env: cleanEnv(process.env) };
    child = windows ? spawn("cmd", ["/d", "/c", "claude", ...args], options) : spawn("claude", args, options);
    const timer = setTimeout(() => {
      finish("error", "Troppo tempo: ho fermato la generazione");
      kill();
    }, TIMEOUT_MS);
    createInterface({ input: child.stdout }).on("line", (line) => {
      const update = readEvent(line);
      if (update?.step && job.status === "running") job = { ...job, step: update.step };
      if (update?.summary && job.status === "running") job = { ...job, summary: update.summary };
      // a fix on the frame itself: drop what is solved. On a copy the linked frame has not changed.
      if (update?.remaining && kind === "fix" && !duplicate && job.status === "running") {
        writeFileSync(join(root, REPORT), JSON.stringify({ issues: keepRemaining(report(), update.remaining) }, null, 2));
      }
      if (update?.status) finish(update.status, update.error);
    });
    child.stderr.resume();
    child.stdin.on("error", () => {});
    child.stdin.end(kind === "fix" ? fixPrompt(frame, differences, lang, duplicate) : generationPrompt(frame, lang));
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
        post: ({ action, figmaUrl, lang, duplicate }) => {
          if (action === "start" || action === "fix") start(action, figmaUrl, lang, duplicate === true);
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
