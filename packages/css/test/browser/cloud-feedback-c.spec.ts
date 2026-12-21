import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

const open = async (page: Page, component: string, file: string, width = 1280, js = false) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl(component, file, { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const css = (page: Page, sel: string, prop: string) => page.locator(sel).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
const token = (page: Page, name: string) =>
  page.evaluate((n) => {
    const p = document.createElement("span");
    p.style.color = `var(${n})`;
    document.body.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  }, name);

const GROUP = `<details class="at-sidebar__group"><summary class="at-sidebar__item"><svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-chart-bar"/></svg><span class="at-sidebar__label">Báo cáo</span><svg class="at-icon at-sidebar__chevron" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-chevron-down"/></svg></summary><ul class="at-sidebar__sub"><li><a class="at-sidebar__subitem" href="#r1">Lượt phát</a></li><li><a class="at-sidebar__subitem" href="#r2">Doanh thu</a></li></ul></details>`;

test.describe("sidebar groups (C1)", () => {
  test("expanded: a group opens in place, its subitems line up with the labels", async ({ page }) => {
    await open(page, "sidebar", "groups.html");
    expect(await css(page, ".at-sidebar__group > summary", "list-style-type")).toBe("none");
    expect(await css(page, ".at-sidebar__group > summary", "display")).toBe("flex");
    const label = await page.locator(".at-sidebar__group[open] .at-sidebar__label").first().evaluate((e) => e.getBoundingClientRect().left);
    const sub = await page.locator(".at-sidebar__group[open] .at-sidebar__subitem").first().evaluate((e) => e.getBoundingClientRect().left + parseFloat(getComputedStyle(e).paddingLeft));
    expect(Math.abs(sub - label)).toBeLessThanOrEqual(1);
    await expect(page.locator(".at-sidebar__group:not([open]) .at-sidebar__subitem").first()).toBeHidden();
  });

  test("the current subitem and its group are marked; the open chevron turns", async ({ page }) => {
    await open(page, "sidebar", "groups.html");
    const cur = '.at-sidebar__subitem[aria-current="page"]';
    expect(await css(page, cur, "color")).toBe(await token(page, "--at-color-sidebar-active-text"));
    expect(await css(page, cur, "background-color")).toBe(await token(page, "--at-color-sidebar-active-bg"));
    expect(await css(page, '.at-sidebar__group:has([aria-current="page"]) > summary', "color")).toBe(await token(page, "--at-color-sidebar-active-text"));
    expect(await css(page, ".at-sidebar__group[open] .at-sidebar__chevron", "transform")).not.toBe("none");
    expect(await css(page, ".at-sidebar__group:not([open]) .at-sidebar__chevron", "transform")).toBe("none");
    await page.keyboard.press("Tab");
    await page.locator(cur).focus();
    expect(await css(page, cur, "outline-style")).toBe("solid");
  });

  test("rail: hover or focus opens a flyout to the right; Esc closes it and returns focus", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1000, true);
    await page.locator(".at-sidebar__nav").evaluate((n, g) => n.insertAdjacentHTML("beforeend", g), GROUP);
    const panel = await page.locator(".at-shell__sidebar").evaluate((e) => e.getBoundingClientRect().right);
    expect(panel).toBeLessThanOrEqual(80);
    const sub = page.locator(".at-sidebar__group .at-sidebar__sub");
    await expect(sub).toBeHidden();
    await page.locator(".at-sidebar__group > summary").hover();
    await expect(sub).toBeVisible();
    await expect(sub).toHaveAttribute("data-at-placed", "");
    const box = (await sub.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(panel - 1);
    expect(await sub.evaluate((e) => getComputedStyle(e).position)).toBe("fixed");
    await page.mouse.move(600, 700);
    await expect(sub).toBeHidden();
    await page.locator(".at-sidebar__group > summary").focus();
    await expect(sub).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.locator(".at-sidebar__subitem").first()).toBeFocused();
    await expect(sub).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sub).toBeHidden();
    await expect(page.locator(".at-sidebar__group > summary")).toBeFocused();
    expect(await page.locator(".at-sidebar__group").evaluate((e) => (e as HTMLDetailsElement).open)).toBe(false);
  });
  test("rail: a click or tap on the summary opens the flyout (the hover before it does not make it close); Enter keeps it open", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1000, true);
    await page.locator(".at-sidebar__nav").evaluate((n, g) => n.insertAdjacentHTML("beforeend", g), GROUP);
    const sub = page.locator(".at-sidebar__group .at-sidebar__sub");
    await page.locator(".at-sidebar__group > summary").click();
    await expect(sub).toBeVisible();
    await page.waitForTimeout(400);
    await expect(sub).toBeVisible();
    // The click focused the summary: the flyout stays until focus leaves the group (a click elsewhere).
    await page.mouse.click(600, 700);
    await expect(sub).toBeHidden();
    await page.locator(".at-sidebar__group > summary").focus();
    await page.keyboard.press("Enter");
    await expect(sub).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sub).toBeHidden();
  });

  test("a flyout open when the shell leaves the rail closes", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1000, true);
    await page.locator(".at-sidebar__nav").evaluate((n, g) => n.insertAdjacentHTML("beforeend", g), GROUP);
    await page.locator(".at-sidebar__group > summary").hover();
    await expect(page.locator(".at-sidebar__group[data-at-flyout]")).toHaveCount(1);
    await page.setViewportSize({ width: 1300, height: 800 });
    await expect(page.locator(".at-sidebar__group[data-at-flyout]")).toHaveCount(0);
  });
});

