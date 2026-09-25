import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: resolve(root, "demo"),
  plugins: [solid()],
  resolve: {
    alias: {
      "@imago/sileo-solid": resolve(root, "dist/index.js"),
    },
  },
});
