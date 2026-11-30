import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildSprite } from "../scripts/sprite";

const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve("@material-symbols/svg-400/package.json")), "outlined");
const names: string[] = JSON.parse(readFileSync(join(__dirname, "..", "icons.json"), "utf8"));

describe("icon sprite", () => {
  const sprite = buildSprite(names, source);

  it("sprite has every listed icon", () => {
    for (const n of names) {
      expect(sprite.match(new RegExp(`<symbol id="at-icon-${n}"`, "g")), n).toHaveLength(1);
    }
  });

  it("sprite has no external refs", () => {
    expect(sprite).not.toMatch(/(href|src)=["']https?:/);
    expect(sprite).not.toMatch(/url\(\s*["']?https?:/);
  });

  it("symbols use the Material Symbols viewBox", () => {
    expect(sprite).toContain('viewBox="0 -960 960 960"');
  });

  it("unknown icon name fails build", () => {
    expect(() => buildSprite(["not_a_real_icon"], source)).toThrow("not_a_real_icon");
  });
});
