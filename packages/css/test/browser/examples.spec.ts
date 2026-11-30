import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { components } from "../../src/components";
import { harnessUrl, HARNESS_ORIGIN, LONG_TEXT } from "./harness";

test.describe.configure({ mode: "parallel" });

for (const c of components) {
  for (const ex of c.examples) {
    for (const js of [false, true]) {
      for (const theme of ["light", "dark"] as const) {
        test(`${c.name}/${ex.file} js=${js} ${theme}`, async ({ page }, info) => {
          test.skip(info.project.name !== "light", "harness sets its own theme");
          test.skip(js && !existsSync(join(import.meta.dirname, "..", "..", "dist", "adtrue.js")), "adtrue.js not built yet");
          const external: string[] = [];
          const errors: string[] = [];
          page.on("request", (r) => {
            if (!r.url().startsWith(HARNESS_ORIGIN) && !r.url().startsWith("data:")) external.push(r.url());
          });
          page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
          page.on("pageerror", (e) => errors.push(String(e)));

          await page.setViewportSize({ width: 360, height: 800 });
          await page.goto(harnessUrl(c.name, ex.file, { js, theme, longText: ex.longText }));
          await page.waitForSelector("main[data-ready]", { state: "attached" });

          // Let entry transitions (e.g. @starting-style on dialogs) finish before measuring contrast.
          await page.evaluate(() =>
            Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))),
          );
          const axe = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa"]).analyze();
          expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);

          if (ex.longText) {
            expect(await page.locator("[data-at-longtext]").first().textContent()).toBe(LONG_TEXT);
          }
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(overflow, "horizontal scroll at 360px").toBeLessThanOrEqual(0);

          if (!js) {
            const hidden = await page.evaluate(() =>
              [...document.querySelectorAll("main *")]
                .filter((el) =>
                  [...el.attributes].some((a) => a.name.startsWith("data-at-") && a.name !== "data-at-js-only" && a.name !== "data-at-longtext"),
                )
                .filter((el) => !el.hasAttribute("data-at-js-only"))
                .filter((el) => el.closest("[hidden], dialog:not([open])") === null)
                .filter((el) => getComputedStyle(el).display === "none")
                .map((el) => el.outerHTML.slice(0, 80)),
            );
            expect(hidden, "elements hidden without JS").toEqual([]);
          }

          expect(external, "external requests").toEqual([]);
          expect(errors, "console errors").toEqual([]);
        });
      }
    }
  }
}