test.describe("media video, audio and status (C2)", () => {
  test("video fills the frame; the status overlay covers it, processing with a spinner, error in danger", async ({ page }) => {
    await open(page, "media-thumb", "video.html");
    const frame = (await page.locator(".at-media__frame").first().boundingBox())!;
    const video = (await page.locator("video.at-media__image").first().boundingBox())!;
    expect(Math.abs(video.width - (frame.width - 2))).toBeLessThanOrEqual(1);
    expect(await css(page, "video.at-media__image", "object-fit")).toBe("contain");
    expect(await css(page, ".at-media--audio .at-media__image", "display")).toBe("block");
    expect(await css(page, ".at-media--audio .at-media__frame", "aspect-ratio")).toBe("auto");
    const status = page.locator(".at-media[data-state=\"processing\"] .at-media__status");
    const box = (await status.boundingBox())!;
    const pframe = (await page.locator(".at-media[data-state=\"processing\"] .at-media__frame").boundingBox())!;
    expect(Math.abs(box.width - (pframe.width - 2))).toBeLessThanOrEqual(1);
    expect(Math.abs(box.height - (pframe.height - 2))).toBeLessThanOrEqual(1);
    expect(await css(page, ".at-media[data-state=\"processing\"] .at-media__status", "position")).toBe("absolute");
    expect(await page.locator(".at-media[data-state=\"processing\"] .at-media__status .at-spinner").count()).toBe(1);
    expect(await css(page, ".at-media[data-state=\"error\"] .at-media__status", "color")).toBe(await token(page, "--at-color-danger-light-text"));
    expect(await css(page, ".at-media[data-state=\"error\"] .at-media__frame", "border-top-color")).toBe(await token(page, "--at-color-danger"));
  });
});

