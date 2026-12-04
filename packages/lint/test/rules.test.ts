import { legacyFindings } from "../src/migrate";
import { tailwindFindings } from "../src/tailwind";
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
      const scan = r.mode === "migrate" ? (f: string, t: string) => [...legacyFindings(f, t), ...tailwindFindings(f, t)].map((x) => x.ruleId) : ids;
      expect(scan(ext, r.bad), `${r.id} bad`).toContain(r.id);
      expect(scan(ext, r.good).filter((id) => id === r.id), `${r.id} good`).toEqual([]);
    }
  });

  it("AT-ICON-01 flags an icon name missing from the sprite, with the Tabler name as fix", () => {
    const f = scanFile("x.html", '<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-chevron_left"/></svg>');
    const hit = f.find((x) => x.ruleId === "AT-ICON-01");
    expect(hit, JSON.stringify(f)).toBeDefined();
    expect(hit!.fix).toContain("chevron-left");
    expect(scanFile("x.tsx", 'export const A = () => <Icon name="delete" size={16} />;').some((x) => x.ruleId === "AT-ICON-01")).toBe(true);
    expect(scanFile("x.html", '<svg class="at-icon"><use href="/adtrue-ui/icons/sprite.svg#at-icon-chevron-left"/></svg>').some((x) => x.ruleId === "AT-ICON-01")).toBe(false);
  });

  it("AT-VARIANT-01: a color modifier without a variant on a button", () => {
    const f = scanFile("x.html", '<button class="at-btn at-btn--primary" type="button">Lưu</button>');
    const hit = f.find((x) => x.ruleId === "AT-VARIANT-01");
    expect(hit, JSON.stringify(f)).toBeDefined();
    expect(hit!.fix).toContain("at-btn--filled");
    expect(scanFile("x.html", '<button class="at-btn at-btn--filled at-btn--danger" type="button">Xoá</button>').some((x) => x.ruleId === "AT-VARIANT-01")).toBe(false);
    expect(scanFile("x.tsx", 'export const A = () => <button className="at-btn at-btn--danger" type="button">Xoá</button>;').some((x) => x.ruleId === "AT-VARIANT-01")).toBe(true);
  });

  it("old button modifiers are in the migrate map", () => {
    for (const [from, to] of [["at-btn--secondary", ""], ["at-btn--ghost", "at-btn--subtle at-btn--gray"]] as const) {
      const f = legacyFindings("x.html", `<button class="at-btn ${from}" type="button">X</button>`);
      expect(f.some((x) => x.message.includes(from)), from).toBe(true);
      if (to) expect(f.find((x) => x.message.includes(from))!.fix, from).toContain(to);
    }
  });
});


describe("final review: renamed 1.0 names and variant checks everywhere", () => {
  it("default check flags classes and tokens renamed in 1.0 with the new name", () => {
    const f = scanFile("a.html", '<button class="at-btn at-btn--ghost">Huỷ</button>');
    const hit = f.find((x) => x.ruleId === "AT-MIGRATE-01")!;
    expect(hit.fix).toContain("at-btn--subtle at-btn--gray");
    expect(f.some((x) => x.ruleId === "AT-CLASS-01")).toBe(false);
    expect(scanFile("a.css", ".x { background: var(--at-color-primary-subtle); }").find((x) => x.ruleId === "AT-MIGRATE-01")!.fix).toContain("--at-color-primary-light");
    expect(scanFile("a.css", ".x { box-shadow: var(--at-shadow-overlay); }").some((x) => x.ruleId === "AT-MIGRATE-01")).toBe(true);
  });
  it("AT-VARIANT-01 also reads cn()/clsx() calls and PHP class arrays", () => {
    expect(ids("x.tsx", 'export const A = () => <a className={cn("at-btn at-btn--primary", x)}>A</a>;')).toContain("AT-VARIANT-01");
    expect(ids("x.tsx", 'export const A = () => <a className={clsx("at-btn", "at-btn--danger")}>A</a>;')).toContain("AT-VARIANT-01");
    expect(ids("t.php", "<?php $b['#attributes'] = array('class' => array('at-btn', 'at-btn--primary'));")).toContain("AT-VARIANT-01");
    expect(ids("t.php", "<?php $b['#attributes'] = array('class' => array('at-btn', 'at-btn--filled', 'at-btn--danger'));")).not.toContain("AT-VARIANT-01");
  });
});

describe("AT-ICON-01: Tabler icons, the sprite holds only the system's own", () => {
  it("a name removed in 1.4 says so and points to Tabler", () => {
    const f = scanFile("x.html", '<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-logout"/></svg>');
    expect(f.map((x) => x.ruleId)).toEqual(["AT-ICON-01"]);
    expect(f[0].fix).toContain("Removed from the AdTRUE sprite in 1.4");
    expect(f[0].fix).toContain("@tabler/icons-react");
  });
  it("a project's own sprite prefix is not checked", () => {
    expect(scanFile("x.html", '<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/static/app-icons.svg#app-icon-key"/></svg>')).toEqual([]);
  });
  it("the rule says icons are Tabler and projects install the rest", () => {
    const r = rules.find((x) => x.id === "AT-ICON-01")!;
    expect(r.statement).toContain("Tabler");
    expect(r.statement).toMatch(/adds them itself/);
  });
});
