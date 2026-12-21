import { expect, test } from "@playwright/test";

test("component page table of contents lists its sections", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/dialog/");
  const toc = page.locator("starlight-toc nav a");
  expect(await toc.count()).toBeGreaterThanOrEqual(5);
  await expect(toc.filter({ hasText: "Examples" })).toHaveCount(1);
});

test("table of contents is a column to the right of the content (Starlight Nova layout)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/dialog/");
  const toc = page.locator("starlight-toc").first();
  await expect(toc).toBeVisible();
  const tocBox = (await toc.boundingBox())!;
  const content = (await page.locator(".sl-markdown-content").first().boundingBox())!;
  expect(tocBox.x).toBeGreaterThanOrEqual(content.x + content.width);
  expect(content.width).toBeGreaterThanOrEqual(600);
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
  "Layout": ["app-shell", "container", "grid", "stack", "divider", "page-header"],
  "Buttons & actions": ["button", "icon-button", "button-group"],
  "Data input": ["input", "select", "search", "combobox", "date-picker", "file-upload", "form-field", "segmented"],
  "Data display": ["table", "list", "card", "stat-strip", "chart", "badge", "status-dot"],
  "Navigation": ["sidebar", "topbar", "breadcrumb", "tabs", "pagination", "stepper", "command-palette", "dropdown-menu"],
  "Feedback": ["alert", "toast", "progress", "spinner", "skeleton", "empty-state", "error-page"],
  "Overlays": ["dialog", "drawer", "confirm", "popover", "tooltip"],
};

test("sidebar groups components by purpose", async ({ page }) => {
  await page.goto("/components/search/");
  for (const [label, names] of Object.entries(GROUPS)) {
    const group = page.locator(`details:has(> summary:has-text("${label}"))`);
    await expect(group, label).toHaveCount(1);
    for (const n of names) await expect(group.locator(`a[href$="/components/${n}/"]`), `${label}: ${n}`).toHaveCount(1);
  }
});

test("screen preview switches to phone width and dark theme", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/screens/dashboard/");
  const frame = page.locator(".at-doc-screen iframe").first();
  await expect(frame).toBeVisible();
  const bar = page.locator(".at-doc-screen").first();
  // Desktop: the page renders at 1280px (scaled down to the column), so the app sidebar is visible.
  const desktopNav = await frame.evaluate((f: HTMLIFrameElement) => f.contentWindow!.innerWidth);
  expect(desktopNav).toBe(1280);
  await bar.getByRole("button", { name: "Phone" }).click();
  expect(Math.round((await frame.boundingBox())!.width)).toBe(375);
  await bar.getByRole("button", { name: "Dark" }).click();
  const theme = await frame.evaluate((f: HTMLIFrameElement) => f.contentDocument!.documentElement.getAttribute("data-theme"));
  expect(theme).toBe("dark");
});

test("sidebar lists the screens group", async ({ page }) => {
  await page.goto("/screens/dashboard/");
  for (const id of ["login", "dashboard", "list", "assistant"]) await expect(page.locator(`nav a[href$="/screens/${id}/"]`).first()).toBeAttached();
});


