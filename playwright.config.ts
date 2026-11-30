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
      command: "pnpm --filter docs preview --port 4321 --ignore-lock",
      url: "http://localhost:4321/",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "pnpm exec http-server packages/css/.serve -p 4400 -s -c-1",
      url: "http://localhost:4400/adtrue-ui/adtrue.css",
      reuseExistingServer: !process.env.CI,
    },
    // Next.js kitchen sink (built by `pnpm build`): without and with basePath /ui.
    {
      command: "pnpm --filter demo-next start",
      url: "http://localhost:4500/",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "pnpm --filter demo-next start:ui",
      url: "http://localhost:4501/ui",
      reuseExistingServer: !process.env.CI,
    },
  ],
});
