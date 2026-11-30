import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));
const tokens = JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "..", "tokens", "dist", "tokens.json"), "utf8"));

for (const theme of ["light", "dark"] as const) {
  test(`series colors resolve to chart tokens (${theme})`, async ({ page }) => {
    await page.goto(harnessUrl("chart", "basic.html", { js: false, theme }));
    await page.waitForSelector("main[data-ready]", { state: "attached" });
    const colors = await page.evaluate(() =>
      [1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
        const el = document.createElement("span");
        el.className = `at-chart-series-${n}`;
        document.querySelector(".at-chart")!.append(el);
        return getComputedStyle(el).getPropertyValue("--series-color").trim();
      }),
    );
    expect(colors).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => tokens[`color-chart-${n}`][theme]));
  });
}
