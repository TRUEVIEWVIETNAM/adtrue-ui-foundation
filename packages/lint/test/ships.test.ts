import { describe, expect, it } from "vitest";
import { ruleById } from "../src/rules";
import { scanFile } from "../src/scan";

const font01 = (file: string, text: string) => scanFile(file, text).filter((f) => f.ruleId === "AT-FONT-01");

describe("AT-FONT-01: use what AdTRUE UI ships, load from outside only what it does not have", () => {
  it("reports loading something AdTRUE UI already ships, with what to use instead", () => {
    const cases: [string, string][] = [
      ['<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet">', "adtrue.css"],
      ['<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">', "Tabler"],
      ['<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined">', "Tabler"],
      ['<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">', "adtrue.css"],
      ['<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>', "adtrue.js"],
      ['<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/core@1.0.0/dist/css/tabler.min.css">', "adtrue.css"],
      ['<script src="https://cdn.jsdelivr.net/npm/flatpickr"></script>', "adtrue.js"],
      ['<script src="https://unpkg.com/tippy.js@6"></script>', "adtrue.js"],
      ['<script src="https://cdn.jsdelivr.net/npm/chart.js@4"></script>', "adtrue-chart.js"],
      ['<script src="/vendor/select2/select2.min.js"></script>', "adtrue.js"],
    ];
    for (const [html, use] of cases) {
      const f = font01("x.html", html);
      expect(f.length, html).toBe(1);
      expect(f[0].fix, html).toContain(use);
    }
  });
  it("does not report libraries AdTRUE UI does not have (the project decides)", () => {
    for (const html of [
      '<script src="https://cdn.jsdelivr.net/npm/hls.js@1"></script>',
      '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>',
      '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">',
      '<script src="/adtrue-ui/adtrue.js" defer></script>',
      '<script src="/adtrue-ui/adtrue-chart.js" defer></script>',
    ]) expect(font01("x.html", html), html).toEqual([]);
  });
  it("covers @import in CSS and template literals in .ts", () => {
    expect(font01("a.css", '@import url("https://cdn.jsdelivr.net/npm/bootstrap-icons@1/font/bootstrap-icons.css");').length).toBe(1);
    expect(font01("page.ts", 'export const head = `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/core@1/dist/css/tabler.min.css">`;').length).toBe(1);
  });
  it("the rule says the project decides for what AdTRUE UI does not have", () => {
    const r = ruleById.get("AT-FONT-01")!;
    expect(r.title).toMatch(/what AdTRUE UI ships/);
    expect(r.statement).toMatch(/only/);
    expect(r.rationale).not.toMatch(/Pages run under CSP 'self'/);
  });
});
