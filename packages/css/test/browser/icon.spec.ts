import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

// A raw Tabler outline file (as shipped in @tabler/icons/icons/outline) says stroke-width="2"; with class at-icon it draws at 1.5.
const RAW_TABLER =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="at-icon icon icon-tabler icons-tabler-outline icon-tabler-key" id="raw"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0z" /></svg>';

test("a raw Tabler SVG with class at-icon draws at stroke 1.5", async ({ page }) => {
  await page.goto(harnessUrl("button", "basic.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await page.evaluate((html) => document.querySelector("main")!.insertAdjacentHTML("beforeend", html), RAW_TABLER);
  expect(await page.locator("#raw path").nth(1).evaluate((e) => getComputedStyle(e).strokeWidth)).toBe("1.5px");
});
