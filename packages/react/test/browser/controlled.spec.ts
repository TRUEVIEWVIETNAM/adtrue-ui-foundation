import { expect, test } from "@playwright/test";
import { HARNESS_ORIGIN, reactHarnessUrl } from "../../../css/test/browser/harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));
const fixture = (name: string) => `${HARNESS_ORIGIN}/react.html?c=fixture&f=${name}&theme=light`;
const ready = (page: import("@playwright/test").Page) => page.waitForSelector("main[data-ready]", { state: "attached" });

test("Dialog controlled: Esc calls onOpenChange(false) and stays open when parent keeps open", async ({ page }) => {
  await page.goto(fixture("controlled-dialog"));
  await ready(page);
  const dialog = page.locator("dialog#ctl");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => window.__calls)).toEqual([false]);
  await expect(dialog).toBeVisible();
  // The parent re-opens it in an effect after the close event: wait for it to be modal again.
  await expect.poll(() => dialog.evaluate((d: HTMLDialogElement) => d.matches(":modal"))).toBe(true);
});

test("DropdownMenu onSelect fires and closes", async ({ page }) => {
  await page.goto(fixture("menu-select"));
  await ready(page);
  await page.locator(".at-menu__trigger").click();
  await page.locator(".at-menu__item").click();
  expect(await page.evaluate(() => window.__selected)).toEqual(["edit"]);
  await expect(page.locator(".at-menu")).not.toHaveAttribute("open", "");
});

test("Confirm focuses cancel", async ({ page }) => {
  await page.goto(reactHarnessUrl("confirm", "basic.html", { theme: "light" }));
  await ready(page);
  await page.locator("[data-at-dialog-open]").click();
  await expect(page.locator(".at-confirm [data-at-dialog-close]")).toBeFocused();
});

test("Tabs controlled value: parent can reject a tab and drive selection", async ({ page }) => {
  await page.goto(fixture("controlled-tabs"));
  await ready(page);
  const tab = (i: number) => page.locator(".at-tabs__tab").nth(i);
  await tab(1).click();
  await expect.poll(() => page.evaluate(() => window.__tabs)).toEqual(["t-1"]);
  await expect(tab(0)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#t-0")).toBeVisible();
  await tab(2).click();
  await expect(tab(2)).toHaveAttribute("aria-selected", "true");
  await page.evaluate(() => window.__setTab("t-0"));
  await expect(tab(0)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#t-2")).toBeHidden();
});

test("DatePicker controlled: picking a date calls onValueChange and reverts when parent ignores it", async ({ page }) => {
  await page.goto(fixture("controlled-date"));
  await ready(page);
  await page.locator(".at-datepicker__toggle").click();
  await page.locator('.at-datepicker__popover [data-date="2026-11-12"]').click();
  await expect.poll(() => page.evaluate(() => window.__dates)).toEqual(["2026-11-12"]);
  await expect(page.locator("#d")).toHaveValue("30/11/2026");
  await expect(page.locator('input[data-at-iso="d"]')).toHaveValue("2026-11-30");
});

test("MultiSelect value array round-trip", async ({ page }) => {
  await page.goto(fixture("multi-select-values"));
  await ready(page);
  const tags = page.locator(".at-multiselect__control .at-tag");
  await expect(tags).toHaveCount(1);
  await page.locator(".at-multiselect__input").click();
  await page.locator('.at-multiselect__listbox [role="option"]', { hasText: "Đà Nẵng" }).click();
  await expect.poll(() => page.evaluate(() => window.__ms)).toEqual([["hn", "dn"]]);
  await expect(tags).toHaveCount(2);
  await page.evaluate(() => window.__setMs(["hcm"]));
  await expect(tags).toHaveCount(1);
  await expect(tags).toContainText("TP.HCM");
  expect(await page.locator("#ms").evaluate((s: HTMLSelectElement) => [...s.selectedOptions].map((o) => o.value))).toEqual(["hcm"]);
});

test("FileUpload onFilesChange gets only accepted files", async ({ page }) => {
  await page.goto(fixture("upload-files"));
  await ready(page);
  await page.locator("#up").setInputFiles([
    { name: "a.png", mimeType: "image/png", buffer: Buffer.alloc(10) },
    { name: "b.mp4", mimeType: "video/mp4", buffer: Buffer.alloc(10) },
    { name: "c.png", mimeType: "image/png", buffer: Buffer.alloc(5000) },
  ]);
  await expect.poll(() => page.evaluate(() => window.__files)).toEqual([["a.png"]]);
  await expect(page.locator(".at-upload__error")).toBeVisible();
});

test("nested events do not reach outer component handlers", async ({ page }) => {
  await page.goto(fixture("nested-events"));
  await ready(page);
  const trigger = page.locator("#nd .at-menu__trigger");
  await trigger.click();
  await trigger.click();
  await page.locator("#nc").fill("Al");
  await page.locator(".at-combobox__option").first().click();
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => window.__dlg)).toEqual([]);
  expect(await page.evaluate(() => window.__tabsNested)).toEqual([]);
  await expect(page.locator("dialog#nd")).toBeVisible();
});

