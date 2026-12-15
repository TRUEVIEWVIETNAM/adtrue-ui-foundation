import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

const pkg = join(__dirname, "..");
const cli = join(pkg, "dist", "cli.js");
const run = (...args: string[]) => spawnSync("node", [cli, ...args], { encoding: "utf8" });

describe("adtrue-ui check", () => {
  beforeAll(() => {
    execFileSync("pnpm", ["build"], { cwd: pkg, stdio: "ignore" });
  });

  it("good fixtures exit 0 (vendor skipped)", () => {
    const r = run("check", join(__dirname, "fixtures", "good"));
    expect(r.stderr + r.stdout).not.toContain("legacy.css");
    expect(r.status).toBe(0);
  });

  it("bad fixtures exit 1 with json findings", () => {
    const r = run("check", join(__dirname, "fixtures", "bad"), "--format", "json");
    expect(r.status).toBe(1);
    const findings = JSON.parse(r.stdout);
    expect(findings.length).toBeGreaterThan(0);
    for (const f of findings) {
      for (const k of ["file", "line", "column", "ruleId", "level", "message", "fix"]) expect(f).toHaveProperty(k);
    }
    expect(findings.map((f: { ruleId: string }) => f.ruleId)).toEqual(
      expect.arrayContaining(["AT-COLOR-01", "AT-STYLE-01", "AT-FONT-01", "AT-SPACE-01"]),
    );
  });

  it("a theme folder that also holds adtrue.css is still scanned", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-theme-"));
    writeFileSync(join(dir, "adtrue.css"), "/* vendored */");
    mkdirSync(join(dir, "templates"));
    writeFileSync(join(dir, "templates", "page.tpl.php"), '<div style="color:#f00"></div>');
    const r = run("check", dir, "--format", "json");
    expect(r.status).toBe(1);
    expect(JSON.parse(r.stdout).map((f: { ruleId: string }) => f.ruleId)).toContain("AT-COLOR-01");
  });

  it("a vendored dist folder is skipped", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-proj-"));
    const dist = join(dir, "libraries", "adtrue-ui");
    mkdirSync(join(dist, "fonts"), { recursive: true });
    mkdirSync(join(dist, "icons"));
    writeFileSync(join(dist, "adtrue.css"), ".x{color:#fff}");
    writeFileSync(join(dist, "icons", "sprite.svg"), "<svg/>");
    const r = run("check", dir);
    expect(r.status).toBe(0);
  });

  it("vendor files with a license header are skipped unless named (B2)", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-lib-"));
    mkdirSync(join(dir, "assets", "lib"), { recursive: true });
    const css = join(dir, "assets", "lib", "select2.css");
    writeFileSync(css, "/*! Select2 4.0.13 | https://github.com/select2/select2/blob/master/LICENSE.md */\n.btn { color: #333; }\n");
    writeFileSync(join(dir, "assets", "lib", "video.js"), "/**\n * @license\n * Video.js 7\n */\nel.style.color = '#fff';\n");
    writeFileSync(join(dir, "assets", "own.css"), "/* our styles */\n.x { padding: var(--at-space-2); }\n");
    const r = run("check", dir, "--migrate");
    expect(r.status).toBe(0);
    expect(r.stderr).toContain("skipped 2 vendor file(s) (license header or library name)");
    expect(r.stderr).toContain("1/1 files clean");
    const named = run("check", css, "--migrate");
    expect(named.status).toBe(1);
  });

  it("legacy-theme files are counted apart in --migrate and skipped by check (B4)", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-legacy-"));
    mkdirSync(join(dir, "css"));
    mkdirSync(join(dir, "templates"));
    writeFileSync(join(dir, "css", "old.css"), "/* adtrue-ui: legacy-theme */\n.box { color: #333; padding: 13px; }\n");
    writeFileSync(join(dir, "templates", "upload-slide.tpl.php"), '<div class="btn btn-primary">x</div>\n');
    writeFileSync(join(dir, "templates", "page.tpl.php"), '<div class="at-card"></div>\n');
    writeFileSync(join(dir, ".adtrue-uiignore"), "[legacy]\ntemplates/upload-*.tpl.php\n");
    const m = spawnSync("node", [cli, "check", ".", "--migrate"], { cwd: dir, encoding: "utf8" });
    expect(m.status).toBe(0);
    expect(m.stdout).not.toContain("old.css");
    expect(m.stderr).toContain("1/1 files clean");
    expect(m.stderr).toMatch(/legacy theme: 2 files, [1-9]\d* findings/);
    const plain = spawnSync("node", [cli, "check", "."], { cwd: dir, encoding: "utf8" });
    expect(plain.status).toBe(0);
    expect(plain.stdout).toBe("");
  });

  it("missing path prints usage and exits 2", () => {
    const r = run("check", join(tmpdir(), "does-not-exist-at"));
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("not found");
  });

  describe("file selection", () => {
    const runIn = (cwd: string, ...args: string[]) => spawnSync("node", [cli, ...args], { encoding: "utf8", cwd });
    const project = (files: Record<string, string>) => {
      const dir = mkdtempSync(join(tmpdir(), "at-sel-"));
      for (const [path, text] of Object.entries(files)) {
        mkdirSync(join(dir, path, ".."), { recursive: true });
        writeFileSync(join(dir, path), text);
      }
      return dir;
    };
    const bad = "<div style=\"color:#f00\"></div>";

    it("skips *.min.css and libraries/ by default", () => {
      const dir = project({ "libraries/tabler/x.css": ".x{color:#f00}", "a.min.css": ".x{color:#f00}", "ok.css": ".x{color:var(--at-color-text)}" });
      const r = runIn(dir, "check", ".");
      expect(r.stdout + r.stderr).not.toContain("libraries");
      expect(r.stdout + r.stderr).not.toContain("a.min.css");
      expect(r.status).toBe(0);
    });

    it("an explicitly passed ignored file is still scanned", () => {
      const dir = project({ "a.min.css": ".x{color:#f00}" });
      const r = runIn(dir, "check", "a.min.css");
      expect(r.status).toBe(1);
      expect(r.stdout).toContain("AT-COLOR-01");
    });

    it("--ignore and .adtrue-uiignore add patterns", () => {
      const dir = project({ ".adtrue-uiignore": "# chú thích\n\nlegacy/\n", "legacy/a.css": ".x{color:#f00}", "x/old-b.css": ".x{color:#f00}", "x/new.css": ".x{color:#f00}" });
      const r = runIn(dir, "check", ".", "--ignore", "**/old-*.css", "--format", "json");
      const files = JSON.parse(r.stdout).map((f: { file: string }) => f.file);
      expect(files).toEqual(["x/new.css"]);
    });

    it("empty .adtrue-uiignore is fine", () => {
      const dir = project({ ".adtrue-uiignore": "", "ok.css": ".x{color:var(--at-color-text)}" });
      const r = runIn(dir, "check", ".");
      expect(r.status, r.stderr).toBe(0);
    });

    it("reads .inc, .module, .install and .theme as PHP", () => {
      const dir = project({ "a.inc": bad, "b.module": bad, "c.install": bad, "d.theme": bad });
      const r = runIn(dir, "check", ".", "--format", "json");
      const files = [...new Set(JSON.parse(r.stdout).map((f: { file: string }) => f.file))].sort();
      expect(files).toEqual(["a.inc", "b.module", "c.install", "d.theme"]);
    });
  });

  it("text output names the rule", () => {
    const r = run("check", join(__dirname, "fixtures", "bad"));
    expect(r.stdout).toMatch(/app\.css:1:\d+ +error +AT-COLOR-01/);
  });
});

