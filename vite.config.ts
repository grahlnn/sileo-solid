import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  plugins: [solid()],
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: "index",
      cssFileName: "sileo",
    },
    rollupOptions: {
      external: (id) => id === "solid-js" || id.startsWith("solid-js/"),
    },
  },
});
