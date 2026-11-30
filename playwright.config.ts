import { defineConfig } from "@playwright/test";

export default defineConfig({
  testMatch: ["packages/*/test/browser/**/*.spec.ts", "tests/**/*.spec.ts"],
  reporter: "line",
  use: { browserName: "chromium", baseURL: "http://localhost:4321" },
  projects: [
    { name: "light", use: { colorScheme: "light" } },
    { name: "dark", use: { colorScheme: "dark" } },
  ],
  webServer: {
    command: "pnpm --filter docs preview --port 4321",
    url: "http://localhost:4321/",
    reuseExistingServer: !process.env.CI,
  },
});
