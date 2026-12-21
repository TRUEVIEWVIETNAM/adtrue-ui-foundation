import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "../src/contrast";
import { loadTokens } from "../src/load";

const tokens = loadTokens(join(__dirname, "..", "tokens"));
const byName = new Map(tokens.map((t) => [t.name, t]));
const get = (name: string) => {
  const t = byName.get(name);
  if (!t) throw new Error(`missing token ${name}`);
  return t;
};

const STATUSES = ["success", "warning", "danger", "info"] as const;
/** Mantine-style color axis: every color has a light (tinted) and a filled variant. */
export const COLORS = ["primary", "success", "warning", "danger", "info", "gray"] as const;
const VARIANT_SUFFIXES = ["light", "light-hover", "light-text", "filled", "filled-hover", "on-filled"] as const;
const CONTROL = ["xs", "sm", "md", "lg", "xl"] as const;
const SIZES = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;

export const SEMANTIC_NAMES = [
  "color-bg", "color-surface", "color-surface-subtle", "color-surface-hover", "color-surface-selected", "color-bg-readonly",
  "color-border", "color-border-strong", "color-border-input", "color-focus-ring",
  "color-text", "color-text-muted", "color-text-subtle", "color-text-on-primary", "color-link",
  "color-primary", "color-primary-hover", "color-primary-active",
  "color-sidebar-bg", "color-sidebar-text", "color-sidebar-text-muted", "color-sidebar-active-bg", "color-sidebar-active-text", "color-sidebar-focus-ring", "color-sidebar-accent", "color-backdrop",
  ...STATUSES.map((s) => `color-${s}`),
  ...COLORS.flatMap((c) => VARIANT_SUFFIXES.map((v) => `color-${c}-${v}`)),
  ...Array.from({ length: 8 }, (_, i) => `color-chart-${i + 1}`),
  ...Array.from({ length: 8 }, (_, i) => `color-chart-${i + 1}-on`),
  ...Array.from({ length: 8 }, (_, i) => `color-category-${i + 1}`),
  "color-category-on",
  "font-sans", "font-mono",
  ...SIZES.map((s) => `font-size-${s}`),
  ...SIZES.map((s) => `line-height-${s}`),
  "font-size-table",
  "font-size-display", "line-height-display",
  "font-weight-regular", "font-weight-medium", "font-weight-semibold", "font-weight-bold",
  "space-0", "space-1", "space-2", "space-3", "space-4", "space-5", "space-6", "space-8", "space-10", "space-12", "space-16",
  "radius-xs", "radius-sm", "radius-md", "radius-lg", "radius-xl", "radius-full",
  "shadow-xs", "shadow-sm", "shadow-md", "shadow-lg", "shadow-xl",
  "shadow-control", "shadow-control-filled", "shadow-focus", "shadow-focus-danger",
  ...CONTROL.map((s) => `size-control-${s}`), "size-control-touch", "size-check", "size-switch-width",
  "size-avatar-sm", "size-avatar-md", "size-avatar-lg", "size-icon-sm", "size-icon-md", "size-icon-lg",
  "duration-fast", "duration-normal", "easing-standard",
  "breakpoint-sm", "breakpoint-md", "breakpoint-lg", "breakpoint-xl", "breakpoint-2xl",
  "z-dropdown", "z-sticky", "z-overlay", "z-toast",
  "pattern-hatch",
];

const MODES = ["light", "dark"] as const;
const c = (name: string) => `color-${name}`;

