// Shared by the local APIs: JSON in, JSON out, with a size limit.
const MAX_BYTES = 200_000;

export function jsonRoute(server, path, { get, post }) {
  server.middlewares.use(path, (req, res) => {
    const send = (code, data) => {
      res.statusCode = code;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    const run = (work) => {
      try {
        send(200, work());
      } catch (error) {
        send(400, { error: error.message });
      }
    };
    if (req.method === "GET") return run(() => get(new URL(req.url, "http://localhost").searchParams));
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
      let body;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        return send(400, { error: "Richiesta non valida" });
      }
      run(() => post(body));
    });
  });
}
