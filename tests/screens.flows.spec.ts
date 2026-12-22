import { expect, test } from "@playwright/test";
import { openScreen } from "./screens-helpers";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

test("list: filters, search, sortable table, bulk bar, pagination are present and bulk bar appears after selecting a row", async ({ page }) => {
  await openScreen(page, "list.html");
  await expect(page.locator(".at-search")).toHaveCount(1);
  await expect(page.locator(".at-select")).toHaveCount(1);
  await expect(page.locator(".at-multiselect")).toHaveCount(1);
  await expect(page.locator(".at-table__sort").first()).toBeVisible();
  await expect(page.locator(".at-pagination")).toBeVisible();
  const bulk = page.locator(".at-table__bulk");
  await expect(bulk).toBeHidden();
  await page.locator("[data-at-select-row]").first().check({ force: true });
  await expect(bulk).toBeVisible();
  await expect(page.locator(".at-table__bulk-count")).toHaveText("1");
});

test("list: table stacks into labelled cards at 360", async ({ page }) => {
  await openScreen(page, "list.html", 360);
  const cells = await page.locator(".at-table tbody td").evaluateAll((tds) => tds.map((td) => td.getAttribute("data-label")));
  expect(cells.length).toBeGreaterThan(0);
  expect(cells.every((l) => l && l.length > 0)).toBe(true);
  const display = await page.locator(".at-table tbody tr").first().evaluate((el) => getComputedStyle(el).display);
  expect(display).not.toBe("table-row");
});

test("detail: tabs switch panels; timeline and description list render", async ({ page }) => {
  await openScreen(page, "detail.html");
  const tabs = page.locator(".at-tabs__tab");
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  await tabs.nth(2).click();
  await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".at-timeline")).toBeVisible();
  await tabs.nth(0).click();
  await expect(page.locator(".at-dl").first()).toBeVisible();
});

test("form: fields with errors are invalid and point at their error text", async ({ page }) => {
  await openScreen(page, "form.html");
  const invalid = page.locator('[aria-invalid="true"]');
  expect(await invalid.count()).toBeGreaterThan(0);
  for (const field of await invalid.all()) {
    const ids = ((await field.getAttribute("aria-describedby")) ?? "").split(/\s+/);
    const errors = await Promise.all(ids.map((id) => page.locator(`[id="${id}"].at-field__error`).count()));
    expect(errors.some((n) => n === 1)).toBe(true);
  }
});

test("form: upload zone accepts a png and rejects an mp3", async ({ page }) => {
  await openScreen(page, "form.html");
  await page.locator(".at-upload__input").setInputFiles([
    { name: "anh-bia.png", mimeType: "image/png", buffer: Buffer.alloc(10) },
    { name: "nhac.mp3", mimeType: "audio/mpeg", buffer: Buffer.alloc(10) },
  ]);
  await expect(page.locator(".at-upload__list li")).toHaveCount(1);
  await expect(page.locator(".at-upload__error")).toContainText("nhac.mp3");
});

test("settings: tab menu switches setting blocks; switches and selects keep their labels", async ({ page }) => {
  await openScreen(page, "settings.html");
  const tabs = page.locator(".at-tabs__tab");
  expect(await tabs.count()).toBeGreaterThanOrEqual(3);
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  for (const sw of await page.locator(".at-switch").all()) await expect(sw.locator(".at-switch__label")).not.toBeEmpty();
  for (const sel of await page.locator(".at-select__control").all()) {
    const id = await sel.getAttribute("id");
    await expect(page.locator(`label[for="${id}"]`)).toHaveCount(1);
  }
});

