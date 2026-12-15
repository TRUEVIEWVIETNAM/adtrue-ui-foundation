import { describe, expect, it } from "vitest";
import { scopeAt } from "../src/scope";

const at = (src: string, marker = "HERE") => scopeAt(src, src.split("\n").findIndex((l) => l.includes(marker)) + 1);

describe("scopeAt (56)", () => {
  it("PHP and JS functions", () => {
    expect(at("<?php\nfunction playlist_form_old($form) {\n  $o = 'HERE';\n}\n")).toBe("playlist_form_old");
    expect(at("function render(a) {\n  return 'HERE';\n}\n")).toBe("render");
  });
  it("a method is Class::method", () => {
    expect(at("<?php\nclass Report extends Base {\n  public function build() {\n    return 'HERE';\n  }\n}\n")).toBe("Report::build");
  });
  it("closures and arrow functions take the variable name; the nearest wins", () => {
    expect(at("<?php\nfunction outer() {\n  $section = function () use ($x) {\n    return 'HERE';\n  };\n}\n")).toBe("$section");
    expect(at("const row = (it) => {\n  return 'HERE';\n};\n")).toBe("row");
  });
  it("object methods", () => {
    expect(at("Drupal.behaviors.x = {\n  attach: function (context) {\n    $('HERE');\n  }\n};\n")).toBe("attach");
    expect(at("const o = {\n  render(item) {\n    return 'HERE';\n  }\n};\n")).toBe("render");
  });
  it("braces in strings and comments do not count", () => {
    expect(at("<?php\nfunction a() {\n  $s = '{'; // }\n  /* } */\n  $t = 'HERE';\n}\n")).toBe("a");
  });
  it("outside every function is null", () => {
    expect(at("<?php\nfunction a() {\n}\n$x = 'HERE';\n")).toBeNull();
  });
});

import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll } from "vitest";

describe("check --migrate: scope and heavy files (56)", () => {
  const cli = join(__dirname, "..", "dist", "cli.js");
  beforeAll(() => execFileSync("pnpm", ["build"], { cwd: join(__dirname, ".."), stdio: "ignore" }));

  it("JSON findings carry the function they sit in", () => {
    const d = mkdtempSync(join(tmpdir(), "at-sc-"));
    writeFileSync(join(d, "a.inc"), "<?php\nfunction playlist_form_old() {\n  return '<div class=\"box\">x</div>';\n}\n");
    const j = JSON.parse(spawnSync("node", [cli, "check", d, "--migrate", "--format", "json"], { encoding: "utf8" }).stdout);
    expect(j.findings.find((f: { ruleId: string }) => f.ruleId === "AT-MIGRATE-01").scope).toBe("playlist_form_old");
  });

  it("text output ends with the files holding most findings, and suggests ignoring a heavy one", () => {
    const d = mkdtempSync(join(tmpdir(), "at-sc-"));
    writeFileSync(join(d, "old-widgets.css"), Array.from({ length: 120 }, (_, i) => `.btn-x${i} { }\n.box { }`).join("\n"));
    writeFileSync(join(d, "b.inc"), "<?php\n$a = '<a class=\"btn btn-primary\">x</a>';\n");
    writeFileSync(join(d, "c.inc"), "<?php\n$a = '<a class=\"btn\">x</a>';\n");
    const r = spawnSync("node", [cli, "check", d, "--migrate"], { encoding: "utf8" });
    const tail = r.stderr.slice(r.stderr.indexOf("most findings"));
    expect(r.stderr).toContain("adtrue-ui check --migrate: most findings:");
    const rows = tail.split("\n").slice(1, 4).map((l) => l.trim());
    expect(rows[0]).toMatch(/^\d{3}\s+.*old-widgets\.css/);
    expect(rows[1]).toMatch(/^2\s+.*b\.inc/);
    expect(rows[2]).toMatch(/^1\s+.*c\.inc/);
    expect(tail).toContain("if this is a library or no longer loaded, add it to .adtrue-uiignore or delete it");
  });
});
