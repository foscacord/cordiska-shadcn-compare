import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { designsApi } from "./server/designs-api.js";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss(), designsApi(path("."))],
  resolve: { alias: { "@": path("./src") } },
  build: { rollupOptions: { input: [path("./index.html"), path("./preview.html")] } },
});
