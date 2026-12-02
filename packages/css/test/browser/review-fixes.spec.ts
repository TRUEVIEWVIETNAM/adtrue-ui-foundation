import { expect, test, type Page } from "@playwright/test";
import { harnessUrl, HARNESS_ORIGIN } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));
const load = async (page: Page, c: string, f = "basic.html", js = true, host?: "tabler") => {
  await page.goto(harnessUrl(c, f, { js, theme: "light", host }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("C1 harness is not shipped in dist and rejects foreign params", async ({ page, request }) => {
  expect((await request.get(`${HARNESS_ORIGIN}/adtrue-ui/examples/harness.html`)).status()).toBe(404);
  await page.goto(`${HARNESS_ORIGIN}/harness.html?c=https://evil.example/p&f=x&js=0&theme=light`);
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  expect(await page.locator("main").innerHTML()).toBe("");
});

test("C2 datepicker survives destroy + init and submits the new value", async ({ page }) => {
  await load(page, "date-picker");
  await page.evaluate(() => {
    const ui = (window as any).AdtrueUI;
    const main = document.querySelector("main")!;
    ui.destroy(main);
    ui.init(main);
  });
  const root = page.locator(".at-datepicker").first();
  await expect(root.locator(".at-datepicker__toggle")).toHaveCount(1);
  await expect(root.locator("input[type='hidden']")).toHaveCount(1);
  await root.locator(".at-datepicker__toggle").click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  const posted = await page.evaluate(() => {
    const f = document.createElement("form");
    const r = document.querySelector(".at-datepicker")!;
    r.parentElement!.insertBefore(f, r);
    f.append(r);
    return new FormData(f).getAll("start");
  });
  expect(posted).toEqual(["2026-12-01"]);
});

test("C2 daterange destroy restores native inputs", async ({ page }) => {
  await load(page, "date-range-picker");
  await page.evaluate(() => (window as any).AdtrueUI.destroy(document.querySelector("main")!));
  await expect(page.locator(".at-daterange__toggle")).toHaveCount(0);
  await expect(page.locator("input[type='date'][name='from']")).toHaveCount(1);
  await expect(page.locator("input[type='hidden']")).toHaveCount(0);
});

test("I3 calendar keeps keyboard focus after month nav and range picking", async ({ page }) => {
  await load(page, "date-picker");
  await page.locator(".at-datepicker__toggle").first().click();
  await page.locator(".at-calendar [data-nav='1']").first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".at-calendar [data-nav='1']").first()).toBeFocused();
  await load(page, "date-range-picker");
  await page.locator(".at-daterange__toggle").first().click();
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => document.activeElement?.classList.contains("at-calendar__day"))).toBe(true);
});

test("I4 tree ArrowRight on an open group moves to its first child", async ({ page }) => {
  await load(page, "tree");
  await page.locator(".at-tree__label").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".at-tree__leaf").first()).toBeFocused();
});

test("I5 toast close works in a toaster created by toast()", async ({ page }) => {
  await load(page, "button");
  await page.evaluate(() => (window as any).AdtrueUI.toast({ message: "Đã xoá", status: "info", duration: 0 }));
  await page.locator(".at-toast [data-at-toast-close]").click();
  await expect(page.locator(".at-toast")).toHaveCount(0);
});

test("I6 legacy Tabler classes keep AdTRUE states", async ({ page }) => {
  await load(page, "button", "basic.html", false, "tabler");
  const r = await page.evaluate(() => {
    const main = document.querySelector("main")!;
    main.insertAdjacentHTML("beforeend", '<button id="lb" class="btn btn-primary at-btn at-btn--filled" type="button">Lưu</button><button id="ld" class="btn btn-primary at-btn at-btn--filled" type="button" disabled>Khoá</button><input id="li" class="form-control at-input" aria-label="x">');
    const probe = document.createElement("span");
    probe.style.color = "var(--at-color-primary-filled-hover)";
    probe.style.backgroundColor = "var(--at-color-primary)";
    main.append(probe);
    return { activeWant: getComputedStyle(probe).color, primary: getComputedStyle(probe).backgroundColor, disabledOpacity: getComputedStyle(document.getElementById("ld")!).opacity };
  });
  expect(r.disabledOpacity).toBe("1");
  await page.locator("#lb").focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(300); // background-color transition: read the settled focus color, not a mid-transition one
  const focus = await page.locator("#lb").evaluate((b) => ({ bg: getComputedStyle(b).backgroundColor, ring: getComputedStyle(b).boxShadow + getComputedStyle(b).outlineStyle }));
  expect(focus.bg).toBe(r.primary);
  expect(focus.ring).not.toBe("nonenone");
  await page.locator("#lb").hover();
  await page.mouse.down();
  await page.waitForTimeout(300); // background-color transition
  expect(await page.locator("#lb").evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(r.activeWant);
  await page.mouse.up();
  await page.locator("#li").focus();
  await page.waitForTimeout(300); // border-color transition
  expect(await page.locator("#li").evaluate((i) => getComputedStyle(i).borderColor)).toBe(r.primary);
});

test("I8 upload keeps input.files in sync with the visible list", async ({ page }) => {
  await load(page, "file-upload");
  const input = page.locator(".at-upload__input").first();
  const count = () => input.evaluate((i: HTMLInputElement) => i.files?.length ?? 0);
  await input.setInputFiles({ name: "big.mp4", mimeType: "video/mp4", buffer: Buffer.alloc(6 * 1024 * 1024) });
  expect(await count()).toBe(0);
  await input.setInputFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.alloc(10) });
  expect(await count()).toBe(1);
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(["x"], "b.png", { type: "image/png" }));
    document.querySelector(".at-upload")!.dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
  });
  await expect(page.locator(".at-upload__file")).toHaveCount(2);
  expect(await count()).toBe(2);
  await page.locator(".at-upload__remove").first().click();
  expect(await count()).toBe(1);
});

test("I9 keyboard-opened menu stops repositioning after close", async ({ page }) => {
  await load(page, "dropdown-menu");
  await page.locator(".at-menu__trigger").first().focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 900, height: 700 });
  await page.waitForTimeout(100);
  // No inline positioning left (Chrome may keep an empty style="" attribute, which positions nothing).
  expect(await page.locator(".at-menu__content").first().evaluate((el) => (el as HTMLElement).style.cssText)).toBe("");
});

test("I10 command palette removed from the DOM ignores Ctrl+K", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await load(page, "command-palette");
  await page.evaluate(() => document.querySelector("dialog.at-command")!.remove());
  await page.keyboard.press("Control+k");
  await page.waitForTimeout(50);
  expect(errors).toEqual([]);
});

test("I12 active listbox option and focused menu item have a visible ring", async ({ page }) => {
  await load(page, "combobox");
  await page.locator(".at-combobox__input").first().fill("a");
  await page.keyboard.press("ArrowDown");
  expect(await page.locator(".at-combobox__option[data-active]").evaluate((o) => getComputedStyle(o).boxShadow)).not.toBe("none");
  await load(page, "dropdown-menu");
  await page.locator(".at-menu__trigger").first().focus();
  await page.keyboard.press("ArrowDown");
  expect(await page.locator(".at-menu__item:focus").evaluate((o) => getComputedStyle(o).boxShadow)).not.toBe("none");
});

test("I7 reduced motion also applies inside a data-theme subtree", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await load(page, "button");
  const v = await page.evaluate(() => {
    const d = document.createElement("div");
    d.setAttribute("data-theme", "light");
    document.querySelector("main")!.append(d);
    return getComputedStyle(d).getPropertyValue("--at-duration-normal").trim();
  });
  expect(v).toBe("0ms");
});
