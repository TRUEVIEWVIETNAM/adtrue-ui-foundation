import { expect, test } from "@playwright/test";

test("component page table of contents lists its sections", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/dialog/");
  const toc = page.locator("starlight-toc nav a");
  expect(await toc.count()).toBeGreaterThanOrEqual(5);
  await expect(toc.filter({ hasText: "Ví dụ" })).toHaveCount(1);
});

test("table of contents is a narrow, borderless column", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/dialog/");
  const side = page.locator(".right-sidebar");
  await expect(side).toBeVisible();
  const box = (await page.locator(".right-sidebar-container").boundingBox())!;
  expect(box.width).toBeLessThanOrEqual(240);
  expect(await side.evaluate((el) => getComputedStyle(el).borderInlineStartWidth)).toBe("0px");
  // The content gets the room back.
  const main = (await page.locator(".main-pane").boundingBox())!;
  expect(main.width).toBeGreaterThanOrEqual(1440 - 300 - 240 - 2);
});

test("light/dark buttons of an example sit on one line", async ({ page }) => {
  await page.goto("/components/dialog/");
  const tops = await page.locator(".at-doc-example").first().locator("[data-doc-theme]").evaluateAll((bs) => bs.map((b) => Math.round(b.getBoundingClientRect().top)));
  expect(tops).toHaveLength(2);
  expect(tops[0]).toBe(tops[1]);
});

test("use / avoid columns start at the same height", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/dialog/");
  const tops = await page.locator(".at-doc-usage > div").evaluateAll((ds) => ds.map((d) => Math.round(d.firstElementChild!.getBoundingClientRect().top)));
  expect(tops[0]).toBe(tops[1]);
});

test("toast demo stays inside its example frame", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/toast/");
  const frame = await page.locator(".at-doc-demo").first().boundingBox();
  const toaster = await page.locator(".at-doc-demo .at-toaster").first().boundingBox();
  expect(toaster!.y).toBeGreaterThanOrEqual(frame!.y);
  expect(toaster!.y + toaster!.height).toBeLessThanOrEqual(frame!.y + frame!.height);
  expect(toaster!.x + toaster!.width).toBeLessThanOrEqual(frame!.x + frame!.width);
});

const GROUPS = {
  "Bố cục": ["app-shell", "container", "grid", "stack", "divider", "page-header"],
  "Nút & thao tác": ["button", "icon-button", "button-group"],
  "Nhập dữ liệu": ["input", "select", "search", "combobox", "date-picker", "file-upload", "form-field", "segmented"],
  "Hiển thị dữ liệu": ["table", "list", "card", "stat-strip", "chart", "badge", "status-dot"],
  "Điều hướng": ["sidebar", "topbar", "breadcrumb", "tabs", "pagination", "stepper", "command-palette", "dropdown-menu"],
  "Phản hồi": ["alert", "toast", "progress", "spinner", "skeleton", "empty-state", "error-page"],
  "Lớp nổi": ["dialog", "drawer", "confirm", "popover", "tooltip"],
};

test("sidebar groups components by purpose", async ({ page }) => {
  await page.goto("/components/search/");
  for (const [label, names] of Object.entries(GROUPS)) {
    const group = page.locator(`details:has(> summary:has-text("${label}"))`);
    await expect(group, label).toHaveCount(1);
    for (const n of names) await expect(group.locator(`a[href$="/components/${n}/"]`), `${label}: ${n}`).toHaveCount(1);
  }
});
