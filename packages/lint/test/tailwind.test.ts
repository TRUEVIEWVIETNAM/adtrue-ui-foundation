import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";
import { tailwindFindings } from "../src/tailwind";

const find = (html: string, file = "x.html") => tailwindFindings(file, html);
const one = (cls: string) => {
  const f = find(`<p class="${cls}">x</p>`);
  expect(f.map((x) => x.ruleId), cls).toEqual(["AT-MIGRATE-02"]);
  return f[0];
};

describe("AT-MIGRATE-02: Tailwind utilities the AdTRUE theme does not provide", () => {
  it("default palette colors are reported with the semantic token", () => {
    expect(one("text-gray-500").fix).toContain("text-text-muted");
    expect(one("text-gray-800").fix).toContain("text-text");
    expect(one("border-gray-200").fix).toContain("border-border");
    expect(one("bg-white").fix).toContain("bg-surface");
  });
  it("TailAdmin names are reported with the AdTRUE token", () => {
    expect(one("bg-brand-500").fix).toContain("bg-primary");
    expect(one("bg-brand-50").fix).toContain("bg-primary-light");
    expect(one("bg-error-50").fix).toContain("bg-danger-light");
    expect(one("text-success-600").fix).toContain("text-success");
  });
  it("dark: variants are reported as unneeded (tokens follow dark mode)", () => {
    expect(one("dark:border-gray-800").fix).toMatch(/dark:/);
  });
  it("sizes, radii, shadows and fonts the theme does not have are reported", () => {
    for (const c of ["text-theme-sm", "shadow-theme-xs", "rounded-2xl", "rounded-t-3xl", "font-outfit"]) one(c);
  });
  it("valid utilities are not reported", () => {
    expect(find('<div class="bg-primary text-text-muted rounded-md text-sm shadow-sm text-center bg-transparent text-current border-2 ring-2 rounded-full rounded-none shadow-none font-semibold font-sans hover:bg-primary-hover bg-primary/50 dark:bg-surface w-[37px] text-[13px] px-4 md:grid-cols-3 text-wrap text-left">x</div>')).toEqual([]);
  });
  it("class lists in cn() / clsx() are scanned, with the right line", () => {
    const f = find('const a = 1;\nconst c = cn("px-4", isOn && "text-gray-500");\n', "x.tsx");
    expect(f.map((x) => [x.ruleId, x.line])).toEqual([["AT-MIGRATE-02", 2]]);
  });
  it("className in JSX is scanned", () => {
    expect(find('<div className="bg-gray-100">x</div>', "x.tsx").map((x) => x.ruleId)).toEqual(["AT-MIGRATE-02"]);
  });
  it("the default check (without --migrate) does not report it", () => {
    expect(scanFile("x.html", '<p class="text-gray-500">x</p>').map((x) => x.ruleId)).not.toContain("AT-MIGRATE-02");
  });
  it("common Tailwind / TailAdmin sizes get the AdTRUE size", () => {
    expect(one("font-normal").fix).toContain('"font-regular"');
    expect(one("text-base").fix).toContain('"text-md"');
    expect(one("text-theme-sm").fix).toContain('"text-sm"');
    expect(one("shadow-theme-xs").fix).toContain('"shadow-xs"');
    expect(one("rounded-2xl").fix).toContain('"rounded-xl"');
  });
});

describe("AT-MIGRATE-02 outside the AdTRUE Tailwind theme: suggestions as CSS tokens (G2)", () => {
  const ctx = { tailwind: true, adtrueTailwind: false, projectUtilities: [] };
  const fix = (cls: string) => {
    const f = tailwindFindings("x.html", `<p class="${cls}">x</p>`, ctx);
    expect(f.map((x) => x.ruleId), cls).toEqual(["AT-MIGRATE-02"]);
    return f[0].fix;
  };
  it("colours become token declarations", () => {
    expect(fix("text-gray-500")).toContain("color: var(--at-color-text-muted)");
    expect(fix("bg-brand-50")).toContain("background-color: var(--at-color-primary-light)");
    expect(fix("border-gray-200")).toContain("border-color: var(--at-color-border)");
  });
  it("sizes become token declarations", () => {
    expect(fix("text-base")).toContain("font-size: var(--at-font-size-md)");
    expect(fix("rounded-2xl")).toContain("border-radius: var(--at-radius-xl)");
    expect(fix("shadow-theme-xs")).toContain("box-shadow: var(--at-shadow-xs)");
    expect(fix("font-normal")).toContain("font-weight: var(--at-font-weight-regular)");
  });
  it("does not claim the class is unstyled when the project has its own Tailwind theme", () => {
    const f = tailwindFindings("x.html", '<p class="text-gray-500">x</p>', ctx);
    expect(f[0].message).not.toContain("has no style");
    expect(f[0].message).toContain("not an AdTRUE token");
  });
  it("mentions the AdTRUE component as the first choice", () => {
    expect(fix("text-gray-500")).toMatch(/component/);
  });
  it("on the AdTRUE theme the utility form stays", () => {
    const f = tailwindFindings("x.html", '<p class="text-gray-500">x</p>', { ...ctx, adtrueTailwind: true });
    expect(f[0].fix).toContain('"text-text-muted"');
  });
});
