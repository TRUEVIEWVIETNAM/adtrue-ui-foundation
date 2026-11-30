import { defineConfig } from "@playwright/test";

export default defineConfig({
  testMatch: ["packages/*/test/browser/**/*.spec.ts", "tests/**/*.spec.ts"],
  reporter: "line",
  snapshotPathTemplate: "{testDir}/tests/visual/__screenshots__/{arg}{ext}",
  use: { browserName: "chromium", baseURL: "http://localhost:4321" },
  projects: [
    { name: "light", use: { colorScheme: "light" } },
    { name: "dark", use: { colorScheme: "dark" } },
  ],
  webServer: [
    {
      command: "pnpm --filter docs preview --port 4321",
      url: "http://localhost:4321/",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "pnpm exec http-server packages/css/.serve -p 4400 -s -c-1",
      url: "http://localhost:4400/adtrue-ui/adtrue.css",
      reuseExistingServer: !process.env.CI,
    },
  ],
});
