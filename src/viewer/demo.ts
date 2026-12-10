// The online version is only to look at: the answers the local server would give, fixed at build time.
const files = import.meta.glob("../mockup/*", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

const report: { where?: string; layer: string; problem: string; choice: string }[] = JSON.parse(files["../mockup/figma-report.json"] ?? "{\"issues\":[]}").issues;
const lines = (list: typeof report) => list.map((i) => `${i.layer}: ${i.problem} → ${i.choice}`);

const answers: Record<string, object> = {
  "/api/designs": { designs: ["cordiska", "shadcn-default"], active: "cordiska" },
  "/api/mockups": {
    items: [],
    suggestion: "Mockup",
    unsaved: false,
    code: Object.entries(files)
      .filter(([name]) => !name.endsWith(".json"))
      .map(([name, code]) => `// ${name.replace("..", "src")}\n${code.trimEnd()}\n`)
      .join("\n"),
  },
  "/api/generate": {
    status: "idle",
    step: "",
    error: "",
    startedAt: 0,
    issues: lines(report.filter((i) => i.where !== "code")),
    codeIssues: lines(report.filter((i) => i.where === "code")),
  },
};

const real = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const path = new URL(input instanceof Request ? input.url : String(input), location.origin).pathname;
  if (!(path in answers)) return real(input, init);
  // choosing the design the page already shows is the one request that can be honoured
  const chosen = init?.method === "POST" && path === "/api/designs" && JSON.parse(String(init.body)).name === "cordiska";
  if (init?.method === "POST" && !chosen) {
    return Response.json({ error: "Online si può solo guardare: per provarlo scarica il progetto" }, { status: 400 });
  }
  return Response.json(answers[path]);
};
