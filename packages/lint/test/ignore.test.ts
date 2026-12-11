import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadIgnore } from "../src/ignore";

describe("loadIgnore", () => {
  const cwd = mkdtempSync(join(tmpdir(), "at-ign-"));

  it("a leading / anchors the pattern to the folder check runs from, like .gitignore", () => {
    const ignored = loadIgnore(cwd, ["/build"]);
    expect(ignored("build", true)).toBe(true);
    expect(ignored("src/build", true)).toBe(false);
  });

  it("a pattern without / matches a name at any depth", () => {
    const ignored = loadIgnore(cwd, ["build"]);
    expect(ignored("build", true)).toBe(true);
    expect(ignored("src/build", true)).toBe(true);
  });
});

describe(".adtrue-uiignore [legacy] section (B4)", () => {
  it("globs after [legacy] mark legacy-theme files and are not ignore patterns", async () => {
    const { writeFileSync } = await import("node:fs");
    const { loadLegacy } = await import("../src/ignore");
    const dir = mkdtempSync(join(tmpdir(), "at-leg-"));
    writeFileSync(join(dir, ".adtrue-uiignore"), "assets/lib/\n\n[legacy]\ncss/content_form.css\ntemplates/upload-*.tpl.php\n");
    const ignored = loadIgnore(dir, []);
    expect(ignored("assets/lib", true)).toBe(true);
    expect(ignored("css/content_form.css", false)).toBe(false);
    const legacy = loadLegacy(dir);
    expect(legacy("css/content_form.css")).toBe(true);
    expect(legacy("templates/upload-content-slide-form.tpl.php")).toBe(true);
    expect(legacy("templates/page.tpl.php")).toBe(false);
  });
});