for (const width of [1280, 1440, 1920]) {
  test(`content column is centred between the sidebar and the table of contents at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/vi/components/app-shell/");
    const [main, content] = await Promise.all([page.locator(".main-pane").boundingBox(), page.locator(".sl-markdown-content").first().boundingBox()]);
    const left = content!.x - main!.x;
    const right = main!.x + main!.width - (content!.x + content!.width);
    expect(Math.abs(left - right), `left gap ${left}, right gap ${right}`).toBeLessThanOrEqual(2);
  });
}

const statesDemo = (page: import("@playwright/test").Page) =>
  page.locator(".at-doc-example").filter({ has: page.locator(".at-doc-example__title", { hasText: /^States$/ }) }).locator(".at-doc-demo");

for (const [slug, label] of [["confirm", "Huỷ"], ["dialog", "Quay lại"], ["drawer", "Quay lại"]] as const) {
  test(`${slug}: the States example cannot be closed and does not jump`, async ({ page }) => {
    await page.goto(`/components/${slug}/`);
    const demo = statesDemo(page);
    const url = page.url();
    await demo.getByText(label, { exact: true }).click();
    await expect(demo.locator("dialog[open]")).toBeVisible();
    expect(page.url()).toBe(url);
  });
}

test("confirm States example has no trigger button", async ({ page }) => {
  await page.goto("/components/confirm/");
  await expect(statesDemo(page).locator("dialog[open]")).toBeVisible();
  await expect(statesDemo(page).locator("[data-at-dialog-open]")).toHaveCount(0);
});

test("prop names and single-word types stay on one line in Props table", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/input/");
  const items = await page.locator(".at-doc-table").first().locator("tbody tr").evaluateAll((rows) =>
    rows.flatMap((row) =>
      [...row.querySelectorAll("td:first-child code, td:nth-child(2) code")].map((el) => ({
        text: el.textContent ?? "",
        rects: el.getClientRects().length,
        height: Math.round(el.getBoundingClientRect().height),
      })),
    ),
  );
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) {
    if (!/\s/.test(item.text)) {
      expect(item.rects, `${item.text} wrapped across rects`).toBe(1);
      expect(item.height, `${item.text} wrapped vertically`).toBeLessThanOrEqual(30);
    }
  }
});

test("docs prose and headings use compact 14px body scale without shrinking demos", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/button/");
  const sizes = await page.evaluate(() => ({
    body: parseFloat(getComputedStyle(document.querySelector(".sl-markdown-content p")!).fontSize),
    usage: parseFloat(getComputedStyle(document.querySelector(".at-doc-usage")!).fontSize),
    h1: parseFloat(getComputedStyle(document.querySelector("h1")!).fontSize),
  }));
  expect(sizes.body).toBe(14);
  expect(sizes.usage).toBe(14);
  expect(sizes.h1).toBe(28);
});

test("color scheme toggle in a docs example previews on the example, never on the docs site", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/color-scheme/");
  await page.waitForLoadState("load");
  const before = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  const ex = page.locator(".at-doc-example").first();
  const toggle = ex.locator(".at-scheme");
  await toggle.locator("summary").click();
  await expect(toggle.locator(".at-menu__content[data-at-placed]")).toBeVisible();
  await toggle.locator('[data-at-scheme-value="dark"]').click();

  await expect(ex.locator(".at-doc-demo")).toHaveAttribute("data-theme", "dark");
  await expect(ex.locator('[data-doc-theme="dark"]')).toHaveAttribute("aria-pressed", "true");
  await expect(toggle.locator('[data-at-scheme-value="dark"]')).toHaveAttribute("aria-checked", "true");
  await expect(toggle.locator(".at-menu__content")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-theme"))).toBe(before);
  expect(await page.evaluate(() => localStorage.getItem("at-color-scheme"))).toBeNull();

  await toggle.locator("summary").click();
  await expect(toggle.locator(".at-menu__content[data-at-placed]")).toBeVisible();
  await toggle.locator('[data-at-scheme-value="system"]').click();
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-theme"))).toBe(before);
});

test("demo screens show the theme pressed in the docs, not a stored choice", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/screens/dashboard/");
  await page.evaluate(() => localStorage.setItem("at-color-scheme", "dark"));
  await page.reload();
  const frame = page.frameLocator(".at-doc-screen__frame iframe").first();
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "light");
  await frame.locator(".at-scheme summary").click();
  // Wait for @adtrue/js to place the menu (it stays transparent and moves until then).
  await expect(frame.locator(".at-scheme .at-menu__content[data-at-placed]")).toBeVisible();
  await frame.locator('[data-at-scheme-value="dark"]').click();
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator('[data-screen-theme="dark"]').first()).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("at-color-scheme")), "unchanged by the preview").toBe("dark");
  await page.evaluate(() => localStorage.removeItem("at-color-scheme"));
});

// An overlay open from the start (a "states" example) sits inside its example frame: Floating UI places it against the
// viewport, so it spilled over the frame's tabs or its title (review 2026-12-21).
for (const c of ["popconfirm", "popover", "dropdown-menu", "toggletip"]) {
  test(`${c}: an open overlay stays inside its example frame, even scrolled`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/components/${c}/`);
    const frames = page.locator(".at-doc-demo:has(details[open])");
    expect(await frames.count()).toBeGreaterThan(0);
    for (const frame of await frames.all()) {
      await frame.scrollIntoViewIfNeeded();
      // Near the bottom of the window too, where Floating UI would flip the overlay above its trigger.
      await page.evaluate(() => window.scrollBy(0, -window.innerHeight + 200));
      const out = await frame.evaluate((d) => {
        const r = d.getBoundingClientRect();
        return [...d.querySelectorAll("details[open] > [class$='__content']")].map((c) => {
          const q = c.getBoundingClientRect();
          return Math.round(Math.max(r.top - q.top, q.bottom - r.bottom, r.left - q.left, q.right - r.right));
        });
      });
      expect(Math.max(...out), c).toBeLessThanOrEqual(0);
    }
  });
}
