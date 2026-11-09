import { defineConfig } from "@rsbuild/core";
import { pluginSolid } from "@rsbuild/plugin-solid";
import { join } from "node:path";

export default defineConfig({
  plugins: [pluginSolid()],
  server: { publicDir: false },
  source: {
    entry: { index: join(import.meta.dirname, "src/index.ts") },
    tsconfigPath: join(import.meta.dirname, "tsconfig.build.json"),
  },
  output: {
    module: true,
    distPath: { root: join(import.meta.dirname, "dist"), js: "", css: "" },
    filename: { js: "[name].js", css: "sileo.css" },
    // Framework ownership stays with the consumer, including compiler/runtime
    // subpaths. No library build may embed a second reactive owner graph.
    externals: [/^(?:solid-js|@solidjs\/(?:web|signals))(?:\/.*)?$/],
    minify: false,
  },
  performance: { chunkSplit: { strategy: "all-in-one" } },
  tools: {
    htmlPlugin: false,
    rspack: { output: { library: { type: "module" } }, externalsType: "module" },
  },
});
