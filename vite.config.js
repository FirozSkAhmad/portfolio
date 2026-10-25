import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import seo from "./seo/plugin.js";

export default defineConfig({
  plugins: [react(), seo()],
  server: { port: 5173 },
  // three.js + drei make one large chunk by nature; don't warn about it.
  build: { chunkSizeWarningLimit: 1600 },
});
