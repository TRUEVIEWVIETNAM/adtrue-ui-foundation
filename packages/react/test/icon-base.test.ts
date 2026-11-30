import { buildSync } from "esbuild";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

/** Bundle Icon.tsx like an app bundler would (no `process` in the browser), optionally defining ADTRUE_UI_BASE. */
function load(define?: string): { DEFAULT_SPRITE_URL: string; ADTRUE_UI_BASE: string } {
  const out = buildSync({
    entryPoints: [join(__dirname, "..", "..", "icons", "src", "Icon.tsx")],
    bundle: true,
    write: false,
    format: "iife",
    globalName: "M",
    jsx: "automatic",
    external: ["react", "react/jsx-runtime"],
    define: define ? { "process.env.ADTRUE_UI_BASE": JSON.stringify(define) } : {},
  });
  const ctx: Record<string, unknown> = { require: () => ({ jsx: () => null }) };
  runInNewContext(out.outputFiles[0].text, ctx);
  return ctx.M as { DEFAULT_SPRITE_URL: string; ADTRUE_UI_BASE: string };
}

describe("ADTRUE_UI_BASE", () => {
  it("defaults to /adtrue-ui in a browser without process", () => {
    expect(load().DEFAULT_SPRITE_URL).toBe("/adtrue-ui/icons/sprite.svg");
  });

  it("follows a bundler define even without a process polyfill", () => {
    const m = load("/ui/adtrue-ui");
    expect(m.ADTRUE_UI_BASE).toBe("/ui/adtrue-ui");
    expect(m.DEFAULT_SPRITE_URL).toBe("/ui/adtrue-ui/icons/sprite.svg");
  });
});