test.describe("combobox from a <select> (C3)", () => {
  const SELECT = (n: number) => {
    let opts = '<option value="">Chọn vị trí</option><optgroup label="Hà Nội"><option value="hn-1">Vincom Bà Triệu · LED 01</option><option value="hn-2" selected>Royal City · LCD 04</option></optgroup><optgroup label="Đà Nẵng"><option value="dn-1">Big C Đà Nẵng · LCD 12</option></optgroup><optgroup label="Kho">';
    for (let i = 0; i < n; i++) opts += `<option value="k-${i}">Màn hình kho ${i}</option>`;
    return `<form id="f"><label for="loc">Vị trí</label><div class="at-combobox" data-at-combobox><select class="at-input at-combobox__native" id="loc" name="location">${opts}</optgroup></select></div></form>`;
  };
  const mount = async (page: Page, n = 3) => {
    await open(page, "combobox", "basic.html", 1280, true);
    await page.evaluate((html) => {
      document.querySelector("main")!.insertAdjacentHTML("beforeend", html);
      (window as any).AdtrueUI.init(document.querySelector("#f"));
    }, SELECT(n));
  };
  const input = (page: Page) => page.locator("#f .at-combobox__input");

  test("a required select: the visible input carries required, so an empty choice blocks submit with a message on the input; destroy puts it back", async ({ page }) => {
    await open(page, "combobox", "basic.html", 1280, true);
    await page.evaluate(() => {
      document.querySelector("main")!.insertAdjacentHTML(
        "beforeend",
        '<form id="r"><label for="req">Vị trí</label><div class="at-combobox" data-at-combobox><select class="at-input at-combobox__native" id="req" name="loc" required aria-describedby="req-e" aria-invalid="true"><option value="">Chọn</option><option value="a">A</option></select></div><p id="req-e">Chọn một vị trí.</p></form>',
      );
      (window as any).AdtrueUI.init(document.querySelector("#r"));
    });
    const inp = page.locator("#r .at-combobox__input");
    await expect(inp).toHaveJSProperty("required", true);
    await expect(inp).toHaveAttribute("aria-describedby", "req-e");
    await expect(inp).toHaveAttribute("aria-invalid", "true");
    expect(await page.locator("#r select").evaluate((s) => (s as HTMLSelectElement).required)).toBe(false);
    expect(await page.evaluate(() => (document.querySelector("#r") as HTMLFormElement).checkValidity())).toBe(false);
    // The browser's message goes to a control it can focus: the input.
    expect(await inp.evaluate((i) => (i as HTMLInputElement).validity.valueMissing)).toBe(true);
    await page.evaluate(() => (window as any).AdtrueUI.destroy(document.querySelector("#r")));
    expect(await page.locator("#r select").evaluate((s) => (s as HTMLSelectElement).required)).toBe(true);
  });

  test("builds a text input from the select; the select keeps the value and is submitted", async ({ page }) => {
    await mount(page);
    await expect(page.locator("select[name=location]")).toBeHidden();
    await expect(input(page)).toHaveValue("Royal City · LCD 04");
    // The label's for= names the text input now (the select keeps the id with "-native").
    await expect(input(page)).toHaveAttribute("id", "loc");
    await expect(input(page)).toHaveAccessibleName("Vị trí");
    await input(page).click();
    await input(page).fill("bigc");
    await expect(page.locator("#f .at-combobox__option")).toHaveCount(0);
    await input(page).fill("big c da");
    await expect(page.locator("#f .at-combobox__option")).toHaveCount(1);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(input(page)).toHaveValue("Big C Đà Nẵng · LCD 12");
    expect(await page.evaluate(() => new FormData(document.querySelector("#f") as HTMLFormElement).get("location"))).toBe("dn-1");
  });

  test("optgroups become headings; searching a group name lists its options", async ({ page }) => {
    await mount(page);
    await input(page).click();
    await input(page).fill("");
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("#f .at-combobox__group")).toHaveText(["Hà Nội", "Đà Nẵng", "Kho"]);
    await expect(page.locator("#f .at-combobox__group").first()).toHaveAttribute("role", "presentation");
    await input(page).fill("ha noi");
    await expect(page.locator("#f .at-combobox__option")).toHaveCount(2);
  });

  test("free text that is not an option goes back to the selected option on blur", async ({ page }) => {
    await mount(page);
    await input(page).fill("không có");
    await input(page).blur();
    await expect(input(page)).toHaveValue("Royal City · LCD 04");
    expect(await page.locator("select[name=location]").inputValue()).toBe("hn-2");
  });

  test("long lists render at most 100 matches and a 'type more' row", async ({ page }) => {
    await mount(page, 2000);
    await input(page).fill("man hinh");
    await expect(page.locator("#f .at-combobox__option")).toHaveCount(100);
    await expect(page.locator("#f .at-combobox__more")).toContainText("Gõ thêm để thu hẹp");
    await input(page).fill("man hinh kho 1999");
    await expect(page.locator("#f .at-combobox__option")).toHaveCount(1);
    await expect(page.locator("#f .at-combobox__more")).toHaveCount(0);
  });

  test("without JS the select is a usable control", async ({ page }) => {
    await open(page, "combobox", "select.html");
    await expect(page.locator(".at-combobox__native")).toBeVisible();
    expect(await css(page, ".at-combobox__native", "height")).toBe("36px");
  });
});