describe("adtrue-ui check --migrate: Tailwind utilities (AT-MIGRATE-02)", () => {
  it("reports a dead Tailwind class only with --migrate", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-tw-"));
    const f = join(dir, "page.tsx");
    writeFileSync(f, 'export const P = () => <p className="text-gray-500">x</p>;\n');
    const plain = run("check", f);
    expect(plain.status, plain.stdout + plain.stderr).toBe(0);
    const mig = run("check", f, "--migrate");
    expect(mig.status).toBe(1);
    expect(mig.stdout).toContain("AT-MIGRATE-02");
    expect(mig.stdout).toContain("text-text-muted");
  });
});

describe("adtrue-ui check --migrate reads the project context (G2)", () => {
  it("a Tailwind project with its own @utility: no Bootstrap label, token-form colour advice", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-g2-"));
    mkdirSync(join(dir, "web"));
    mkdirSync(join(dir, "templates"));
    writeFileSync(join(dir, "web", "input.css"), '@import "tailwindcss";\n@utility card { border-radius: 8px; }\n');
    writeFileSync(join(dir, "templates", "page.gohtml"), '<div class="card mb-3"><p class="text-gray-500">43 màn hình</p></div>\n');
    const r = spawnSync("node", [cli, "check", "templates", "--migrate"], { cwd: dir, encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stdout).not.toContain("bootstrap5");
    expect(r.stdout).toContain("project @utility");
    expect(r.stdout).toContain("color: var(--at-color-text-muted)");
  });
});

describe("adtrue-ui check reads .ts / .js pages (Transcoder feedback #1)", () => {
  it("checks HTML in template literals, skips .d.ts, and --migrate sees legacy classes", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-ts-"));
    writeFileSync(join(dir, "jobs.ts"), 'export const page = () => `<button class="at-btn at-btn--danger">Xoá</button>`;\n');
    writeFileSync(join(dir, "types.d.ts"), 'export declare const t: `<b class="at-nope">`;\n');
    writeFileSync(join(dir, "legacy.js"), 'export const a = `<a class="btn btn-primary" href="/">Gửi</a>`;\n');
    const r = run("check", dir, "--format", "json");
    const files = JSON.parse(r.stdout).map((f: { file: string; ruleId: string }) => `${f.file.split("/").pop()} ${f.ruleId}`);
    expect(files).toContain("jobs.ts AT-VARIANT-01");
    expect(files.some((f: string) => f.startsWith("types.d.ts"))).toBe(false);
    const mig = run("check", dir, "--migrate", "--format", "json");
    expect(JSON.parse(mig.stdout).findings.map((f: { file: string; ruleId: string }) => `${f.file.split("/").pop()} ${f.ruleId}`)).toContain("legacy.js AT-MIGRATE-01");
  });
});