describe("AdTRUE token values", () => {
  it("pinned values", () => {
    expect(get("color-primary").light).toBe("#5b3cc4");
    expect(get("color-sidebar-bg").light).toBe("#1b1440");
    expect(get("color-surface").light).toBe("#ffffff");
    expect(get("radius-sm").light).toBe("6px");
    expect(get("radius-md").light).toBe("8px");
    expect(get("radius-lg").light).toBe("12px");
    expect(get("font-size-md").light).toBe("14px");
    expect(get("font-size-sm").light).toBe("13px");
  });

  it("transient layers (menu, popover, listbox) sit above sticky bars and below overlays (77)", () => {
    const z = (n: string) => Number(get(`z-${n}`).light);
    expect(z("dropdown")).toBeGreaterThan(z("sticky") + 1);
    expect(z("dropdown")).toBeLessThan(z("overlay"));
  });

  it("Mantine scale: control sizes, radius, table font", () => {
    expect(CONTROL.map((s) => get(`size-control-${s}`).light)).toEqual(["28px", "32px", "36px", "44px", "52px"]);
    expect(get("size-control-touch").light).toBe("44px");
    expect(get("size-check").light).toBe("20px");
    expect(get("size-switch-width").light).toBe("36px");
    expect(["sm", "md", "lg"].map((s) => get(`size-avatar-${s}`).light)).toEqual(["24px", "36px", "48px"]);
    expect(["sm", "md", "lg"].map((s) => get(`size-icon-${s}`).light)).toEqual(["16px", "20px", "24px"]);
    expect(["xs", "sm", "md", "lg", "xl", "full"].map((s) => get(`radius-${s}`).light)).toEqual(["4px", "6px", "8px", "12px", "16px", "9999px"]);
    expect(get("font-size-table").light).toBe("14px");
  });

  it("shadows xs–xl differ between light and dark", () => {
    for (const s of ["xs", "sm", "md", "lg", "xl"]) {
      const t = get(`shadow-${s}`);
      expect(t.light, s).toMatch(/rgb\((0 0 0|15 23 42) \/ /);
      expect(t.dark, s).not.toBe(t.light);
    }
  });

  it("Enterprise cool-slate palette and dark tonal ladder", () => {
    expect(get("color-bg").light).toBe("#f3f5f9");
    expect(get("color-text").light).toBe("#0f172a");
    expect(get("color-bg").dark).toBe("#0b0e14");
    expect(get("color-surface").dark).toBe("#131722");
    expect(get("color-surface-subtle").dark).toBe("#1a2030");
    expect(get("color-primary").dark).toBe("#8f77f0");
    expect(get("color-primary-filled").dark).toBe("#8f77f0");
    expect(get("color-focus-ring").dark).toBe("#8f77f0");
    expect(get("color-info-light-hover").dark).toBe("#1b3057");
  });

  it("all semantic names exist", () => {
    const semantic = tokens.filter((t) => t.tier === "semantic").map((t) => t.name).sort();
    expect(semantic).toEqual([...SEMANTIC_NAMES].sort());
  });

  const textPairs: [string, string][] = [
    ["text", "bg"], ["text", "surface"], ["text-muted", "surface"], ["link", "surface"],
    ["text-muted", "bg"], ["text-muted", "surface-subtle"], ["text-muted", "surface-hover"], ["text-muted", "surface-selected"],
    ["text", "surface-hover"], ["text", "surface-selected"],
    ["text", "bg-readonly"], ["text-muted", "bg-readonly"],
    ["text-on-primary", "primary"], ["text-on-primary", "primary-hover"], ["text-on-primary", "danger"],
    ...COLORS.flatMap((col): [string, string][] => [
      [`${col}-light-text`, `${col}-light`],
      [`${col}-light-text`, `${col}-light-hover`],
      [`${col}-on-filled`, `${col}-filled`],
      [`${col}-on-filled`, `${col}-filled-hover`],
    ]),
    ["sidebar-text", "sidebar-bg"], ["sidebar-active-text", "sidebar-active-bg"],
    // Auth brand panel: lavender accent and panel text on the navy and on its decorative circles.
    ["sidebar-focus-ring", "sidebar-bg"], ["sidebar-focus-ring", "sidebar-active-bg"], ["sidebar-text", "sidebar-active-bg"],
  ];
  for (const mode of MODES) {
    for (const [fg, bg] of textPairs) {
      it(`AA text contrast ${mode}: ${fg} on ${bg}`, () => {
        expect(contrastRatio(get(c(fg))[mode], get(c(bg))[mode])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  const graphicPairs: [string, string][] = [
    ["focus-ring", "surface"], ["border-strong", "surface"],
    ["sidebar-focus-ring", "sidebar-bg"], ["sidebar-accent", "sidebar-active-bg"],
    ...Array.from({ length: 8 }, (_, i): [string, string] => [`chart-${i + 1}`, "surface"]),
  ];
  for (const mode of MODES) {
    for (const [fg, bg] of graphicPairs) {
      it(`AA non-text contrast ${mode}: ${fg} on ${bg}`, () => {
        expect(contrastRatio(get(c(fg))[mode], get(c(bg))[mode])).toBeGreaterThanOrEqual(3);
      });
    }
  }

  it("chart palette B (2026-12-04)", () => {
    const light = ["#5b3cc4", "#3b82f6", "#0891b2", "#059669", "#d97706", "#e11d48", "#c026d3", "#64748b"];
    const dark = ["#a48bff", "#60a5fa", "#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#e879f9", "#94a3b8"];
    light.forEach((v, i) => expect(get(`color-chart-${i + 1}`).light).toBe(v));
    dark.forEach((v, i) => expect(get(`color-chart-${i + 1}`).dark).toBe(v));
  });

  it("chart-N-on reaches 4.5:1 on chart-N in light and dark", () => {
    for (let n = 1; n <= 8; n++) {
      for (const m of MODES) {
        const ratio = contrastRatio(get(`color-chart-${n}-on`)[m], get(`color-chart-${n}`)[m]);
        expect(ratio, `chart-${n} ${m}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("chart-N-on is white or neutral-950", () => {
    for (let n = 1; n <= 8; n++) {
      for (const m of MODES) expect(["#ffffff", "#0b0e14"], `chart-${n}-on ${m}`).toContain(get(`color-chart-${n}-on`)[m]);
    }
  });

  it("font-size display is 40px, line-height 1.2 (61)", () => {
    expect(get("font-size-display").light).toBe("40px");
    expect(Number(get("line-height-display").light)).toBe(1.2);
  });

  const CATEGORY = ["#5b3cc4", "#1d4ed8", "#0e7490", "#047857", "#b45309", "#be123c", "#a21caf", "#475569"];
  it("category colours are fixed: the same in light and dark (42)", () => {
    CATEGORY.forEach((hex, i) => {
      expect(get(`color-category-${i + 1}`).light).toBe(hex);
      expect(get(`color-category-${i + 1}`).dark).toBe(hex);
    });
  });

  it("category-on is white in both schemes and reaches 4.5:1 on every category colour (42)", () => {
    for (const m of MODES) {
      expect(get("color-category-on")[m]).toBe("#ffffff");
      for (let n = 1; n <= 8; n++) expect(contrastRatio("#ffffff", get(`color-category-${n}`)[m]), `category-${n} ${m}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("border-input is Mantine-light (below 3:1 by design, 2026-12-02)", () => {
    expect(get("color-border-input").light).toBe("#cbd5e1");
    expect(get("color-border-input").dark).toBe("#334155");
  });

  it("backdrop is a translucent black", () => {
    expect(get("color-backdrop").light).toBe("rgb(0 0 0 / 0.4)");
    expect(get("color-backdrop").dark).toBe("rgb(0 0 0 / 0.6)");
  });

  it("pattern-hatch is an inline SVG for masks, the same in both modes, with no URL in clear (D2)", () => {
    const t = get("pattern-hatch");
    expect(t.type).toBe("image");
    expect(t.light).toMatch(/^url\("data:image\/svg\+xml,%3Csvg/);
    expect(t.light).not.toMatch(/https?:\/\//);
    expect(t.dark).toBe(t.light);
  });

  it("spacing is multiple of 4", () => {
    for (const t of tokens.filter((t) => t.name.startsWith("space-"))) {
      expect(parseFloat(t.light) % 4, t.name).toBe(0);
    }
  });

  it("vietnamese line height", () => {
    expect(parseFloat(get("line-height-sm").light)).toBeGreaterThanOrEqual(1.4);
    expect(parseFloat(get("line-height-md").light)).toBeGreaterThanOrEqual(1.4);
  });

  it("font stack includes Japanese fallback", () => {
    const sans = get("font-sans").light;
    for (const f of ["Inter", '"Hiragino Sans"', '"Yu Gothic"', '"Noto Sans JP"']) expect(sans).toContain(f);
  });

  it("placeholder text is not text-subtle", () => {
    expect(get("color-text-subtle").usage).not.toMatch(/placeholder/i);
    expect(get("color-border").usage).not.toMatch(/input/i);
  });

  it("bg-readonly differs from disabled, surface and page background in both modes", () => {
    for (const m of ["light", "dark"] as const)
      for (const other of ["color-surface-subtle", "color-surface", "color-bg"])
        expect(get("color-bg-readonly")[m], `${m} vs ${other}`).not.toBe(get(other)[m]);
  });

  it("every semantic color has usage", () => {
    for (const t of tokens.filter((t) => t.tier === "semantic" && t.type === "color")) {
      expect(t.usage?.trim(), t.name).toBeTruthy();
    }
  });
});
