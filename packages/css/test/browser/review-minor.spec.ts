import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

const open = async (page: Page, component: string, file: string) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(harnessUrl(component, file, { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const mount = (page: Page, html: string, root: string) =>
  page.evaluate(
    ([h, r]) => {
      document.querySelector("main")!.insertAdjacentHTML("beforeend", h);
      (window as any).AdtrueUI.init(document.querySelector(r));
    },
    [html, root],
  );

test.describe("multiselect from a required select (review)", () => {
  const HTML =
    '<form id="m"><label for="ms">Thẻ</label><div class="at-multiselect" data-at-multiselect><select class="at-multiselect__native" id="ms" name="tags" multiple required aria-describedby="ms-e"><option value="a">LED</option><option value="b">LCD</option></select></div><p id="ms-e">Chọn ít nhất một.</p></form>';

  test("the visible input reports the missing choice; a choice clears it; destroy restores the select", async ({ page }) => {
    await open(page, "multiselect", "basic.html");
    await mount(page, HTML, "#m");
    const input = page.locator("#m .at-multiselect__input");
    expect(await page.locator("#m select").evaluate((s) => (s as HTMLSelectElement).required)).toBe(false);
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(input).toHaveAttribute("aria-describedby", "ms-e");
    expect(await input.evaluate((i) => (i as HTMLInputElement).validity.customError)).toBe(true);
    expect(await page.evaluate(() => (document.querySelector("#m") as HTMLFormElement).checkValidity())).toBe(false);
    await page.evaluate(() => (window as any).AdtrueUI.setValue(document.querySelector("#m .at-multiselect"), ["a"]));
    expect(await input.evaluate((i) => (i as HTMLInputElement).validity.valid)).toBe(true);
    await page.evaluate(() => (window as any).AdtrueUI.destroy(document.querySelector("#m")));
    expect(await page.locator("#m select").evaluate((s) => (s as HTMLSelectElement).required)).toBe(true);
  });
});

test.describe("tree check mode (review)", () => {
  const HTML =
    '<form id="t"><ul class="at-tree" aria-label="Màn hình" data-at-tree data-at-tree-check><li class="at-tree__item"><input class="at-tree__check" type="checkbox" aria-label="Hà Nội"><details class="at-tree__group" open><summary class="at-tree__label">Hà Nội</summary><ul class="at-tree__children"><li class="at-tree__item"><label class="at-tree__leaf"><input class="at-tree__check" type="checkbox" name="s[]" value="a">A</label></li><li class="at-tree__item"><label class="at-tree__leaf"><input class="at-tree__check" type="checkbox" name="s[]" value="b" disabled>B (ngưng)</label></li><li class="at-tree__item"><label class="at-tree__leaf"><input class="at-tree__check" type="checkbox" name="s[]" value="c" checked>C</label></li></ul></details></li></ul><button type="reset">Đặt lại</button></form>';
  const values = (page: Page) => page.evaluate(() => new FormData(document.querySelector("#t") as HTMLFormElement).getAll("s[]"));
  const group = (page: Page) => page.locator("#t .at-tree__group > .at-tree__label");

  test("ticking a group skips disabled boxes, and the group counts as all ticked when every enabled box is", async ({ page }) => {
    await open(page, "tree", "check.html");
    await mount(page, HTML, "#t");
    await expect(group(page)).toHaveAttribute("aria-checked", "mixed");
    await page.locator("#t > ul > li > .at-tree__check").click();
    expect(await values(page)).toEqual(["a", "c"]);
    await expect(group(page)).toHaveAttribute("aria-checked", "true");
    await expect(page.locator('#t input[value="b"]')).not.toBeChecked();
    await page.locator("#t > ul > li > .at-tree__check").click();
    expect(await values(page)).toEqual([]);
    await expect(group(page)).toHaveAttribute("aria-checked", "false");
  });

  test("a form reset rolls the groups up again", async ({ page }) => {
    await open(page, "tree", "check.html");
    await mount(page, HTML, "#t");
    await page.locator("#t > ul > li > .at-tree__check").click();
    await expect(group(page)).toHaveAttribute("aria-checked", "true");
    await page.locator("#t button[type=reset]").click();
    expect(await values(page)).toEqual(["c"]);
    await expect(group(page)).toHaveAttribute("aria-checked", "mixed");
  });

  test("destroy takes back roles, aria and tab stops", async ({ page }) => {
    await open(page, "tree", "check.html");
    await mount(page, HTML, "#t");
    await page.evaluate(() => (window as any).AdtrueUI.destroy(document.querySelector("#t")));
    const left = await page.locator("#t").evaluate((f) =>
      [...f.querySelectorAll("[role], [aria-checked], [aria-level], [aria-expanded], [aria-hidden], [tabindex]")].map((e) => e.outerHTML.slice(0, 60)),
    );
    expect(left).toEqual([]);
  });
});

test("combobox options of an optgroup carry the group name as their description (review)", async ({ page }) => {
  await open(page, "combobox", "basic.html");
  await mount(
    page,
    '<form id="g"><label for="gl">Vị trí</label><div class="at-combobox" data-at-combobox><select class="at-input at-combobox__native" id="gl" name="loc"><option value="">Chọn</option><optgroup label="Hà Nội"><option value="a">Vincom</option></optgroup><optgroup label="Đà Nẵng"><option value="b">Big C</option></optgroup></select></div></form>',
    "#g",
  );
  await page.locator("#g .at-combobox__input").click();
  await expect(page.locator("#g .at-combobox__option").first()).toHaveAccessibleDescription("Hà Nội");
  await expect(page.locator("#g .at-combobox__option").last()).toHaveAccessibleDescription("Đà Nẵng");
});

test("combobox from a select: typing an option's name (any case, no diacritics) and leaving picks it; other text reverts (review)", async ({ page }) => {
  await open(page, "combobox", "basic.html");
  await mount(
    page,
    '<form id="b"><label for="bl">Vị trí</label><div class="at-combobox" data-at-combobox><select class="at-input at-combobox__native" id="bl" name="loc"><option value="">Chọn</option><option value="a">Vincom Bà Triệu</option><option value="b">Big C</option></select></div><button type="button">x</button></form>',
    "#b",
  );
  const input = page.locator("#b .at-combobox__input");
  const value = () => page.evaluate(() => new FormData(document.querySelector("#b") as HTMLFormElement).get("loc"));
  await input.fill("vincom ba trieu");
  await page.locator("#b button").focus();
  expect(await value()).toBe("a");
  await expect(input).toHaveValue("Vincom Bà Triệu");
  await input.fill("vincom");
  await page.locator("#b button").focus();
  expect(await value()).toBe("a");
  await expect(input).toHaveValue("Vincom Bà Triệu");
});
