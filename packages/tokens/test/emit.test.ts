import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { emitCss } from "../src/emit-css";
import { emitJson } from "../src/emit-json";
import { emitTailwind } from "../src/emit-tailwind";
import { emitTs } from "../src/emit-ts";
import { loadTokens } from "../src/load";

const tokens = loadTokens(join(__dirname, "..", "tokens"));

describe("emitters", () => {
  const css = emitCss(tokens);

  it("css has light and dark blocks", () => {
    expect(css).toContain("@layer at.tokens");
    const start = css.indexOf('[data-theme="light"] {');
    const root = css.slice(start, css.indexOf("}", start));
    expect(root).toContain("--at-color-primary: #5b3cc4;");
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain(':root:not([data-theme="light"])');
    expect(css).toMatch(/^\s+\[data-theme="dark"\] \{/m);
    expect(css).toMatch(/:root,\s*\[data-theme="light"\] \{/);
  });

  it("css excludes primitives", () => {
    expect(css).not.toContain("--at-color-violet-");
    expect(css).not.toContain("--at-color-neutral-");
  });

  it("tailwind maps to css vars", () => {
    const tw = emitTailwind(tokens);
    expect(tw).toContain("@theme inline");
    expect(tw).toContain("--color-primary: var(--at-color-primary);");
    expect(tw).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });

  it("json has cssVar and usage", () => {
    const json = JSON.parse(emitJson(tokens));
    expect(json["color-primary"].cssVar).toBe("--at-color-primary");
    expect(json["color-primary"].usage).toBeTruthy();
    expect(json["color-violet-600"].tier).toBe("primitive");
  });

  it("primitives have no cssVar (they are not emitted)", () => {
    const json = JSON.parse(emitJson(tokens));
    expect(json["color-violet-600"].cssVar).toBeUndefined();
  });

  it("css disables motion for reduced-motion users", () => {
    const block = css.slice(css.indexOf("prefers-reduced-motion"));
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(block).toContain("--at-duration-fast: 0ms;");
    expect(block).toContain("--at-duration-normal: 0ms;");
  });

  it("tailwind theme resets default palettes and loads tokens", () => {
    const tw = emitTailwind(tokens);
    expect(tw).toMatch(/^@import "\.\/tokens\.css";/m);
    const theme = tw.slice(tw.indexOf("@theme inline"));
    expect(theme.indexOf("--color-*: initial;")).toBeGreaterThan(-1);
    expect(theme.indexOf("--color-*: initial;")).toBeLessThan(theme.indexOf("--color-primary:"));
    for (const ns of ["--radius-*: initial;", "--shadow-*: initial;", "--text-*: initial;"]) expect(theme).toContain(ns);
  });

  it("ts exports names", () => {
    const ts = emitTs(tokens);
    expect(ts).toContain("export type TokenName =");
    expect(ts).toContain('"color-primary"');
  });
});

describe("tailwind-theme.json (names the AdTRUE Tailwind theme provides)", () => {
  it("matches the keys emitTailwind writes", async () => {
    const { emitTailwind, emitTailwindTheme } = await import("../src/emit-tailwind");
    const { loadTokens } = await import("../src/load");
    const toks = loadTokens(join(__dirname, "..", "tokens"));
    const css = emitTailwind(toks);
    const theme = emitTailwindTheme(toks);
    const keys = (re: RegExp) => [...css.matchAll(re)].map((m) => m[1]).sort();
    expect([...theme.colors].sort()).toEqual(keys(/--color-([a-z0-9-]+):/g));
    expect([...theme.text].sort()).toEqual(keys(/--text-([a-z0-9]+):/g));
    expect([...theme.radius].sort()).toEqual(keys(/--radius-([a-z0-9]+):/g));
    expect([...theme.shadow].sort()).toEqual(keys(/--shadow-([a-z0-9-]+):/g));
    expect(theme.font).toEqual(expect.arrayContaining(["sans", "mono", "semibold"]));
    expect(theme.colors).toContain("text-muted");
    expect(theme.colors).not.toContain("gray-500");
  });
});
