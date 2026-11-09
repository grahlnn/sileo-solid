import { defineConfig } from "@rsbuild/core";
import { pluginSolid } from "@rsbuild/plugin-solid";
import { join } from "node:path";
import { readFileSync } from "node:fs";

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
    copy: [
      {
        from: join(import.meta.dirname, "package.json"),
        to: "package.json",
        transform: () => {
          const manifest = JSON.parse(
            readFileSync(join(import.meta.dirname, "package.json"), "utf8"),
          );
          return (
            JSON.stringify(
              {
                name: manifest.name,
                version: manifest.version,
                private: manifest.private,
                type: "module",
                main: "./index.js",
                module: "./index.js",
                types: "./index.d.ts",
                exports: {
                  ".": { types: "./index.d.ts", solid: "./source/index.ts", import: "./index.js" },
                  "./styles.css": "./sileo.css",
                },
                sideEffects: ["./sileo.css"],
                peerDependencies: manifest.peerDependencies,
              },
              null,
              2,
            ) + "\n"
          );
        },
      },
      { from: join(import.meta.dirname, "README.md"), to: "README.md" },
      { from: join(import.meta.dirname, "src"), to: "source" },
      { from: join(import.meta.dirname, "LICENSE"), to: "LICENSE", toType: "file" },
    ],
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
