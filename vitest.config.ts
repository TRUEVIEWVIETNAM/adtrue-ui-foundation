import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: {
    // Examples import "@adtrue/react" like an app would; tests resolve it to the source.
    alias: { "@adtrue/react": fileURLToPath(new URL("./packages/react/src/index.ts", import.meta.url)) },
  },
  test: {
    include: ["packages/*/test/**/*.test.{ts,tsx}", "tools/*/test/**/*.test.ts", "tools/test/**/*.test.ts", "apps/*/test/**/*.test.ts", "tests/**/*.test.ts", "evals/test/**/*.test.ts"],
    testTimeout: 120000,
  },
});
