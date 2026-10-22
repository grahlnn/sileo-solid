import { withRsbuildConfig } from "@rstest/adapter-rsbuild";
import { defineConfig } from "@rstest/core";

export default defineConfig({
  extends: withRsbuildConfig({ configPath: "./rsbuild.demo.config.ts" }),
  testEnvironment: "happy-dom",
  include: ["tests/**/*.test.tsx"],
  restoreMocks: true,
});