test.describe("time picker with seconds (C4)", () => {
  const mount = async (page: Page, attrs: string, value = "") => {
    await open(page, "time-picker", "basic.html", 1280, true);
    await page.evaluate(
      ([a, v]) => {
        document.querySelector("main")!.insertAdjacentHTML("beforeend", `<div class="at-timepicker" id="ts" data-at-timepicker ${a}><input class="at-input at-timepicker__input" aria-label="Giờ" type="time" value="${v}"></div>`);
        (window as any).AdtrueUI.init(document.querySelector("#ts"));
      },
      [attrs, value],
    );
    return page.locator("#ts .at-timepicker__input");
  };

  test("data-seconds: HH:mm:ss, steps still in minutes, typed seconds kept", async ({ page }) => {
    const input = await mount(page, 'data-seconds data-step="30"', "08:15:30");
    await expect(input).toHaveAttribute("type", "text");
    await expect(input).toHaveAttribute("placeholder", "HH:mm:ss");
    await expect(input).toHaveValue("08:15:30");
    await input.click();
    await input.fill("");
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("#ts .at-timepicker__option").nth(1)).toHaveText("00:30:00");
    await input.fill("21:45:07");
    await input.blur();
    await expect(input).toHaveValue("21:45:07");
    await input.fill("8:5");
    await input.blur();
    await expect(input).toHaveValue("08:05:00");
  });

  test("without data-seconds a short time is padded to HH:mm, 24-hour", async ({ page }) => {
    const input = await mount(page, "");
    await input.fill("9:3");
    await input.blur();
    await expect(input).toHaveValue("09:03");
    await input.fill("21:00");
    await input.blur();
    await expect(input).toHaveValue("21:00");
  });
});

