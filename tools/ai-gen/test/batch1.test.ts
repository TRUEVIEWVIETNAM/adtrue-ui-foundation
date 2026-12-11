import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ruleById } from "../../../packages/lint/src/rules";
import { generateAi, loadInputs } from "../src/generate";

const repo = join(__dirname, "..", "..", "..");
const files = generateAi(loadInputs(repo));
const tokens = JSON.parse(readFileSync(join(repo, "packages", "tokens", "dist", "tokens.json"), "utf8"));
const section = (md: string, title: string) => md.split("\n## ").find((s) => s.startsWith(title)) ?? "";
/** "color-{success,warning,danger}-light" -> three names. */
const expand = (name: string): string[] => {
  const m = /\{([^}]+)\}/.exec(name);
  return m ? m[1].split(",").flatMap((x) => expand(name.replace(m[0], x))) : [name];
};

describe("brand identity (F3)", () => {
  const brand = section(files["rules.md"], "Brand identity");
  it("rules.md states that the AdTRUE UI identity replaces the Platform palette", () => {
    for (const s of ["#5b3cc4", "#6941d9", "adtrue_ssp", "2026-11-30", "Montserrat", "Inter"]) expect(brand, s).toContain(s);
  });
  it("brand identity comes before the first rule category", () => {
    const r = files["rules.md"];
    expect(r.indexOf("## Brand identity")).toBeGreaterThan(-1);
    expect(r.indexOf("## Brand identity")).toBeLessThan(r.indexOf("### AT-"));
  });
  it("every mapping target is a real token", () => {
    const targets = [...brand.matchAll(/`--at-([a-z0-9{},-]+)`/g)].flatMap((m) => expand(m[1]));
    expect(targets.length).toBeGreaterThanOrEqual(12);
    for (const t of targets) expect(tokens[t], t).toBeTruthy();
  });
  it("maps the Hub / Platform names", () => {
    for (const s of ["brand-600", "brand-700", "brand-50", "navy", "gray-200", "gray-500", "error-50", "--font-sans", "adtrue-*"]) expect(brand, s).toContain(s);
  });
});

describe("versioning policy (F7)", () => {
  it("rules.md has the policy before JavaScript", () => {
    const r = files["rules.md"];
    const v = section(r, "Versioning");
    for (const s of ["patch", "minor", "major", "Breaking", "Visual changes", "adtrue-ui check"]) expect(v, s).toContain(s);
    expect(r.indexOf("## Versioning")).toBeLessThan(r.indexOf("## JavaScript"));
  });
  it("CHANGELOG.md opens with the policy (Vietnamese)", () => {
    const head = readFileSync(join(repo, "CHANGELOG.md"), "utf8").split("\n## ")[0];
    for (const s of ["patch", "minor", "major", "Thay đổi giao diện", "Breaking"]) expect(head, s).toContain(s);
  });
});

describe("gradient strip (F9)", () => {
  it("AT-COLOR-04 removes the sidebar logo strip", () => {
    expect(ruleById.get("AT-COLOR-04")!.statement).toContain("logo strip");
    expect(files["rules.md"]).toContain("logo strip");
  });
});

describe("icons: projects install Tabler for icons outside the sprite (F4)", () => {
  it("tokens.md and the recipes explain installing Tabler", () => {
    for (const f of ["tokens.md", "recipes/nextjs-app-router.md"]) expect(files[f], f).toContain("@tabler/icons-react");
    for (const f of ["recipes/go-html-template.md", "recipes/static-html.md"]) expect(files[f], f).toContain("@tabler/icons");
    expect(files["tokens.md"]).toContain("only the icons");
  });
});

describe("choice card AI docs list their props", () => {
  it("RadioCard and CheckboxCard document title and description", () => {
    for (const f of ["components/radio-card.md", "components/checkbox-card.md"]) {
      expect(files[f], f).toMatch(/`title`/);
      expect(files[f], f).toMatch(/`description`/);
      expect(files[f], f).not.toContain("No own props");
    }
  });
  it("server-side Tabler guidance: raw SVG files unchanged, class at-icon sets the 1.5 stroke", () => {
    expect(files["tokens.md"]).toContain("unchanged");
    expect(files["tokens.md"]).toContain("stroke-width: 1.5");
    expect(files["tokens.md"]).not.toContain("<symbol id=");
    expect(files["recipes/go-html-template.md"]).toContain("web/static/icons/");
    expect(files["recipes/go-html-template.md"]).not.toContain("<symbol id=");
  });
});

describe("dialog trigger in at:openchange (Transcoder feedback #6)", () => {
  it("rules.md documents detail.trigger with an example", () => {
    const js = files["rules.md"].split("## JavaScript")[1].split("\n## ")[0];
    expect(js).toContain("at:openchange");
    expect(js).toContain("detail.trigger");
    expect(js).toContain("data-at-dialog-open");
  });
});

describe("charts: Chart.js ships with AdTRUE UI (Transcoder feedback #4)", () => {
  it("the chart component and rules.md name adtrue-chart.js instead of a placeholder", () => {
    expect(files["components/chart.md"]).not.toContain("(M4)");
    expect(files["components/chart.md"]).toContain("adtrue-chart.js");
    expect(files["components/chart.md"]).toContain("AdtrueChart.create");
    expect(files["rules.md"]).toContain("@adtrue/js/chart");
  });
});

describe("project icons: the project adds them itself", () => {
  it("tokens.md and AT-ICON-01 point to adtrue-ui icons build for project icons (E1)", () => {
    expect(files["tokens.md"]).toContain("adds the Tabler icons it needs itself");
    expect(files["tokens.md"]).toContain("adtrue-ui icons build");
    expect(files["tokens.md"]).not.toContain("ships no command");
    expect(ruleById.get("AT-ICON-01")!.statement).toContain("the project adds them itself");
    expect(ruleById.get("AT-ICON-01")!.statement).toContain("adtrue-ui icons build");
    expect(ruleById.get("AT-ICON-01")!.statement).not.toContain("ships no tool");
  });
});
