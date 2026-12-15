import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { isLibraryName } from "../src/vendor";

const cli = join(__dirname, "..", "dist", "cli.js");
const runIn = (cwd: string, ...args: string[]) => spawnSync("node", [cli, ...args], { encoding: "utf8", cwd });
const BAD_CSS = ".x { color: #ff0000; padding: 13px; }\n";

describe("library files by name (53)", () => {
  it("names of common libraries match, with .min and versions dropped", () => {
    for (const p of ["assets/js/select2.js", "assets/css/daterangepicker.css", "lib/jquery.mCustomScrollbar.css", "video-js-7.10.2.css", "x/bootstrap-datepicker.min.js", "x/sumoselect.min.css", "x/owl.carousel.css", "x/jquery-ui.1.12.1.min.css"]) expect(isLibraryName(p), p).toBe(true);
  });
  it("a project's own file named after a library is not one", () => {
    for (const p of ["assets/css/select2-custom.css", "css/playlist.css", "js/datepicker-init.js"]) expect(isLibraryName(p), p).toBe(false);
  });
});

describe("check: vendor by name and [foreign] (53, 58)", () => {
  beforeAll(() => execFileSync("pnpm", ["build"], { cwd: join(__dirname, ".."), stdio: "ignore" }));

  it("library files without a license header are skipped in a walk, checked when named", () => {
    const d = mkdtempSync(join(tmpdir(), "at-vf-"));
    mkdirSync(join(d, "assets", "css"), { recursive: true });
    writeFileSync(join(d, "assets", "css", "daterangepicker.css"), BAD_CSS);
    writeFileSync(join(d, "assets", "css", "select2-custom.css"), BAD_CSS);
    const r = runIn(d, "check", ".", "--format", "json");
    const files = new Set(JSON.parse(r.stdout).map((f: { file: string }) => f.file));
    expect([...files].some((f) => String(f).includes("daterangepicker"))).toBe(false);
    expect([...files].some((f) => String(f).includes("select2-custom"))).toBe(true);
    expect(r.stderr).toContain("skipped 1 vendor file(s) (license header or library name)");
    const named = runIn(d, "check", "assets/css/daterangepicker.css", "--format", "json");
    expect(JSON.parse(named.stdout).length).toBeGreaterThan(0);
  });

  it("[foreign] files are skipped by check and counted apart by --migrate", () => {
    const d = mkdtempSync(join(tmpdir(), "at-vf-"));
    mkdirSync(join(d, "adtrue_miniapp", "css"), { recursive: true });
    mkdirSync(join(d, "old"), { recursive: true });
    writeFileSync(join(d, "adtrue_miniapp", "css", "ui.css"), BAD_CSS);
    writeFileSync(join(d, "old", "a.tpl.php"), '<a class="btn" href="#">x</a>');
    writeFileSync(join(d, "ok.css"), ".x { color: var(--at-color-text); }\n");
    writeFileSync(join(d, ".adtrue-uiignore"), "[legacy]\nold/\n[foreign]\nadtrue_miniapp/css/ui.css\n");
    const r = runIn(d, "check", ".", "--format", "json");
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual([]);
    const m = runIn(d, "check", ".", "--migrate", "--format", "json");
    const j = JSON.parse(m.stdout);
    expect(j.progress.foreign).toMatchObject({ files: 1 });
    expect(j.progress.foreign.findings).toBeGreaterThan(0);
    expect(j.progress.legacyTheme.files).toBe(1);
    expect(j.progress.files).toBe(1);
    expect(m.stderr).toMatch(/foreign design system: 1 files, \d+ findings \(not counted\)/);
  });
});
