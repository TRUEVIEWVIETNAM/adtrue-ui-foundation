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
