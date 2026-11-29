import { defineConfig } from "vite";
import { cpSync, existsSync } from "node:fs";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three")) return "three";
          if (id.includes("node_modules/pdfjs-dist")) return "pdfjs";
          if (id.includes("node_modules/chart.js") || id.includes("node_modules/chartjs")) return "charts";
          if (id.includes("node_modules/lucide")) return "icons";
          return undefined;
        }
      }
    }
  },
  plugins: [{
    name: "copy-static-project-files",
    closeBundle() {
      const dist = resolve("dist");
      if (existsSync(resolve("404.html"))) cpSync(resolve("404.html"), resolve(dist, "404.html"));
      if (existsSync(resolve("docs"))) cpSync(resolve("docs"), resolve(dist, "docs"), { recursive: true });
      if (existsSync(resolve("public"))) cpSync(resolve("public"), dist, { recursive: true });
    }
  }]
});
