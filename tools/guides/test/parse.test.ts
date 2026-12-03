import { describe, expect, it } from "vitest";
import { parseGuideMarkdown } from "../src/parse";

describe("parseGuideMarkdown", () => {
  it("splits on level-2 headings by the locale's title and collects example markers", () => {
    const s = parseGuideMarkdown("## Mục đích\n\nA\n\n## Quy tắc\n\n<!-- example: two-primary -->\n", "vi", "x/vi.md");
    expect(s.map((x) => x.key)).toEqual(["intent", "rules"]);
    expect(s[0].body).toBe("A");
    expect(s[1].examples).toEqual(["two-primary"]);
  });
  it("reads English titles in en", () => {
    expect(parseGuideMarkdown("## Do and don't\n\nx\n", "en", "x/en.md")[0].key).toBe("do-dont");
  });
  it("rejects an unknown heading with file and line", () => {
    expect(() => parseGuideMarkdown("## Mục đích\n\nA\n\n## Quy Tắc\n", "vi", "x/vi.md")).toThrow('x/vi.md:5: unknown section "Quy Tắc"');
  });
  it("rejects an English title in the vi file", () => {
    expect(() => parseGuideMarkdown("## Intent\n", "vi", "x/vi.md")).toThrow('x/vi.md:1: unknown section "Intent"');
  });
  it("rejects text before the first heading", () => {
    expect(() => parseGuideMarkdown("Hello\n\n## Mục đích\n", "vi", "x/vi.md")).toThrow("x/vi.md:1: text before the first section");
  });
  it("rejects a level-1 heading (the generator writes the title)", () => {
    expect(() => parseGuideMarkdown("# Title\n\n## Mục đích\n", "vi", "x/vi.md")).toThrow("x/vi.md:1: level-1 heading");
  });
  it("rejects a repeated section", () => {
    expect(() => parseGuideMarkdown("## Mục đích\n\n## Mục đích\n", "vi", "x/vi.md")).toThrow('x/vi.md:3: section "Mục đích" repeated');
  });
});
