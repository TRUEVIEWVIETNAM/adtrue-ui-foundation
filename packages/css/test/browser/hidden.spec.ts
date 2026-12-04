import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: import("@playwright/test").Page, component: string, file: string) => {
  await page.goto(harnessUrl(component, file, { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("hidden hides every component, whatever its display", async ({ page }) => {
  await load(page, "alert", "basic.html");
  const shown = await page.evaluate(() => {
    const box = document.createElement("div");
    box.innerHTML =
      '<div class="at-alert" hidden></div><div class="at-progress" hidden></div><span class="at-badge" hidden></span>' +
      '<div class="at-card" hidden></div><button class="at-btn" hidden></button><div class="at-stack" hidden></div>';
    document.querySelector("main")!.append(box);
    return [...box.children].filter((el) => getComputedStyle(el).display !== "none").map((el) => el.className);
  });
  expect(shown).toEqual([]);
});

test("hidden table columns and bulk bar stay hidden", async ({ page }) => {
  await load(page, "table", "basic.html");
  const shown = await page.evaluate(() => {
    const th = document.querySelector(".at-table [data-col]")!;
    th.setAttribute("hidden", "");
    const bulk = document.createElement("div");
    bulk.className = "at-table__bulk";
    bulk.hidden = true;
    document.querySelector(".at-table-wrap")!.prepend(bulk);
    return [th, bulk].filter((el) => getComputedStyle(el).display !== "none").length;
  });
  expect(shown).toBe(0);
});
