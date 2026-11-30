import { legacyFindings } from "../src/migrate";
import { describe, expect, it } from "vitest";
import { rules } from "../src/rules";
import { scanFile } from "../src/scan";

const ids = (path: string, content: string) => scanFile(path, content).map((f) => f.ruleId);

describe("lint rules", () => {
  it("hex in css", () => {
    const f = scanFile("a.css", ".x{color:#fff}");
    expect(f.map((x) => x.ruleId)).toContain("AT-COLOR-01");
    expect(f.find((x) => x.ruleId === "AT-COLOR-01")!.line).toBe(1);
  });

  it("reports correct line and column", () => {
    const f = scanFile("a.css", ".a {\n  color: var(--at-color-text);\n  background: #fff;\n}").find((x) => x.ruleId === "AT-COLOR-01")!;
    expect(f.line).toBe(3);
    expect(f.column).toBe(3);
  });

  it("hex in var fallback", () => {
    expect(ids("a.css", ".x{color: var(--at-color-text, #111)}")).toContain("AT-COLOR-01");
  });

  it("rgb and oklch literals", () => {
    expect(ids("a.css", ".x{color: rgb(0 0 0)}")).toContain("AT-COLOR-01");
    expect(ids("a.css", ".x{color: oklch(0.5 0.1 280)}")).toContain("AT-COLOR-01");
  });

  it("anchor href not a color", () => {
    expect(ids("a.html", '<a href="#top">x</a>')).toEqual([]);
  });

  it("hex in css comment ignored", () => {
    expect(ids("a.css", "/* #fff */ .x{color:var(--at-color-text)}")).toEqual([]);
  });

  it("hex in html comment ignored", () => {
    expect(ids("a.html", "<!-- #fff --><p>x</p>")).toEqual([]);
  });

  it("inline style custom property allowed", () => {
    expect(ids("a.html", '<div style="--at-progress: 40%"></div>')).toEqual([]);
  });

  it("inline style property flagged", () => {
    expect(ids("a.html", '<div style="width:40%"></div>')).toEqual(["AT-STYLE-01"]);
  });

  it("jsx style object", () => {
    const found = ids("a.tsx", 'const A = () => <div style={{ color: "#fff" }} />;');
    expect(found).toContain("AT-COLOR-01");
    expect(found).toContain("AT-STYLE-01");
  });

  it("tailwind arbitrary color", () => {
    expect(ids("a.tsx", '<div className="bg-[#5b3cc4] p-4" />')).toContain("AT-COLOR-02");
  });

  it("tailwind arbitrary color inside expressions", () => {
    expect(ids("a.tsx", '<div className={cn("p-4", "bg-[#f00]")} />')).toContain("AT-COLOR-02");
    expect(ids("a.tsx", "<div className={`bg-[#f00] ${x}`} />")).toContain("AT-COLOR-02");
    expect(ids("a.tsx", '<div className="[color:#fff]" />')).toContain("AT-COLOR-02");
  });

  it("named colors", () => {
    expect(ids("a.css", ".x{color: red}")).toContain("AT-COLOR-01");
    expect(ids("a.css", ".x{background: white}")).toContain("AT-COLOR-01");
    expect(ids("a.css", ".x{border: 1px solid black}")).toContain("AT-COLOR-01");
    expect(ids("a.css", ".x{color: currentColor; background: transparent; border-color: inherit}")).toEqual([]);
    expect(ids("a.css", ".x{content: 'red'}")).toEqual([]);
  });

  it("gradients", () => {
    expect(ids("a.css", ".x{background: linear-gradient(var(--at-color-primary), var(--at-color-surface))}")).toContain("AT-COLOR-04");
    expect(ids("a.css", ".x{background-image: radial-gradient(circle, var(--at-color-bg), var(--at-color-surface))}")).toContain("AT-COLOR-04");
  });

  it("custom property with a color literal", () => {
    expect(ids("a.css", ".x{--brand: #ff0000; color: var(--brand)}")).toContain("AT-COLOR-01");
    expect(ids("a.html", '<div style="--at-progress: 40%"></div>')).toEqual([]);
  });

  it("font shorthand", () => {
    const found = ids("a.css", ".x{font: 14px/1.2 Montserrat}");
    expect(found).toContain("AT-TYPE-01");
    expect(found).toContain("AT-TYPE-02");
    expect(ids("a.css", ".x{font: inherit}")).toEqual([]);
  });

  it("primitive var", () => {
    expect(ids("a.css", ".x{color: var(--at-color-violet-600)}")).toContain("AT-COLOR-03");
  });

  it("font family and size", () => {
    expect(ids("a.css", ".x{font-family: Arial}")).toContain("AT-TYPE-01");
    expect(ids("a.css", ".x{font-size: 14px}")).toContain("AT-TYPE-02");
    expect(ids("a.css", ".x{font-family: var(--at-font-sans); font-size: var(--at-font-size-md)}")).toEqual([]);
  });

  it("font-face declaration allowed", () => {
    expect(ids("a.css", '@font-face { font-family: "Inter"; src: url("./fonts/inter.woff2"); }')).toEqual([]);
  });

  it("space zero ok", () => {
    expect(ids("a.css", ".x{margin:0}")).toEqual([]);
    expect(ids("a.css", ".x{margin:0 auto}")).toEqual([]);
    expect(ids("a.css", ".x{padding:12px}")).toContain("AT-SPACE-01");
    expect(ids("a.css", ".x{gap: var(--at-space-2)}")).toEqual([]);
  });

  it("radius warns", () => {
    const f = scanFile("a.css", ".x{border-radius: 4px}");
    expect(f.map((x) => [x.ruleId, x.level])).toEqual([["AT-RADIUS-01", "warn"]]);
    expect(ids("a.css", ".x{border-radius: 50%}")).toEqual([]);
  });

  it("google fonts", () => {
    expect(ids("a.html", '<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet">')).toContain("AT-FONT-01");
    expect(ids("a.css", '@import url("https://fonts.googleapis.com/css2?family=Inter");')).toContain("AT-FONT-01");
  });

  it("every rule has good/bad/fix", () => {
    for (const r of rules) {
      expect(r.good && r.bad && r.fix && r.statement, r.id).toBeTruthy();
      expect(r.statement, r.id).toMatch(/\b(MUST|MUST NOT|SHOULD)\b/);
      const ext = r.exampleFile ?? "x.css";
      const scan = r.mode === "migrate" ? (f: string, t: string) => legacyFindings(f, t).map((x) => x.ruleId) : ids;
      expect(scan(ext, r.bad), `${r.id} bad`).toContain(r.id);
      expect(scan(ext, r.good).filter((id) => id === r.id), `${r.id} good`).toEqual([]);
    }
  });
});
