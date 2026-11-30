import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "../../../css/test/browser/harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

/** Put the field in a narrow column away from the left edge, like a docs page or a form column. */
async function narrow(page: Page, component: string, root: string) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(harnessUrl(component, "basic.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await page.evaluate((sel) => {
    const el = document.querySelector<HTMLElement>(sel)!;
    el.style.marginLeft = "300px";
    el.style.width = "400px";
  }, root);
}

for (const [component, root, field, input] of [
  ["multi-select", ".at-multiselect", ".at-multiselect__control", ".at-multiselect__input"],
  ["combobox", ".at-combobox", ".at-combobox__input", ".at-combobox__input"],
  ["time-picker", ".at-timepicker", ".at-timepicker__input", ".at-timepicker__input"],
] as const) {
  test(`${component}: the listbox lines up with its field, not the viewport`, async ({ page }) => {
    await narrow(page, component, root);
    await page.locator(input).click();
    if (component === "combobox") await page.locator(input).fill("a");
    const list = page.locator(`${root} [role="listbox"]`);
    await expect(list).toBeVisible();
    // Floating UI positions asynchronously: poll until it settles.
    const offBy = async () => {
      const f = (await page.locator(field).boundingBox())!;
      const l = (await list.boundingBox())!;
      return Math.max(Math.abs(l.x - f.x), Math.abs(l.width - f.width));
    };
    await expect.poll(offBy).toBeLessThanOrEqual(1);
  });
}