test("MultiSelect under StrictMode: one Backspace removes one tag", async ({ page }) => {
  await page.goto(fixture("multi-select-values"));
  await ready(page);
  await page.locator(".at-multiselect__input").click();
  await page.locator('.at-multiselect__listbox [role="option"]', { hasText: "Đà Nẵng" }).click();
  await expect(page.locator(".at-multiselect__control .at-tag")).toHaveCount(2);
  await page.locator(".at-multiselect__input").press("Backspace");
  await expect(page.locator(".at-multiselect__control .at-tag")).toHaveCount(1);
  expect(await page.evaluate(() => window.__ms)).toEqual([["hn", "dn"], ["hn"]]);
});

test("React Toast: closing then unmounting does not crash", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(fixture("toast-react"));
  await ready(page);
  await page.locator(".at-toast [data-at-toast-close]").click();
  await expect(page.locator(".at-toast")).toBeHidden();
  await page.evaluate(() => window.__hideFlash());
  await expect(page.locator("#alive")).toHaveText("no flash");
  expect(errors).toEqual([]);
});

test("Tabs defaultValue survives StrictMode re-attach", async ({ page }) => {
  await page.goto(fixture("tabs-default"));
  await ready(page);
  await expect(page.locator(".at-tabs__tab").nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#d-1")).toBeVisible();
});

test("DatePicker lang prop drives the behavior format", async ({ page }) => {
  await page.goto(fixture("date-lang"));
  await ready(page);
  await expect(page.locator("#de")).toHaveValue("2026-11-30");
  await page.locator(".at-datepicker__toggle").click();
  await page.locator('[data-date="2026-11-12"]').click();
  await expect(page.locator("#de")).toHaveValue("2026-11-12");
  await expect(page.locator("#de")).not.toHaveAttribute("aria-invalid", "true");
});

test("Combobox: new options show up and typed text is reported", async ({ page }) => {
  await page.goto(fixture("combobox-dynamic"));
  await ready(page);
  await page.evaluate(() => window.__setOpts(["Zeta", "Omega"]));
  await page.locator("#cd").fill("Ze");
  await expect(page.locator(".at-combobox__option", { hasText: "Zeta" })).toBeVisible();
  await page.locator("#cd").fill("Tự do");
  await page.locator("#other").click();
  await expect.poll(() => page.evaluate(() => window.__cbv)).toEqual(["Tự do"]);
  await expect(page.locator("#cd")).toHaveValue("Tự do");
});

test("Search clear updates React state", async ({ page }) => {
  await page.goto(fixture("search-controlled"));
  await ready(page);
  await page.locator(".at-search__input").fill("abc");
  await expect.poll(() => page.evaluate(() => window.__q)).toBe("abc");
  await page.locator(".at-search__clear").click();
  await expect.poll(() => page.evaluate(() => window.__q)).toBe("");
});

test("Confirm closes after onConfirm", async ({ page }) => {
  await page.goto(fixture("confirm-close"));
  await ready(page);
  await page.locator("[data-at-dialog-open]").click();
  await page.locator("#cc .at-btn--danger").click();
  await expect(page.locator("dialog#cc")).toBeHidden();
  expect(await page.evaluate(() => window.__confirmed)).toBe(1);
});

test("DataTable onSortChange: the parent orders rows, the DOM is not reordered behind React", async ({ page }) => {
  await page.goto(fixture("table-sort-external"));
  await ready(page);
  await page.locator(".at-table__sort").click();
  await expect.poll(() => page.evaluate(() => window.__sorts)).toEqual([{ column: "name", direction: "ascending" }]);
  await expect(page.locator("tbody tr")).toHaveText(["Alpha", "Bravo", "Charlie"].map((n) => new RegExp(n)));
  await page.locator(".at-table__sort").click();
  await expect(page.locator("tbody tr")).toHaveText(["Charlie", "Bravo", "Alpha"].map((n) => new RegExp(n)));
});

test("DatePicker uncontrolled: the hidden ISO input keeps the picked date after re-render", async ({ page }) => {
  await page.goto(reactHarnessUrl("date-picker", "basic.html", { theme: "light" }));
  await ready(page);
  await page.locator(".at-datepicker__toggle").click();
  await page.locator('[data-date="2026-11-12"]').click();
  await expect(page.locator("#dp-1")).toHaveValue("12/11/2026");
  await page.waitForTimeout(100);
  await expect(page.locator('input[data-at-iso="dp-1"]')).toHaveValue("2026-11-12");
});

test("DateRangePicker uncontrolled: hidden inputs keep the picked range", async ({ page }) => {
  // No default value: the calendar opens on today's month, so pin "today" to the month the test picks from.
  await page.clock.setFixedTime(new Date("2026-11-30T10:00:00"));
  await page.goto(reactHarnessUrl("date-range-picker", "basic.html", { theme: "light" }));
  await ready(page);
  await page.locator(".at-daterange__toggle").click();
  await page.locator('.at-daterange__popover [data-date="2026-11-10"]').first().click();
  await page.locator('.at-daterange__popover [data-date="2026-11-12"]').first().click();
  await page.waitForTimeout(100);
  await expect(page.locator('input[data-at-iso="dr-1-from"]')).toHaveValue("2026-11-10");
  await expect(page.locator('input[data-at-iso="dr-1-to"]')).toHaveValue("2026-11-12");
});

test("Composer onSubmit gets the text; running shows Stop and onStop fires", async ({ page }) => {
  await page.goto(fixture("composer-submit"));
  await ready(page);
  const box = page.locator(".at-composer__input");
  await box.fill("Màn hình nào offline?");
  await box.press("Enter");
  await expect.poll(() => page.evaluate(() => window.__sent)).toEqual(["Màn hình nào offline?"]);
  await expect(page.locator(".at-composer__stop")).toBeVisible();
  await page.locator(".at-composer__stop").click();
  await expect.poll(() => page.evaluate(() => window.__stops)).toBe(1);
  await expect(page.locator(".at-composer__send")).toBeVisible();
});

test("Composer without onSubmit lets the form post natively and keeps the text", async ({ page }) => {
  await page.goto(fixture("composer-native"));
  await ready(page);
  const box = page.locator(".at-composer__input");
  await box.fill("Gửi bằng POST thường");
  await box.press("Enter");
  await expect.poll(() => page.evaluate(() => window.__submits)).toEqual([false]);
  await expect(box).toHaveValue("Gửi bằng POST thường");
});

test("Composer with onSubmit cancels the native post and clears the box", async ({ page }) => {
  await page.goto(fixture("composer-submit"));
  await ready(page);
  await page.evaluate(() => {
    (window as unknown as { __posted: boolean[] }).__posted = [];
    document.addEventListener("submit", (e) => {
      (window as unknown as { __posted: boolean[] }).__posted.push(e.defaultPrevented);
      e.preventDefault();
    });
  });
  const box = page.locator(".at-composer__input");
  await box.fill("hỏi");
  await page.locator(".at-composer__send").click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __posted: boolean[] }).__posted)).toEqual([true]);
  await expect(box).toHaveValue("");
});

