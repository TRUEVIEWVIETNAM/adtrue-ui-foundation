import { expect, test } from "@playwright/test";

test("Drupal.behaviors attaching twice binds once", async ({ page }, info) => {
  test.skip(info.project.name !== "light");
  await page.goto("http://localhost:4400/harness.html?c=divider&f=basic.html&js=1&theme=light");
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const clicks = await page.evaluate(() => {
    const w = window as unknown as {
      AdtrueUI: { define: (b: object) => void; init: (r: ParentNode) => void };
      Drupal: { behaviors: Record<string, { attach: (ctx: ParentNode) => void }> };
      __clicks: number;
    };
    w.__clicks = 0;
    w.AdtrueUI.define({
      name: "counter",
      selector: "[data-at-counter]",
      attach: (el: HTMLElement) => el.addEventListener("click", () => w.__clicks++),
    });
    w.Drupal = { behaviors: { adtrue: { attach: (ctx) => w.AdtrueUI.init(ctx) } } };
    const ctx = document.createElement("div");
    ctx.innerHTML = '<button data-at-counter type="button">+1</button>';
    document.querySelector("main")!.append(ctx);
    w.Drupal.behaviors.adtrue.attach(ctx);
    w.Drupal.behaviors.adtrue.attach(ctx);
    (ctx.querySelector("button") as HTMLButtonElement).click();
    return w.__clicks;
  });
  expect(clicks).toBe(1);
});
