import { describe, expect, it } from "vitest";
import { legacyFindings } from "../src/migrate";
import { markupOf, scanFile } from "../src/scan";

const ids = (file: string, text: string) => scanFile(file, text).map((f) => [f.ruleId, f.line, f.column]);

describe("HTML in template literals of .ts / .js (Transcoder feedback #1)", () => {
  it("a template literal with HTML is checked, at the right line and column", () => {
    const src = 'import x from "y";\nexport const page = () => `\n  <button class="at-btn at-btn--danger">Xoá</button>`;\n';
    expect(ids("page.ts", src)).toEqual([["AT-VARIANT-01", 3, expect.any(Number)]]);
    const col = scanFile("page.ts", src)[0].column;
    expect(src.split("\n")[2].slice(col - 1).startsWith('<button') || src.split("\n")[2].slice(col - 1).includes("at-btn")).toBe(true);
  });
  it("nested templates inside ${...} (list rendering) are checked too", () => {
    const src = "const list = (xs: string[]) => `<ul class=\"at-list\">${xs.map((x) => `<li class=\"at-lst\">${x}</li>`).join(\"\")}</ul>`;\n";
    expect(scanFile("list.js", src).map((f) => f.ruleId)).toEqual(["AT-CLASS-01"]);
  });
  it("code inside ${...}, plain strings and comments are not checked", () => {
    const src = [
      "// `<div class=\"at-nope\">`",
      "/* `<div class=\"at-nope\">` */",
      "const a = '<div class=\"at-nope\">';",
      'const b = `<p class="at-card">${pick("at-nope")}</p>`;',
      "const c = `color: #ff0000; margin: 13px`;",
    ].join("\n");
    expect(scanFile("x.ts", src)).toEqual([]);
  });
  it("markupOf keeps template text, blanks the rest, keeps line breaks", () => {
    const src = "const a = 1;\nconst t = `<b>${a}</b>`;\n";
    const m = markupOf("x.ts", src);
    expect(m.length).toBe(src.length);
    expect(m.split("\n").length).toBe(src.split("\n").length);
    expect(m).toContain("<b>");
    expect(m).not.toContain("const");
    expect(m).not.toContain("${a}");
  });
  it("--migrate sees legacy classes in templates", () => {
    const src = 'export const btn = `<a class="btn btn-primary" href="/jobs/new">Gửi job</a>`;\n';
    expect(legacyFindings("jobs.ts", markupOf("jobs.ts", src)).map((f) => f.ruleId)).toContain("AT-MIGRATE-01");
  });
  it("type declarations and minified files are not markup", () => {
    expect(markupOf("x.d.ts", "declare const t: `<b>`;")).toBe("");
    expect(markupOf("x.min.js", "var t=`<b class=\"at-nope\">`;")).toBe("");
  });
});
