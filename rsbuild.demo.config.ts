import { defineConfig } from "@rsbuild/core";
import { pluginSolid } from "@rsbuild/plugin-solid";

export default defineConfig({
  plugins: [pluginSolid()],
  source: { entry: { index: "./demo/main.tsx" } },
  output: { distPath: { root: "demo-dist" }, assetPrefix: "auto" },
  html: { template: "./demo/index.html" },
  server: { host: "127.0.0.1", port: 3007, strictPort: true, publicDir: false },
});
