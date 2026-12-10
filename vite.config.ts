import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { designsApi } from "./server/designs-api.js";
import { generateApi } from "./server/generate-api.js";
import { mockupsApi } from "./server/mockups-api.js";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

const { version, releaseDate } = JSON.parse(readFileSync(path("package.json"), "utf8"));

export default defineConfig({
  define: { __VERSION__: JSON.stringify(version), __RELEASED__: JSON.stringify(releaseDate) },
  plugins: [react(), tailwindcss(), designsApi(path(".")), mockupsApi(path(".")), generateApi(path("."))],
  server: { watch: { ignored: ["**/saved/**"] } },
  resolve: { alias: { "@": path("./src") } },
  build: { rollupOptions: { input: [path("./index.html"), path("./preview.html")] } },
});
