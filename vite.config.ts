import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    {
      name: "legacy-feedback-bundles",
      generateBundle(_options, bundle) {
        for (const suffix of [".js", ".iife.js"]) {
          const chunk = bundle[`qubrics-feedback${suffix}`];
          if (chunk?.type === "chunk") {
            this.emitFile({ type: "asset", fileName: `sendmux-feedback${suffix}`, source: chunk.code });
          }
        }
      }
    }
  ],
  build: {
    rolldownOptions: {
      output: {
        footer: (chunk) =>
          chunk.fileName.endsWith(".iife.js") ? "var SendmuxFeedback = QubricsFeedback;" : ""
      }
    },
    lib: {
      entry: resolve(import.meta.dirname, "src/index.ts"),
      name: "QubricsFeedback",
      formats: ["es", "iife"],
      fileName: (format) => (format === "es" ? "qubrics-feedback.js" : "qubrics-feedback.iife.js")
    }
  }
});
