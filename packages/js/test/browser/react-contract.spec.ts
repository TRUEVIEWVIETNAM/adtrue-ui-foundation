import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "../../../css/test/browser/harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));
const load = async (page: Page, c: string, f = "basic.html") => {
  await page.goto(harnessUrl(c, f, { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
/** Turn the enhanced DOM into what a React render would produce (no generated markers, empty JS-filled containers), then re-init in adopt mode. */
const toAdopted = (page: Page) =>
  page.evaluate(() => {
    const ui = (window as any).AdtrueUI;
    const main = document.querySelector("main")!;
    const clone = main.cloneNode(true) as HTMLElement;
    clone.querySelectorAll("[data-at-generated]").forEach((n) => n.removeAttribute("data-at-generated"));
    clone.querySelectorAll(".at-datepicker__popover, .at-daterange__popover, [role='listbox']").forEach((n) => (n.innerHTML = ""));
    ui.destroy(main);
    main.replaceChildren(...clone.childNodes);
    ui.init(main);
  });

test("adopt: datepicker with existing toggle/popover/hidden input creates nothing new", async ({ page }) => {
  await load(page, "date-picker");
  await toAdopted(page);
  await expect(page.locator(".at-datepicker").first().locator(".at-datepicker__toggle")).toHaveCount(1);
  await expect(page.locator(".at-datepicker").first().locator("input[type='hidden']")).toHaveCount(1);
});

test("adopt: destroy leaves adopted nodes in place", async ({ page }) => {
  await load(page, "date-picker");
  await toAdopted(page);
  await page.evaluate(() => (window as any).AdtrueUI.destroy(document.querySelector("main")!));
  await expect(page.locator(".at-datepicker__toggle")).toHaveCount(1);
  await expect(page.locator(".at-datepicker input[type='hidden']")).toHaveCount(1);
});

test("adopt: init → destroy → init keeps one toggle and working selection", async ({ page }) => {
  await load(page, "date-picker");
  await toAdopted(page);
  await page.evaluate(() => {
    const ui = (window as any).AdtrueUI;
    const main = document.querySelector("main")!;
    ui.destroy(main);
    ui.init(main);
  });
  const root = page.locator(".at-datepicker").first();
  await expect(root.locator(".at-datepicker__toggle")).toHaveCount(1);
  await root.locator(".at-datepicker__toggle").click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(root.locator("input[type='hidden']")).toHaveValue("2026-12-01");
});

test("adopt: multiselect, combobox, daterange create nothing new", async ({ page }) => {
  for (const [c, sel] of [["multi-select", ".at-multiselect__control"], ["combobox", ".at-combobox__listbox"], ["date-range-picker", ".at-daterange__toggle"], ["time-picker", ".at-timepicker__listbox"]] as const) {
    await load(page, c);
    await toAdopted(page);
    await expect(page.locator(sel), c).toHaveCount(1);
  }
});

/**
 * Listens for the next `type` event on `sel` and resolves once the listener is in place; the returned function
 * waits for the event's detail. Awaiting the listener first means a fast click or key press is never missed.
 */
const nextEvent = async (page: Page, sel: string, type: string) => {
  await page.evaluate(
    ([s, t]) => {
      const w = window as unknown as { __atEvent?: { detail: unknown } };
      w.__atEvent = undefined;
      document.querySelector(s)!.addEventListener(t, (e) => (w.__atEvent = { detail: (e as CustomEvent).detail }), { once: true });
    },
    [sel, type] as const,
  );
  return async () => {
    const got = await page.waitForFunction(() => (window as unknown as { __atEvent?: { detail: unknown } }).__atEvent);
    return ((await got.jsonValue()) as { detail: unknown }).detail;
  };
};

test("events: menu, tabs, datepicker, multiselect, dialog", async ({ page }) => {
  await load(page, "dropdown-menu");
  let ev = await nextEvent(page, ".at-menu", "at:openchange");
  await page.locator(".at-menu__trigger").first().click();
  expect(await ev()).toEqual({ open: true });

  await load(page, "tabs");
  ev = await nextEvent(page, ".at-tabs", "at:change");
  await page.locator(".at-tabs__tab").nth(1).click();
  expect(await ev()).toEqual({ value: "tb1-1" });

  await load(page, "date-picker");
  ev = await nextEvent(page, ".at-datepicker", "at:change");
  await page.locator(".at-datepicker__toggle").first().click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  expect(await ev()).toEqual({ value: "2026-12-01" });

  await load(page, "multi-select");
  await page.locator(".at-multiselect__input").first().click();
  await page.locator(".at-multiselect__option", { hasText: "Hà Nội" }).click();
  ev = await nextEvent(page, ".at-multiselect", "at:change");
  await page.locator(".at-multiselect__option", { hasText: "TP.HCM" }).click();
  expect(await ev()).toEqual({ value: ["Hà Nội", "TP.HCM"] });

  await load(page, "dialog");
  await page.locator("[data-at-dialog-open]").first().click();
  ev = await nextEvent(page, "dialog.at-dialog", "at:openchange");
  await page.keyboard.press("Escape");
  expect(await ev()).toEqual({ open: false });
});
