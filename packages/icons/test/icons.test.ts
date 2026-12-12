import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildSprite } from "../scripts/sprite";

const require = createRequire(import.meta.url);
const source = dirname(require.resolve("@tabler/icons/outline/x.svg"));
const names: string[] = JSON.parse(readFileSync(join(__dirname, "..", "icons.json"), "utf8"));

describe("icon sprite (Tabler Icons outline)", () => {
  const sprite = buildSprite(names, source);

  it("sprite has every listed icon", () => {
    for (const n of names) expect(sprite.match(new RegExp(`<symbol id="at-icon-${n}"`, "g")), n).toHaveLength(1);
  });

  it("sprite has no external refs", () => {
    expect(sprite).not.toMatch(/(href|src)=["']https?:/);
    expect(sprite).not.toMatch(/url\(\s*["']?https?:/);
  });

  it("sprite symbols are Tabler outline glyphs at stroke 1.5", () => {
    for (const m of sprite.matchAll(/<symbol [^>]*>/g)) {
      expect(m[0]).toContain('viewBox="0 0 24 24"');
      expect(m[0]).toContain('fill="none"');
      expect(m[0]).toContain('stroke="currentColor"');
      expect(m[0]).toContain('stroke-width="1.5"');
    }
  });

  it("every icon in icons.json exists in @tabler/icons", () => {
    for (const n of names) expect(existsSync(join(source, `${n}.svg`)), n).toBe(true);
  });

  it("unknown icon name fails build", () => {
    expect(() => buildSprite(["not-a-real-icon"], source)).toThrow("not-a-real-icon");
  });
});

describe("icons as CSS (C7)", async () => {
  const { buildIconsCss } = await import("../scripts/sprite");
  const css = buildIconsCss(names, source);

  it("no sprite name collides with a variable adtrue.css owns (--at-icon-size, --at-icon-btn-*) (review)", () => {
    const src = join(__dirname, "..", "..", "css", "src");
    const own = new Set<string>();
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory()) walk(join(dir, e.name));
        else if (e.name.endsWith(".css")) for (const m of readFileSync(join(dir, e.name), "utf8").replace(/\/\*[^]*?\*\//g, "").matchAll(/--at-icon-[\w-]+/g)) own.add(m[0]);
      }
    };
    walk(src);
    expect(own.has("--at-icon-size")).toBe(true);
    expect(names.filter((n) => own.has(`--at-icon-${n}`))).toEqual([]);
  });

  it("one --at-icon-<name> data URI per sprite icon", () => {
    for (const n of names) expect(css.match(new RegExp(`--at-icon-${n}: url\\("data:image/svg\\+xml,`, "g")), n).toHaveLength(1);
  });

  it("no external URL, not even the SVG namespace in clear", () => {
    expect(css).not.toMatch(/https?:\/\//);
  });

  it("holds only variables (the .at-icon-mask class lives in adtrue.css)", () => {
    expect(css).not.toMatch(/\.at-icon-mask\s*\{/);
  });

  it("names the Tabler license", () => {
    expect(css.startsWith("/*!")).toBe(true);
    expect(css).toContain("Tabler Icons");
  });
});
