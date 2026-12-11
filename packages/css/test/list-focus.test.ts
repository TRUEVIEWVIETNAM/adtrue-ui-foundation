import { readFileSync } from "node:fs";
import { join } from "node:path";
import postcss, { type AtRule, type Rule } from "postcss";
import { describe, expect, it } from "vitest";

const css = postcss.parse(readFileSync(join(__dirname, "../src/components/list/list.css"), "utf8"));

describe("list: linked rows", () => {
  it("the link drops its own focus ring only where :has() draws the ring on the row", () => {
    const hides: Rule[] = [];
    css.walkRules((r) => {
      if (r.selector.includes(".at-list__body[href]:focus-visible") && !r.selector.includes(":has(")) {
        r.walkDecls("outline", (d) => {
          if (d.value === "none") hides.push(r);
        });
      }
    });
    expect(hides.length).toBe(1);
    const parent = hides[0].parent as AtRule;
    expect(parent.type).toBe("atrule");
    expect(parent.name).toBe("supports");
    expect(parent.params).toMatch(/selector\(:has\(/);
  });
});
