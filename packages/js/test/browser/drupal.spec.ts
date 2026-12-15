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

test("recipe behaviors survive a Drupal AJAX insert (jQuery context)", async ({ page }, info) => {
  test.skip(info.project.name !== "light");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:4400/harness.html?c=divider&f=basic.html&js=1&theme=light");
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await page.evaluate(() => ((window as unknown as { Drupal: object }).Drupal = { behaviors: {}, t: (s: string, a: Record<string, string>) => s.replace("!name", a["!name"]) }));
  await page.addScriptTag({ path: "tools/ai-gen/templates/recipes/drupal7/adtrue_ui.js" });
  const handle = await page.evaluate(() => {
    type B = { attach: (c: unknown, s?: unknown) => void; detach?: (c: unknown, s: unknown, t: string) => void };
    const w = window as unknown as { Drupal: { behaviors: Record<string, B> } };
    const div = document.createElement("div");
    div.innerHTML = '<table><tbody><tr class="draggable"><td><a href="#" class="tabledrag-handle"><div class="handle">&nbsp;</div></a>Video 1</td></tr></tbody></table>';
    document.querySelector("main")!.append(div);
    const nodes = [div, document.createTextNode(" ")];
    const ctx = { jquery: "1.4.4", length: 2, 0: nodes[0], 1: nodes[1], toArray: () => nodes };
    const settings = { adtrueUi: { sprite: "/adtrue-ui/icons/sprite.svg" } };
    w.Drupal.behaviors.adtrueUi.detach!(ctx, settings, "unload");
    w.Drupal.behaviors.adtrueUi.attach(ctx, settings);
    w.Drupal.behaviors.adtrueTabledrag.attach(ctx, settings);
    const a = div.querySelector("a.tabledrag-handle")!;
    return { cls: a.className, label: a.getAttribute("aria-label") };
  });
  expect(errors).toEqual([]);
  expect(handle.cls).toContain("at-drag-handle");
  expect(handle.label).toContain("Video 1");
});