test("report: date range picks a range; export menu offers CSV and Excel", async ({ page }) => {
  await openScreen(page, "report.html");
  await page.locator(".at-daterange__toggle").click();
  await expect(page.locator(".at-daterange__popover")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("main .at-menu__trigger").click();
  const menu = page.locator("main .at-menu__content");
  await expect(menu).toContainText("CSV");
  await expect(menu).toContainText("Excel");
});

test("media: thumbnails grid is 2 columns at 360 and at least 4 at 1280; dropzone is reachable by keyboard", async ({ page }) => {
  const cols = () => page.locator(".at-media").evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().left))).size);
  await openScreen(page, "media.html", 360);
  expect(await cols()).toBe(2);
  await openScreen(page, "media.html", 1280);
  expect(await cols()).toBeGreaterThanOrEqual(4);
  await page.locator(".at-upload__input").focus();
  await expect(page.locator(".at-upload__input")).toBeFocused();
});

for (const code of ["403", "404", "500"]) {
  test(`error page ${code}: status code, message and a way back home`, async ({ page }) => {
    await openScreen(page, `error-${code}.html`);
    await expect(page.locator(".at-result__code")).toHaveText(code);
    await expect(page.locator("h1.at-result__title")).not.toBeEmpty();
    await expect(page.locator('.at-result__actions a[href="dashboard.html"]')).toHaveCount(1);
  });
}

test("empty: empty state with a primary action", async ({ page }) => {
  await openScreen(page, "empty.html");
  await expect(page.locator(".at-empty .at-empty__actions .at-btn--filled")).toBeVisible();
});

test("assistant: composer submits, a new message appears in the log, suggestions fill the composer", async ({ page }) => {
  await openScreen(page, "assistant.html");
  const log = page.locator(".at-chat__log");
  const before = await log.locator(".at-message--user").count();
  await page.locator(".at-composer__input").fill("Lượt phát hôm nay?");
  await page.locator(".at-composer__input").press("Enter");
  await expect(log.locator(".at-message--user")).toHaveCount(before + 1);
  await expect(log.locator(".at-message--user").last()).toContainText("Lượt phát hôm nay?");
  await expect(log.locator(".at-message--assistant").last()).not.toHaveAttribute("data-state", "streaming", { timeout: 5000 });
  await page.locator(".at-suggestions__item").first().click();
  await expect(page.locator(".at-composer__input")).toHaveValue(await page.locator(".at-suggestions__item").first().innerText());
});

test("assistant-panel: the topbar button opens the right panel with the chat; Esc closes it and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openScreen(page, "assistant-panel.html");
  const toggle = page.locator("[data-at-panel-toggle]");
  await toggle.click();
  const panel = page.locator("aside.at-shell__panel");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".at-chat--panel")).toBeVisible();
  await expect(page.locator(".at-chat__launcher")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();
});

test("login-id: the only action is the AdTRUE ID link to the dashboard", async ({ page }) => {
  await openScreen(page, "login-id.html");
  await expect(page.locator("main input")).toHaveCount(0);
  const link = page.getByRole("link", { name: "Đăng nhập bằng AdTRUE ID" });
  await expect(link).toHaveCount(1);
  await link.click();
  await expect(page).toHaveURL(/dashboard\.html$/);
});

test("login: the AdTRUE ID link sits under the \"hoặc\" divider", async ({ page }) => {
  await openScreen(page, "login.html");
  const divider = (await page.locator(".at-divider__label").boundingBox())!;
  const link = (await page.getByRole("link", { name: "Đăng nhập bằng AdTRUE ID" }).boundingBox())!;
  expect(divider.y).toBeLessThan(link.y);
});

test("settings: the danger zone is outside every form and asks before it runs", async ({ page }) => {
  await openScreen(page, "settings.html");
  const zone = page.getByRole("region", { name: "Vùng nguy hiểm" });
  await expect(zone).toBeVisible();
  expect(await zone.evaluate((e) => !e.closest("form") && !e.querySelector("form"))).toBe(true);
  // A link: without JavaScript it goes to the server's confirm page.
  const button = zone.getByRole("link", { name: "Xoá nhật ký" });
  await button.click();
  const ask = page.getByRole("alertdialog");
  await expect(ask).toBeVisible();
  await ask.getByRole("button", { name: "Huỷ" }).click();
  await expect(ask).toBeHidden();
  await expect(button).toBeFocused();
});