test("Feedback controlled: parent can reject a vote", async ({ page }) => {
  await page.goto(fixture("feedback-controlled"));
  await ready(page);
  await page.locator(".at-feedback__up").click();
  await expect(page.locator(".at-feedback__up")).toHaveAttribute("aria-pressed", "true");
  await page.locator(".at-feedback__down").click();
  await expect.poll(() => page.evaluate(() => window.__votes)).toEqual(["up", "down"]);
  await expect(page.locator(".at-feedback__up")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".at-feedback__down")).toHaveAttribute("aria-pressed", "false");
});

test("Chat keeps the reader's position while React appends streamed text", async ({ page }) => {
  await page.goto(fixture("chat-stream"));
  await ready(page);
  const log = page.locator(".at-chat__log");
  await log.evaluate((el) => (el.scrollTop = 100));
  await log.dispatchEvent("scroll");
  await page.evaluate(() => window.__startStream());
  await page.waitForTimeout(500);
  expect(await log.evaluate((el) => el.scrollTop)).toBe(100);
  await expect(page.locator(".at-chat__jump")).toBeVisible();
});

test("Combobox with value options: a pick sets the select's value and reports it (C3)", async ({ page }) => {
  await page.goto(reactHarnessUrl("combobox", "select.html", { theme: "light" }));
  await ready(page);
  const input = page.locator(".at-combobox__input");
  await expect(page.locator("select[name=location]")).toBeHidden();
  await expect(input).toHaveAccessibleName("Vị trí phát");
  await input.click();
  await input.fill("da nang");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Big C Đà Nẵng · LCD 12");
  expect(await page.locator("select[name=location]").inputValue()).toBe("dn-1");
  await expect(page.locator(".at-combobox__listbox")).toBeHidden();
});

