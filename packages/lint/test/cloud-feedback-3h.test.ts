import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";
import { legacyFindings } from "../src/migrate";
import { ruleById } from "../src/rules";

const find = (file: string, src: string, id: string) => scanFile(file, src).filter((f) => f.ruleId === id);
const m3 = (src: string, helpers?: string[]) =>
  legacyFindings("a.inc", src, helpers ? { tailwind: false, adtrueTailwind: false, projectUtilities: [], classHelpers: helpers } : undefined).filter(
    (f) => f.ruleId === "AT-MIGRATE-03",
  );

describe("AT-CLASS-01 reads class names, not regular expressions (83)", () => {
  it("a regex in PHP that matches an AdTRUE class is not an unknown class", () => {
    const src = `<?php\n$h = preg_replace_callback('~<(a|button)\\\\b([^>]*?)class="at-tabs__tab([^"]*)"~', 'cb', $h);\n`;
    expect(find("a.inc", src, "AT-CLASS-01")).toEqual([]);
  });
  it("a real unknown class is still reported", () => {
    expect(find("a.html", '<span class="at-tabz">x</span>', "AT-CLASS-01")).toHaveLength(1);
  });
});

describe("AT-MIGRATE-03: classes built by concatenation can be written clean (84)", () => {
  it("a string compared in a ternary is not a class", () => {
    const src = `<?php\n$base = $choice === 'card' ? 'at-radio-card' : 'at-radio';\n$o = '<div class="' . $base . '">';\n`;
    expect(m3(src)).toEqual([]);
  });
  it("check_plain($class) reads the assignment of $class", () => {
    const src = `<?php\n$class = implode(' ', array('at-quick-filter', 'at-quick-filter--sm'));\n$o = '<nav class="' . check_plain($class) . '">';\n`;
    expect(m3(src)).toEqual([]);
    const legacy = `<?php\n$class = implode(' ', array('btn', 'btn-primary'));\n$o = '<a class="' . check_plain($class) . '">';\n`;
    expect(legacyFindings("a.inc", legacy).map((f) => f.message).join(" ")).toContain('"btn-primary"');
  });
  it("a call that is not an escape or a join does not borrow its argument's assignment", () => {
    const f = m3(`<?php\n$row = array('title' => 'x', 'kind' => 'card');\n$o = '<div class="' . vendor_row_class($row) . '">';\n`);
    expect(f.map((x) => x.message)).toEqual(["Class attribute built by concatenation: its classes cannot be checked."]);
  });
  it("a helper marked @adtrue-ui-classes counts as checked, in the same file or another one", () => {
    const same = `<?php\n/**\n * Body classes.\n * @adtrue-ui-classes\n */\nfunction vendor_body_class() {\n  return 'at-card__body';\n}\n$p = '<div class="' . vendor_body_class() . '">';\n`;
    expect(m3(same)).toEqual([]);
    expect(m3(`<?php\n$p = '<div class="' . vendor_body_class() . '">';\n`, ["vendor_body_class"])).toEqual([]);
    expect(m3(`<?php\n$p = '<div class="' . other_class() . '">';\n`, ["vendor_body_class"])).toHaveLength(1);
  });
  it("a class from data still warns, and the fix names the clean ways", () => {
    const f = m3(`<?php\nforeach ($lines as $line) {\n  $list .= '<li class="' . $line[1] . '">';\n}\n`);
    expect(f).toHaveLength(1);
    expect(f[0].fix).toContain("@adtrue-ui-classes");
    expect(f[0].fix).toContain("adtrue-ui-ignore-next-line");
    expect(f[0].fix).toContain('class="at-badge');
  });
  it("the rule text names the helper tag", () => {
    expect(ruleById.get("AT-MIGRATE-03")!.statement + ruleById.get("AT-MIGRATE-03")!.fix).toContain("@adtrue-ui-classes");
  });
});

describe("AT-TABS-01: tabs are not filters or buttons (89)", () => {
  const tabs = (inner: string, attrs = "") => `<div class="at-tabs${attrs}"><div class="at-tabs__list" role="tablist">${inner}</div></div>`;
  it("pills warn", () => {
    const f = find("a.html", tabs('<a class="at-tabs__tab" href="?r=1">Hôm nay</a>', " at-tabs--pills"), "AT-TABS-01");
    expect(f).toHaveLength(1);
    expect(f[0].message).toMatch(/segmented|quick-filter|preset/);
  });
  it("a tab with aria-pressed warns", () => {
    expect(find("a.html", tabs('<button class="at-tabs__tab" type="button" aria-pressed="true">Sáng</button>'), "AT-TABS-01")).toHaveLength(1);
  });
  it("tabs inside role=group warn", () => {
    expect(find("a.html", `<div role="group" aria-label="Lọc">${tabs('<a class="at-tabs__tab" href="?s=1">Tất cả</a>')}</div>`, "AT-TABS-01")).toHaveLength(1);
  });
  it("plain tabs do not warn, and the rule is a style warning", () => {
    expect(find("a.html", tabs('<a class="at-tabs__tab" href="?tab=1" aria-current="page">Tổng quan</a>'), "AT-TABS-01")).toEqual([]);
    expect(ruleById.get("AT-TABS-01")).toMatchObject({ level: "warn", category: "style" });
  });
});

describe("projectContext finds @adtrue-ui-classes helpers in the project (84)", () => {
  it("a tagged function in another file is listed", async () => {
    const { mkdtempSync, mkdirSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const { projectContext } = await import("../src/context");
    const d = mkdtempSync(join(tmpdir(), "at-ctx-"));
    mkdirSync(join(d, "inc"));
    writeFileSync(join(d, "inc", "helpers.inc"), "<?php\n/**\n * Body classes.\n *\n * @adtrue-ui-classes\n */\nfunction vendor_body_class() {\n  return 'at-card__body';\n}\n\n/** Not tagged. */\nfunction other() {}\n");
    expect(projectContext(d).classHelpers).toEqual(["vendor_body_class"]);
  });
});

describe("AT-COLOR-01 lets a swatch carry a stored colour (86)", () => {
  it("--at-swatch and --at-swatch-on take a hex; other properties still do not", () => {
    expect(find("a.html", '<label class="at-swatch__item" style="--at-swatch: #f5c518; --at-swatch-on: #000">x</label>', "AT-COLOR-01")).toEqual([]);
    expect(find("a.html", '<span style="--at-own: #f5c518">x</span>', "AT-COLOR-01")).toHaveLength(1);
  });
});
