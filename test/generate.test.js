import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { CLAUDE_ARGS, cleanEnv, FIX_ARGS, fixPrompt, generationPrompt, keepRemaining, parseFigmaLink, readEvent, splitRemaining } from "../server/generate.js";

test("accepts only a Figma frame link", () => {
  assert.equal(parseFigmaLink("https://www.figma.com/design/abc123/Kit?node-id=12-34").nodeId, "12:34");
  for (const bad of [
    "https://evil.com/design/abc?node-id=1-2",
    "https://www.figma.com/design/abc/x?node-id=1-2 --dangerously-skip-permissions",
    "https://www.figma.com/design/abc/x",
    "https://www.figma.com/design/abc/x?node-id=1&2",
  ]) assert.throws(() => parseFigmaLink(bad));
});

test("the link never reaches the command line", () => {
  const frame = parseFigmaLink("https://figma.com/design/abc/x?node-id=1-2");
  assert.ok(generationPrompt(frame, "en").includes(frame.url));
  assert.ok(CLAUDE_ARGS.every((a) => !a.includes("figma.com") && !a.includes(" ")));
});

test("shadcn wins over what Figma draws differently", () => {
  assert.match(generationPrompt(parseFigmaLink("https://figma.com/design/abc/x?node-id=1-2"), "it"), /follow shadcn/);
});

test("the AI cannot run commands or edit outside the mockup", () => {
  const { allow, deny } = JSON.parse(readFileSync("server/claude-settings.json", "utf8")).permissions;
  assert.ok(allow.every((rule) => rule === "Edit(./src/mockup/**)" || rule.startsWith("mcp__figma-bridge__")));
  for (const tool of ["Bash", "PowerShell", "WebFetch"]) assert.ok(deny.includes(tool));
});

test("fixing Figma cannot delete, run commands or touch files", () => {
  assert.ok(FIX_ARGS.includes("server/claude-settings-fix.json"));
  const { allow, deny } = JSON.parse(readFileSync("server/claude-settings-fix.json", "utf8")).permissions;
  assert.ok(allow.every((rule) => rule.startsWith("mcp__figma-bridge__") && !rule.includes("delete")));
  for (const tool of ["Bash", "PowerShell", "WebFetch", "Edit", "Write"]) assert.ok(deny.includes(tool));
});

test("reads progress and the not-connected answer", () => {
  const use = (name) => JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name }] } });
  assert.deepEqual(readEvent(use("mcp__figma-bridge__get_node")), { step: "reading" });
  assert.deepEqual(readEvent(use("Write")), { step: "writing" });
  assert.equal(readEvent(JSON.stringify({ type: "result", result: "FIGMA_NOT_CONNECTED" })).status, "error");
  assert.equal(readEvent("not json"), null);
});

test("every viewer string and server message has an English version", () => {
  const en = JSON.parse(readFileSync("src/viewer/en.json", "utf8"));
  const read = (dir) => readdirSync(dir).filter((f) => /\.(tsx|js)$/.test(f)).map((f) => readFileSync(`${dir}/${f}`, "utf8")).join("\n");
  const viewer = [...read("src/viewer").matchAll(/(?:\b(?:t|flash)\(|label: |text: )"((?:[^"\\]|\\.)+)"/g)];
  const server = [...read("server").matchAll(/(?:new Error\(|error: |missing = |finish\("error", )"([^"]+)"/g)];
  const missing = [...viewer, ...server].map((m) => m[1]).filter((key) => !(key in en));
  assert.deepEqual(missing, []);
});

test("a host session's variables do not reach the AI", () => {
  const own = { ANTHROPIC_API_KEY: "x", CLAUDE_CODE_USE_BEDROCK: "1" };
  assert.deepEqual(cleanEnv(own), own);
  assert.deepEqual(cleanEnv({ CLAUDE_AGENT_SDK_VERSION: "1", ANTHROPIC_BASE_URL: "u" }), {});
  assert.deepEqual(Object.keys(cleanEnv({ CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "a", ANTHROPIC_BASE_URL: "u", PATH: "p" })), ["PATH"]);
});

test("Figma is changed in place unless a copy is asked for", () => {
  const frame = { url: "https://www.figma.com/design/x?node-id=1-2", nodeId: "1:2" };
  assert.match(fixPrompt(frame, ["a"], "it"), /do not duplicate or move it/);
  assert.match(fixPrompt(frame, ["a"], "it", true), /Duplicate the frame with duplicate_nodes/);
});

test("after a fix only the open differences stay in the list", () => {
  assert.deepEqual(splitRemaining("Done.\nREMAINING: 1, 3"), { summary: "Done.", remaining: [1, 3] });
  assert.deepEqual(splitRemaining("All done.\n**REMAINING: none**").remaining, []);
  assert.equal(splitRemaining("No such line").remaining, null);
  const issues = [{ where: "figma", layer: "a" }, { where: "code", layer: "x" }, { where: "figma", layer: "b" }];
  assert.deepEqual(keepRemaining(issues, [2]).map((i) => i.layer), ["x", "b"]);
  assert.deepEqual(keepRemaining(issues, []).map((i) => i.layer), ["x"]);
});