test("Preset fills a controlled input through React state and reports onApply", async ({ page }) => {
  await page.goto(fixture("preset-controlled"));
  await ready(page);
  await page.locator(".at-preset__item").click();
  await expect(page.locator("#pc-state")).toHaveText("5000000");
  await expect(page.locator("#pc-budget")).toHaveValue("5000000");
  await expect(page.locator(".at-preset__item")).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => window.__applied)).toEqual([{ budget: "5000000" }]);
});

test("Popconfirm: onConfirm promise keeps the confirm button busy, then closes", async ({ page }) => {
  await page.goto(fixture("popconfirm-async"));
  await ready(page);
  await page.locator(".at-popconfirm__trigger").click();
  await expect(page.locator(".at-popconfirm [data-at-close]")).toBeFocused();
  const confirm = page.locator('.at-popconfirm button[type="submit"]');
  await confirm.click();
  await expect(confirm).toHaveAttribute("aria-busy", "true");
  await expect(page.locator(".at-popconfirm")).toHaveAttribute("open", "");
  await page.evaluate(() => window.__resolve?.());
  await expect(page.locator(".at-popconfirm")).not.toHaveAttribute("open", "");
  expect(await page.evaluate(() => window.__confirmed)).toBe(1);
});

test("Popconfirm: a rejected onConfirm keeps it open and announces the error (review 2026-12-18)", async ({ page }) => {
  await page.goto(fixture("popconfirm-reject"));
  await ready(page);
  await page.locator(".at-popconfirm__trigger").click();
  const confirm = page.locator('.at-popconfirm button[type="submit"]');
  await confirm.click();
  await expect(page.locator(".at-popconfirm__error")).toHaveText("Mất kết nối, thử lại");
  await expect(page.locator(".at-popconfirm__error")).toHaveAttribute("role", "alert");
  await expect(page.locator(".at-popconfirm")).toHaveAttribute("open", "");
  await expect(confirm).not.toHaveAttribute("aria-busy", "true");
});

test("Popconfirm controlled: closing after confirm calls onOpenChange(false) (review 2026-12-18)", async ({ page }) => {
  await page.goto(fixture("popconfirm-controlled"));
  await ready(page);
  await page.locator(".at-popconfirm__trigger").click();
  await expect(page.locator("#state")).toHaveText("true");
  await page.locator('.at-popconfirm button[type="submit"]').click();
  await expect(page.locator(".at-popconfirm")).not.toHaveAttribute("open", "");
  await expect(page.locator("#state")).toHaveText("false");
  expect(await page.evaluate(() => window.__popCalls)).toEqual([true, false]);
});

test("Popconfirm: pressing Enter again while busy does not confirm twice", async ({ page }) => {
  await page.goto(fixture("popconfirm-async"));
  await ready(page);
  await page.locator(".at-popconfirm__trigger").click();
  const confirm = page.locator('.at-popconfirm button[type="submit"]');
  await confirm.focus();
  await page.keyboard.press("Enter");
  await expect(confirm).toHaveAttribute("aria-busy", "true");
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => window.__calls)).toBe(1);
});

test("InlineEdit: onSave rejects → the input is invalid, the form stays open, Save is not busy", async ({ page }) => {
  await page.goto(fixture("inline-edit-save"));
  await ready(page);
  await page.locator(".at-inline-edit__edit").click();
  await page.locator(".at-inline-edit__form input").fill("Khuyến mãi hè");
  await page.keyboard.press("Enter");
  const input = page.locator(".at-inline-edit__form input");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator(".at-inline-edit__form")).toBeVisible();
  await expect(page.locator('.at-inline-edit__form button[type="submit"]')).not.toHaveAttribute("aria-busy", "true");
  await expect(page.locator(".at-inline-edit__error")).toHaveText("Tên đã tồn tại");
  // Announced when it appears (review 2026-12-21): focus stays in the input, which only describes it.
  await expect(page.locator(".at-inline-edit__error")).toHaveAttribute("role", "alert");
});

