import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// Spec 2026-12-16-state-debt-design.md (state debt, batch 1). Runs once, in the "light" project; themes are set per test.
test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: Page, c: string, theme: "light" | "dark" = "light", js = true, file = "states.html") => {
  await page.goto(harnessUrl(c, file, { js, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

/** WCAG contrast of an element's text against its own background colour. */
const contrastOf = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const cs = getComputedStyle(el);
    const [a, b] = [lum(rgb(cs.color)), lum(rgb(cs.backgroundColor))].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  });
const style = (page: Page, sel: string, prop: string) => page.locator(sel).first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

test.describe("read-only fields", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`readonly input differs from normal and disabled (${theme})`, async ({ page }) => {
      await load(page, "input", theme);
      const ro = await style(page, ".at-input[readonly]:not(:disabled)", "background-color");
      expect(ro).not.toBe(await style(page, ".at-input:not([readonly]):not(:disabled)", "background-color"));
      expect(ro).not.toBe(await style(page, ".at-input:disabled", "background-color"));
      expect(await style(page, ".at-input[readonly]:not(:disabled)", "border-top-color")).toBe("rgba(0, 0, 0, 0)");
    });

    test(`readonly text passes 4.5:1 (${theme})`, async ({ page }) => {
      for (const [c, sel] of [["input", ".at-input[readonly]:not(:disabled)"], ["textarea", ".at-textarea[readonly]"], ["select", ".at-select__control[aria-readonly=\"true\"]"]] as const) {
        await load(page, c, theme);
        expect(await contrastOf(page, sel), `${c} ${theme}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test("disabled wins over readonly", async ({ page }) => {
    await load(page, "input");
    expect(await style(page, ".at-input[readonly]:disabled", "cursor")).toBe("not-allowed");
  });

  test("readonly hides steppers, reveal, clear and the select arrow; keeps copy", async ({ page }) => {
    await load(page, "number-input");
    expect(await style(page, ".at-number-input:has(.at-input[readonly]) .at-number-input__steps", "display")).toBe("none");
    await load(page, "password-input");
    expect(await style(page, ".at-password-input:has(.at-input[readonly]) .at-password-input__toggle", "display")).toBe("none");
    await load(page, "search");
    expect(await style(page, ".at-search:has(.at-search__input[readonly]) .at-search__clear", "display")).toBe("none");
    await load(page, "select");
    expect(await page.locator(".at-select:has([aria-readonly=\"true\"])").first().evaluate((el) => getComputedStyle(el, "::after").display)).toBe("none");
    await load(page, "input", "light", true, "actions.html");
    await expect(page.locator(".at-input__wrap:has(.at-input[readonly]) [data-at-copy]").first()).toBeVisible();
  });

  test("readonly date picker hides its toggle", async ({ page }) => {
    for (const c of ["date-picker", "date-time-picker", "month-picker"]) {
      await load(page, c);
      const root = { "date-picker": "at-datepicker", "date-time-picker": "at-datetimepicker", "month-picker": "at-monthpicker" }[c]!;
      expect(await style(page, `.${root}:has(.at-input[readonly]) .${root}__toggle`, "display"), c).toBe("none");
    }
  });
});

test.describe("validation states", () => {
  const token = (page: Page, name: string) =>
    page.evaluate((n) => {
      const probe = document.createElement("i");
      probe.style.color = `var(${n})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    }, name);

  test("warning and success borders use status colours", async ({ page }) => {
    for (const [c, sel] of [["input", ".at-input"], ["textarea", ".at-textarea"], ["select", ".at-select__control"]] as const) {
      await load(page, c);
      expect(await style(page, `${sel}[data-validation="warning"]`, "border-top-color"), c).toBe(await token(page, "--at-color-warning"));
      expect(await style(page, `${sel}[data-validation="success"]`, "border-top-color"), c).toBe(await token(page, "--at-color-success"));
    }
  });

  for (const theme of ["light", "dark"] as const) {
    test(`field hint warning and success pass 4.5:1 (${theme})`, async ({ page }) => {
      await load(page, "form-field", theme);
      for (const v of ["warning", "success"]) {
        const sel = `.at-field__hint[data-validation="${v}"]`;
        const ratio = await page.locator(sel).first().evaluate((el) => {
          const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
          const lum = ([r, g, b]: number[]) => {
            const f = (x: number) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
          };
          let bg = el as Element | null;
          while (bg && getComputedStyle(bg).backgroundColor.match(/rgba\(.*, 0\)$|transparent/)) bg = bg.parentElement;
          const [a, b] = [lum(rgb(getComputedStyle(el).color)), lum(rgb(getComputedStyle(bg ?? document.body).backgroundColor))].sort((x, y) => y - x);
          return (a + 0.05) / (b + 0.05);
        });
        expect(ratio, `${v} ${theme}`).toBeGreaterThanOrEqual(4.5);
        expect(await style(page, sel, "color"), `${v} ${theme}`).toBe(await token(page, `--at-color-${v}-light-text`));
      }
    });
  }

  test("invalid fieldset has a danger border; disabled fieldset mutes its legend", async ({ page }) => {
    await load(page, "fieldset");
    expect(await style(page, '.at-fieldset[aria-invalid="true"]', "border-top-color")).toBe(await token(page, "--at-color-danger"));
    expect(await style(page, ".at-fieldset[disabled] .at-fieldset__legend", "color")).toBe(await token(page, "--at-color-text-muted"));
  });
});

test.describe("read-only choice controls (JS)", () => {
  const fixture = async (page: Page, html: string) => {
    await load(page, "checkbox", "light", true, "basic.html");
    await page.evaluate((h) => (document.querySelector("main")!.innerHTML = h), html);
  };

  test("a read-only checkbox does not change by click, label click or Space; Tab still reaches it", async ({ page }) => {
    await fixture(page, '<button type="button" id="before">x</button><label class="at-checkbox"><input class="at-checkbox__input" type="checkbox" id="c" aria-readonly="true" checked><span class="at-checkbox__box"></span><span class="at-checkbox__label">Nhận email</span></label>');
    const c = page.locator("#c");
    await c.click({ force: true });
    await page.locator(".at-checkbox__label").click();
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(c).toBeFocused();
    await page.keyboard.press("Space");
    await expect(c).toBeChecked();
  });

  test("arrow keys do not change a read-only radio group", async ({ page }) => {
    await fixture(page, '<fieldset class="at-radio__group" role="radiogroup" aria-readonly="true"><legend class="at-radio__legend">Hướng</legend><label class="at-radio"><input class="at-radio__input" type="radio" name="o" id="r1" checked><span class="at-radio__box"></span><span class="at-radio__label">Ngang</span></label><label class="at-radio"><input class="at-radio__input" type="radio" name="o" id="r2"><span class="at-radio__box"></span><span class="at-radio__label">Dọc</span></label></fieldset>');
    await page.locator("#r1").focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.locator("#r2").click({ force: true });
    await expect(page.locator("#r1")).toBeChecked();
    await expect(page.locator("#r2")).not.toBeChecked();
  });

  test("a read-only slider does not move by drag or keys", async ({ page }) => {
    await fixture(page, '<input class="at-slider" type="range" aria-label="Âm lượng" aria-readonly="true" min="0" max="100" value="50" style="width:300px">');
    const s = page.locator(".at-slider");
    const box = (await s.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2);
    await page.mouse.up();
    await page.mouse.click(box.x + box.width - 5, box.y + box.height / 2);
    await s.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("End");
    await expect(s).toHaveValue("50");
  });
});

test.describe("read-only and invalid choice controls (CSS)", () => {
  const colorToken = (page: Page, name: string) =>
    page.evaluate((n) => {
      const probe = document.createElement("i");
      probe.style.color = `var(${n})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    }, name);
  const ratio = (page: Page, sel: string) =>
    page.locator(sel).first().evaluate((el) => {
      const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
      const lum = ([r, g, b]: number[]) => {
        const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const cs = getComputedStyle(el);
      const [a, b] = [lum(rgb(cs.color)), lum(rgb(cs.backgroundColor))].sort((x, y) => y - x);
      return (a + 0.05) / (b + 0.05);
    });

  for (const theme of ["light", "dark"] as const) {
    for (const [c, ro, normal, disabled] of [
      ["checkbox", '.at-checkbox__input[aria-readonly="true"]:checked + .at-checkbox__box', ".at-checkbox__input:not([aria-readonly]):not(:disabled):checked + .at-checkbox__box", ".at-checkbox__input:disabled + .at-checkbox__box"],
      ["radio", '.at-radio__group[aria-readonly="true"] .at-radio__input:checked + .at-radio__box', ".at-radio__group:not([aria-readonly]) .at-radio__input:not(:disabled):checked + .at-radio__box", ".at-radio__input:disabled + .at-radio__box"],
    ] as const) {
      test(`${c}: read-only keeps the selection, not the disabled look, mark passes 3:1 (${theme})`, async ({ page }) => {
        await load(page, c, theme, false);
        const bg = await style(page, ro, "background-color");
        expect(bg).toBe(await colorToken(page, "--at-color-bg-readonly"));
        expect(bg).not.toBe(await style(page, normal, "background-color"));
        expect(bg).not.toBe(await style(page, disabled, "background-color"));
        expect(await ratio(page, ro)).toBeGreaterThanOrEqual(3);
      });
    }
  }

  test("invalid choice controls have a danger border", async ({ page }) => {
    await load(page, "checkbox", "light", false);
    expect(await style(page, '.at-checkbox__input[aria-invalid="true"] + .at-checkbox__box', "border-top-color")).toBe(await colorToken(page, "--at-color-danger"));
    await load(page, "radio-card", "light", false);
    expect(await style(page, '.at-radio-card__group[aria-invalid="true"] .at-radio-card', "border-top-color")).toBe(await colorToken(page, "--at-color-danger"));
    await load(page, "slider", "light", false);
    expect(await style(page, '.at-slider[aria-invalid="true"]', "accent-color")).toBe(await colorToken(page, "--at-color-danger"));
  });
});

test.describe("multi-select read-only and disabled", () => {
  const token = (page: Page, name: string) =>
    page.evaluate((n) => {
      const probe = document.createElement("i");
      probe.style.color = `var(${n})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    }, name);

  test("read-only has the read-only fill and no remove buttons; disabled looks like a disabled input and opens nothing", async ({ page }) => {
    await load(page, "multi-select", "light", true);
    const ro = page.locator('.at-multiselect:has(.at-multiselect__native[aria-readonly="true"]) .at-multiselect__control');
    const off = page.locator(".at-multiselect:has(.at-multiselect__native:disabled) .at-multiselect__control");
    expect(await ro.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await token(page, "--at-color-bg-readonly"));
    await expect(ro.locator(".at-tag__remove").first()).toBeHidden();
    expect(await off.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await token(page, "--at-color-surface-subtle"));
    await off.click({ force: true });
    await expect(page.locator(".at-multiselect:has(.at-multiselect__native:disabled) .at-multiselect__listbox")).toBeHidden();
    await ro.click();
    await expect(page.locator('.at-multiselect:has(.at-multiselect__native[aria-readonly="true"]) .at-multiselect__listbox')).toBeHidden();
  });
});

test.describe("file-upload states", () => {
  const token = (page: Page, name: string) =>
    page.evaluate((n) => {
      const probe = document.createElement("i");
      probe.style.color = `var(${n})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    }, name);

  test("disabled zone is muted, invalid zone has a danger border, a busy row spins instead of its remove button", async ({ page }) => {
    await load(page, "file-upload", "light", true);
    const off = page.locator(".at-upload:has(.at-upload__input:disabled) .at-upload__zone");
    expect(await off.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await token(page, "--at-color-surface-subtle"));
    expect(await off.evaluate((e) => getComputedStyle(e).cursor)).toBe("not-allowed");
    const bad = page.locator('.at-upload:has(.at-upload__input[aria-invalid="true"]) .at-upload__zone');
    expect(await bad.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(await token(page, "--at-color-danger"));
    const busy = page.locator('.at-upload__file[aria-busy="true"]');
    expect(await busy.evaluate((e) => getComputedStyle(e, "::after").animationName)).not.toBe("none");
    await expect(busy.locator(".at-upload__remove")).toBeHidden();
  });
});

test.describe("loading (aria-busy) on icon-button and search fields", () => {
  test("a busy icon button hides its icon, spins and cannot be pressed again", async ({ page }) => {
    await load(page, "icon-button", "light", false);
    const btn = page.locator('.at-icon-btn[aria-busy="true"]').first();
    await expect(btn.locator(".at-icon")).toBeHidden();
    expect(await btn.evaluate((e) => getComputedStyle(e, "::before").animationName)).not.toBe("none");
    expect(await btn.evaluate((e) => {
      const r = e.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e;
    })).toBe(false);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await btn.evaluate((e) => getComputedStyle(e, "::before").animationDuration)).toBe("2.4s");
  });

  for (const [c, sel] of [
    ["search", ".at-search"],
    ["combobox", ".at-combobox"],
    ["multi-select", ".at-multiselect"],
    ["tags-input", ".at-tags-input"],
  ] as const) {
    test(`${c}: aria-busy on the wrapper shows a spinner`, async ({ page }) => {
      await load(page, c, "light", true);
      const el = page.locator(`${sel}[aria-busy="true"]`).first();
      expect(await el.evaluate((e) => getComputedStyle(e, "::after").animationName)).not.toBe("none");
      if (c === "search") await expect(el.locator(".at-search__clear")).toBeHidden();
    });
  }
});

test.describe("data states", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`table skeleton keeps the height of three real rows (${theme})`, async ({ page }) => {
      await load(page, "table", theme, true);
      // The same table with text in place of each skeleton: what people see once the data arrives.
      const [busy, real] = await page.locator('.at-table[aria-busy="true"]').first().evaluate((t) => {
        const copy = t.cloneNode(true) as HTMLElement;
        copy.removeAttribute("aria-busy");
        copy.querySelectorAll(".at-skeleton").forEach((s) => s.replaceWith("Vincom Bà Triệu"));
        t.after(copy);
        return [t, copy].map((x) => x.querySelector("tbody")!.getBoundingClientRect().height);
      });
      expect(Math.abs(real - busy)).toBeLessThanOrEqual(4);
    });
  }

  for (const theme of ["light", "dark"] as const) {
    test(`stat-strip skeleton keeps the height of the loaded strip (${theme})`, async ({ page }) => {
      await load(page, "stat-strip", theme, true);
      const [busy, real] = await page.locator('.at-stats[aria-busy="true"]').first().evaluate((t) => {
        const copy = t.cloneNode(true) as HTMLElement;
        copy.removeAttribute("aria-busy");
        copy.querySelectorAll(".at-skeleton").forEach((s) => s.replaceWith("1.204"));
        t.after(copy);
        return [t, copy].map((x) => x.getBoundingClientRect().height);
      });
      expect(Math.abs(real - busy)).toBeLessThanOrEqual(4);
    });
  }

  test("at-media data-state draws processing and error like the old modifiers", async ({ page }) => {
    await load(page, "media-thumb", "light", false, "video.html");
    const tok = await page.evaluate(() => {
      const p = document.createElement("i");
      p.style.color = "var(--at-color-danger)";
      document.body.append(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return c;
    });
    expect(await page.locator('.at-media[data-state="error"] .at-media__frame').evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(tok);
    expect(await page.locator('.at-media[data-state="processing"] .at-media__frame').evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe("dashed");
  });
});
