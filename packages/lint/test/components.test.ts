import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";

const find = (file: string, html: string, id: string) => scanFile(file, html).filter((f) => f.ruleId === id);

describe("component checks from the registry", () => {
  it("unknown class with suggestion", () => {
    const f = find("a.html", '<button class="at-buton" type="button">Lưu</button>', "AT-CLASS-01");
    expect(f).toHaveLength(1);
    expect(f[0].fix).toContain("at-btn");
    expect(f[0].line).toBe(1);
  });

  it("unknown modifier", () => {
    expect(find("a.html", '<button class="at-btn at-btn--huge" type="button">x</button>', "AT-CLASS-01")).toHaveLength(1);
  });

  it("icon-only button without aria-label", () => {
    const f = find("a.html", '<p>x</p>\n<button class="at-icon-btn" type="button"></button>', "AT-ARIA-01");
    expect(f).toHaveLength(1);
    expect(f[0].line).toBe(2);
    expect(f[0].message).toContain("aria-label");
  });

  it("table th without scope", () => {
    expect(find("a.html", '<table class="at-table"><caption>x</caption><tr><th>Tên</th></tr></table>', "AT-ARIA-01")).toHaveLength(1);
  });

  it("menu item outside menu warns", () => {
    const f = find("a.html", '<a class="at-menu__item" role="menuitem" href="#">Sửa</a>', "AT-NEST-01");
    expect(f).toHaveLength(1);
    expect(f[0].level).toBe("warn");
  });

  it("free elements may sit outside their root", () => {
    expect(find("a.html", '<div class="at-input__wrap"><span class="at-input__prefix"></span><input class="at-input at-input--prefix" aria-label="x"></div>', "AT-NEST-01")).toEqual([]);
  });

  it("all component examples are clean", () => {
    const root = join(__dirname, "..", "..", "css", "src", "components");
    for (const c of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      for (const f of readdirSync(join(root, c.name, "examples"))) {
        const file = join(root, c.name, "examples", f);
        expect(scanFile(file, readFileSync(file, "utf8")), file).toEqual([]);
      }
    }
  });

  it("jsx className static string checked, dynamic skipped", () => {
    expect(find("a.tsx", '<div className="at-crad" />', "AT-CLASS-01")).toHaveLength(1);
    expect(find("a.tsx", "<div className={`at-${kind}`} />", "AT-CLASS-01")).toEqual([]);
  });

  it("template-generated attributes are not ARIA errors", () => {
    expect(find("a.tpl.php", '<button class="at-icon-btn" <?php print drupal_attributes($a); ?>></button>', "AT-ARIA-01")).toEqual([]);
    expect(find("a.gohtml", '<button class="at-icon-btn" {{ .Attrs }}></button>', "AT-ARIA-01")).toEqual([]);
  });

  it("class-like attributes are not class lists", () => {
    expect(find("a.html", '<div data-toggle-class="at-open"></div>', "AT-CLASS-01")).toEqual([]);
  });

  it("nesting is only checked in full .html documents", () => {
    expect(find("a.tpl.php", '<a class="at-tree__leaf" href="#">x</a>', "AT-NEST-01")).toEqual([]);
  });

  it("template syntax does not break parsing", () => {
    expect(find("a.tpl.php", '<button class="at-icon-btn" type="button" aria-label="<?php print t(\'Sửa\'); ?>"></button>', "AT-ARIA-01")).toEqual([]);
  });
});