test.describe("tree: checks, actions, count, single select (C5)", () => {
  const checks = (page: Page) =>
    page.locator("#tc .at-tree__check").evaluateAll((els) => els.map((e) => { const c = e as HTMLInputElement; return c.indeterminate ? "mixed" : c.checked ? "on" : "off"; }));

  test("a branch checks all its leaves; a partly checked branch is indeterminate", async ({ page }) => {
    await open(page, "tree", "check.html", 1280, true);
    // Order: Hà Nội, Vincom, Royal, TP.HCM, Aeon, Landmark. Royal starts checked.
    expect(await checks(page)).toEqual(["mixed", "off", "on", "off", "off", "off"]);
    await expect(page.locator("#tc .at-tree__label").first()).toHaveAttribute("aria-checked", "mixed");
    await page.locator("#tc .at-tree__check").first().click();
    expect(await checks(page)).toEqual(["on", "on", "on", "off", "off", "off"]);
    await expect(page.locator("#tc .at-tree__group").first()).toHaveAttribute("open", "");
    await page.locator("#tc .at-tree__check").nth(4).click();
    expect(await checks(page)).toEqual(["on", "on", "on", "mixed", "on", "off"]);
    await page.locator("#tc .at-tree__check").first().click();
    expect(await checks(page)).toEqual(["off", "off", "off", "mixed", "on", "off"]);
    // Space on a row ticks its box; the checkboxes are not separate tab stops.
    await page.locator("#tc .at-tree__label").nth(1).focus();
    await page.keyboard.press("Space");
    expect(await checks(page)).toEqual(["off", "off", "off", "on", "on", "on"]);
    await expect(page.locator("#tc .at-tree__check").first()).toHaveAttribute("tabindex", "-1");
  });

  test("actions show on hover and focus, count sits at the end", async ({ page }) => {
    await open(page, "tree", "check.html", 1280, true);
    const actions = page.locator("#tc .at-tree__actions").first();
    expect(await actions.evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
    await page.locator("#tc .at-tree__leaf").first().hover();
    await expect.poll(() => actions.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    const row = (await page.locator("#tc .at-tree__label").first().boundingBox())!;
    const count = (await page.locator("#tc .at-tree__count").first().boundingBox())!;
    expect(row.x + row.width - (count.x + count.width)).toBeLessThanOrEqual(12);
  });

  test("single select: click or Enter selects one row and reports its value", async ({ page }) => {
    await open(page, "tree", "select.html", 1280, true);
    await page.evaluate(() => document.querySelector("#ts")!.addEventListener("at:change", (e) => ((window as any).__v = (e as CustomEvent).detail.value)));
    await page.locator("#ts .at-tree__leaf").nth(1).click();
    await expect(page.locator('#ts [aria-selected="true"]')).toHaveCount(1);
    await expect(page.locator("#ts .at-tree__leaf").nth(1)).toHaveAttribute("aria-selected", "true");
    expect(await page.evaluate(() => (window as any).__v)).toBe("royal");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await expect(page.locator("#ts .at-tree__leaf").first()).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#ts .at-tree__leaf").nth(1)).toHaveAttribute("aria-selected", "false");
    expect(await css(page, '#ts [aria-selected="true"]', "background-color")).toBe(await token(page, "--at-color-surface-selected"));
  });
});

test.describe("drag handle and drag states (C6)", () => {
  test("the handle is a grab button with a focus ring", async ({ page }) => {
    await open(page, "drag-handle", "basic.html");
    expect(await css(page, ".at-drag-handle", "cursor")).toBe("grab");
    expect(await css(page, ".at-drag-handle", "width")).toBe("28px");
    await page.locator(".at-drag-handle").first().focus();
    expect(await css(page, ".at-drag-handle", "outline-style")).toBe("solid");
    expect(await page.locator(".at-drag-handle use").first().getAttribute("href")).toContain("#at-icon-grip-vertical");
  });

  test("dragging rows are lifted; drop targets draw a primary line before or after", async ({ page }) => {
    await open(page, "drag-handle", "states.html");
    const primary = await token(page, "--at-color-primary");
    // Lifted without opacity: muted text on a faded row would fall under 4.5:1 (review).
    for (const sel of [".at-table tr[data-dragging]", ".at-list__item[data-dragging]", ".at-tree__item[data-dragging] > .at-tree__leaf, .at-tree__item[data-dragging] > .at-tree__group > .at-tree__label"])
      if (await page.locator(sel).count()) expect(await css(page, sel, "opacity")).toBe("1");
    expect(await css(page, ".at-table tr[data-dragging] > td", "background-color")).toBe(await token(page, "--at-color-bg"));
    expect(await css(page, '.at-table tr[data-drop="before"] > td', "box-shadow")).toContain(primary);
    expect(await css(page, '.at-table tr[data-drop="before"] > td', "box-shadow")).toContain("inset");
    expect(await css(page, '.at-list__item[data-drop="after"]', "box-shadow")).toContain(primary);
    expect(await css(page, '.at-list__item[data-dragging]', "box-shadow")).not.toBe("none");
    expect(await css(page, '.at-tree__item[data-drop="inside"] > .at-tree__group > .at-tree__label', "background-color")).toBe(await token(page, "--at-color-primary-light"));
  });
});

test.describe("icons in CSS (C7)", () => {
  test("adtrue-icons.css gives masks painted in currentColor; adtrue.css alone does not define them", async ({ page }) => {
    await open(page, "button", "basic.html");
    const before = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--at-icon-pencil"));
    expect(before).toBe("");
    await page.evaluate(
      () =>
        new Promise((r) => {
          const l = document.createElement("link");
          l.rel = "stylesheet";
          l.href = "/adtrue-ui/adtrue-icons.css";
          l.onload = r;
          document.head.append(l);
          document.querySelector("main")!.insertAdjacentHTML("beforeend", '<p id="ic" style="color: rgb(91, 60, 196)"><span class="at-icon-mask" style="--at-icon: var(--at-icon-pencil)" aria-hidden="true"></span></p>');
        }),
    );
    const s = await page.locator("#ic .at-icon-mask").evaluate((e) => { const c = getComputedStyle(e); return { w: c.width, bg: c.backgroundColor, mask: c.maskImage || c.webkitMaskImage }; });
    expect(s.w).toBe("20px");
    expect(s.bg).toBe("rgb(91, 60, 196)");
    expect(s.mask).toContain("data:image/svg+xml");
  });
});

test.describe("AdtrueUI.confirm() (C8)", () => {
  const ask = (page: Page, opts: object) =>
    page.evaluate((o) => {
      const b = document.createElement("button");
      b.id = "trigger";
      b.textContent = "Xoá";
      document.querySelector("main")!.append(b);
      b.focus();
      (window as any).__answer = undefined;
      (window as any).AdtrueUI.confirm(o).then((v: boolean) => ((window as any).__answer = v));
    }, opts);
  const answer = (page: Page) => page.evaluate(() => (window as any).__answer);

  test("danger: modal alertdialog, focus on Cancel, OK resolves true and focus returns", async ({ page }) => {
    await open(page, "confirm", "basic.html", 1280, true);
    await ask(page, { title: "Xoá playlist?", text: "Không thể hoàn tác.", danger: true, ok: "Xoá", cancel: "Huỷ" });
    const dialog = page.locator("dialog.at-confirm[data-at-generated]");
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((d) => d.matches(":modal"))).toBe(true);
    await expect(dialog).toHaveAttribute("role", "alertdialog");
    await expect(dialog).toHaveAccessibleName("Xoá playlist?");
    await expect(dialog).toHaveAccessibleDescription("Không thể hoàn tác.");
    await expect(dialog.locator(".at-confirm__actions .at-btn").first()).toBeFocused();
    await expect(dialog.locator(".at-btn--danger")).toHaveText("Xoá");
    await dialog.locator(".at-btn--danger").click();
    await expect.poll(() => answer(page)).toBe(true);
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("#trigger")).toBeFocused();
  });

  test("Esc and Cancel resolve false; without danger OK is the filled primary button and takes focus", async ({ page }) => {
    await open(page, "confirm", "basic.html", 1280, true);
    await ask(page, { title: "Lưu thay đổi?" });
    const dialog = page.locator("dialog.at-confirm[data-at-generated]");
    await expect(dialog.locator(".at-btn--filled")).toBeFocused();
    await expect(dialog.locator(".at-btn--danger")).toHaveCount(0);
    await expect(dialog.locator(".at-btn--filled")).toHaveText("Đồng ý");
    await page.keyboard.press("Escape");
    await expect.poll(() => answer(page)).toBe(false);
    await expect(dialog).toHaveCount(0);
    await ask(page, { title: "Lưu?" });
    await page.locator("dialog.at-confirm[data-at-generated] .at-btn:not(.at-btn--filled)").click();
    await expect.poll(() => answer(page)).toBe(false);
  });

  test("Tab stays inside the dialog", async ({ page }) => {
    await open(page, "confirm", "basic.html", 1280, true);
    await ask(page, { title: "Xoá?", danger: true });
    for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("dialog.at-confirm[data-at-generated]"))).toBe(true);
  });
});