test("Transfer controlled: a move is reported and reverts when the parent keeps value", async ({ page }) => {
  await page.goto(fixture("transfer-controlled"));
  await ready(page);
  await page.locator('.at-transfer__pane[data-pane="source"] .at-transfer__list .at-checkbox__input').first().check({ force: true });
  await page.locator('[data-move="add"]').click();
  await expect.poll(() => page.evaluate(() => window.__values.at(-1)?.length)).toBe(2);
  await expect(page.locator('.at-transfer__pane[data-pane="target"] .at-transfer__item')).toHaveCount(1);
});

test("TreeSelect controlled: a tick is reported and reverts when the parent keeps value", async ({ page }) => {
  await page.goto(fixture("tree-select-controlled"));
  await ready(page);
  await page.locator(".at-tree-select__trigger").click();
  await page.locator(".at-tree-select .at-tree__item:has(> .at-tree__group) > .at-tree__check").nth(1).check({ force: true });
  await expect.poll(() => page.evaluate(() => window.__values.at(-1))).toEqual(["royal", "landmark"]);
  await expect(page.locator(".at-tree-select .at-tag")).toHaveCount(1);
  await expect(page.locator(".at-tree-select .at-tag")).toContainText("Royal City · LCD 04");
});

test("TreeSelect single: the parent's value drives the trigger, a pick is reported as a string (95)", async ({ page }) => {
  await page.goto(fixture("tree-select-single"));
  await ready(page);
  const shown = page.locator(".at-tree-select__value");
  await expect(shown).toHaveText("Media › 2026");
  await page.locator("#outside").click();
  await expect(shown).toHaveText("Media › 2026 › Tết");
  await page.locator(".at-tree-select__trigger").click();
  await page.locator('.at-tree__check[value="media"]').click();
  await expect(shown).toHaveText("Media");
});

test("Splitter controlled: a key press is reported and the size goes back when the parent keeps size", async ({ page }) => {
  await page.goto(fixture("splitter-controlled"));
  await ready(page);
  const h = page.locator(".at-splitter__handle");
  await h.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => page.evaluate(() => window.__values.at(-1))).toBe(45);
  await expect(h).toHaveAttribute("aria-valuenow", "40");
});

test("AppShellPanel controlled: the toggle reports open and the panel stays closed while the parent keeps open={false}", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(fixture("shell-panel-controlled"));
  await ready(page);
  await page.locator("[data-at-panel-toggle]").click();
  await expect.poll(() => page.evaluate(() => window.__open.at(-1))).toBe(true);
  await expect(page.locator(".at-shell__panel")).toBeHidden();
});

test("ImagePreview controlled: → is reported and the counter stays 1 / 3 while the parent keeps index={0}", async ({ page }) => {
  await page.goto(fixture("image-preview-controlled"));
  await ready(page);
  const count = page.locator("dialog.at-image-preview .at-image-preview__count");
  await expect(count).toHaveText("1 / 3");
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => page.evaluate(() => window.__index.at(-1))).toBe(1);
  await expect(count).toHaveText("1 / 3");
});

test("ColorPicker controlled: a typed code is reported and the colour goes back when the parent keeps value", async ({ page }) => {
  await page.goto(fixture("color-picker-controlled"));
  await ready(page);
  await page.locator(".at-color-picker__input").fill("#0e7490");
  await expect.poll(() => page.evaluate(() => window.__values.at(-1))).toBe("#0e7490");
  await expect(page.locator(".at-color-picker__native")).toHaveValue("#5b3cc4");
});

test("Mentions controlled: a pick reports the id; a new value from the parent drops it (review focus 4)", async ({ page }) => {
  await page.goto(fixture("mentions-controlled"));
  await ready(page);
  await page.locator(".at-mentions__input").pressSequentially("@ng");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => window.__values.at(-1))).toEqual(["u-12"]);
  await expect(page.locator('.at-mentions input[type="hidden"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Đặt lại" }).click();
  await expect(page.locator(".at-mentions__input")).toHaveValue("Không nhắc ai");
  await expect(page.locator('.at-mentions input[type="hidden"]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__values.at(-1))).toEqual([]);
});
