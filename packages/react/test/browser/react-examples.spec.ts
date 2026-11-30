import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { components } from "../../../css/src/components";
import { HARNESS_ORIGIN, LONG_TEXT, reactHarnessUrl } from "../../../css/test/browser/harness";

test.describe.configure({ mode: "parallel" });
const examplesDir = join(import.meta.dirname, "..", "..", "examples");
const withReact = components.filter((c) => existsSync(join(examplesDir, c.name)));

const ready = (page: Page) => page.waitForSelector("main[data-ready]", { state: "attached" });

for (const c of withReact) {
  for (const ex of c.examples) {
    for (const theme of ["light", "dark"] as const) {
      test(`react ${c.name}/${ex.file} ${theme}`, async ({ page }, info) => {
        test.skip(info.project.name !== "light");
        const external: string[] = [];
        const errors: string[] = [];
        page.on("request", (r) => !r.url().startsWith(HARNESS_ORIGIN) && !r.url().startsWith("data:") && external.push(r.url()));
        page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
        page.on("pageerror", (e) => errors.push(String(e)));
        await page.setViewportSize({ width: 360, height: 800 });
        await page.goto(reactHarnessUrl(c.name, ex.file, { theme, longText: ex.longText }));
        await ready(page);
        expect(await page.locator("main *").count(), "rendered").toBeGreaterThan(0);
        await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))));
        const axe = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa"]).analyze();
        expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
        if (ex.longText) expect(await page.locator("[data-at-longtext]").first().textContent()).toBe(LONG_TEXT);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), "horizontal scroll").toBeLessThanOrEqual(0);
        // Re-render (same props) must not duplicate nodes or drop behavior-created state.
        const count = () => page.evaluate(() => document.querySelectorAll("main [class*='at-']").length);
        const before = await count();
        await page.evaluate(() => (window as unknown as { __rerender: () => void }).__rerender());
        await page.evaluate(() => (window as unknown as { __rerender: () => void }).__rerender());
        await page.waitForTimeout(30);
        expect(await count(), "nodes after re-render").toBe(before);
        expect(external, "external requests").toEqual([]);
        expect(errors, "console errors").toEqual([]);
      });
    }
  }
}
