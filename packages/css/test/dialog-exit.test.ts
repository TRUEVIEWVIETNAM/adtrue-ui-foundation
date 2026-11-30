import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const src = (c: string) => readFileSync(join(__dirname, "..", "src", "components", c, `${c}.css`), "utf8");
/** Remove `@supports (overlay: auto) { ... }` blocks (balanced braces). */
function withoutOverlaySupports(css: string): string {
  let out = css;
  for (let i = out.indexOf("@supports (overlay: auto)"); i !== -1; i = out.indexOf("@supports (overlay: auto)")) {
    let depth = 0, j = out.indexOf("{", i);
    for (; j < out.length; j++) {
      if (out[j] === "{") depth++;
      else if (out[j] === "}" && --depth === 0) break;
    }
    out = out.slice(0, i) + out.slice(j + 1);
  }
  return out;
}

describe("dialog/drawer exit transition", () => {
  for (const c of ["dialog", "drawer"]) {
    it(`${c}: keeps the element shown while closing only where the overlay transition exists`, () => {
      // Without `overlay`, close() leaves the top layer at once: holding `display` would show it out of place.
      expect(src(c)).toContain("@supports (overlay: auto)");
      expect(withoutOverlaySupports(src(c))).not.toMatch(/allow-discrete/);
    });
  }
  it("dialog: modal geometry sets its own inset (no reliance on UA top-layer rules)", () => {
    const block = src("dialog").match(/\.at-dialog:not\(\[open\]:not\(:modal\)\) \{([^}]*)\}/)![1];
    expect(block).toMatch(/inset:\s*0;/);
  });
});
