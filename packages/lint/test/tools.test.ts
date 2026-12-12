import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";

const pkg = join(__dirname, "..");
const cli = join(pkg, "dist", "cli.js");
/** A folder where @tabler/icons is installed (the icons package's dev dependency). */
const withTabler = join(pkg, "..", "icons");
const run = (cwd: string, ...args: string[]) => spawnSync("node", [cli, ...args], { cwd, encoding: "utf8" });
const tmp = () => mkdtempSync(join(tmpdir(), "at-tools-"));

beforeAll(() => {
  execFileSync("pnpm", ["build"], { cwd: pkg, stdio: "ignore" });
});

describe("adtrue-ui icons build (E1)", () => {
  it("--names builds a sprite of #at-icon-<name> symbols at stroke 1.5", () => {
    const out = join(tmp(), "project-icons.svg");
    const r = run(withTabler, "icons", "build", "--names", "home,a-b-2", "--out", out);
    expect(r.stderr).toBe("");
    expect(r.status).toBe(0);
    const svg = readFileSync(out, "utf8");
    expect(svg).toContain('<symbol id="at-icon-home"');
    expect(svg).toContain('<symbol id="at-icon-a-b-2"');
    expect(svg).toContain('stroke-width="1.5"');
    expect(r.stdout).toContain("2 icon");
  });

  it("--scan: an unknown name found in the files is a warning, the rest is built (review)", () => {
    const dir = tmp();
    writeFileSync(join(dir, "page.html"), '<svg class="at-icon"><use href="/i/sprite.svg#at-icon-pencil"/></svg><svg class="at-icon"><use href="/i/sprite.svg#at-icon-no-such-icon-xyz"/></svg>');
    const out = join(dir, "p.svg");
    const r = run(withTabler, "icons", "build", "--scan", dir, "--out", out);
    expect(r.status).toBe(0);
    expect(r.stderr).toContain("no-such-icon-xyz");
    expect(readFileSync(out, "utf8")).toContain('id="at-icon-pencil"');
  });

  it("an unknown name fails with the name", () => {
    const r = run(withTabler, "icons", "build", "--names", "home,no-such-icon-xyz", "--out", join(tmp(), "s.svg"));
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("no-such-icon-xyz");
  });

  it("--scan collects sprite references and the Tabler names of legacy icons", () => {
    const dir = tmp();
    writeFileSync(join(dir, "page.html"), '<svg class="at-icon"><use href="/i/sprite.svg#at-icon-pencil"/></svg><i class="fa fa-trash"></i><span class="material-symbols-outlined">home</span>');
    writeFileSync(join(dir, "x.css"), ".a { color: var(--at-color-text); }");
    const out = join(dir, "icons.svg");
    const r = run(withTabler, "icons", "build", "--scan", dir, "--out", out);
    expect(r.status, r.stderr).toBe(0);
    const ids = [...readFileSync(out, "utf8").matchAll(/id="at-icon-([a-z0-9-]+)"/g)].map((m) => m[1]).sort();
    expect(ids).toEqual(["home", "pencil", "trash"]);
  });

  it("without @tabler/icons in the project it says how to install it", () => {
    const r = run(tmp(), "icons", "build", "--names", "home", "--out", "s.svg");
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("npm i -D @tabler/icons");
  });

  it("AT-ICON-01 checks the AdTRUE sprite, not a project sprite with another file name", () => {
    const ids = (html: string) => scanFile("a.html", html).map((f) => f.ruleId);
    expect(ids('<svg class="at-icon" aria-hidden="true"><use href="/static/project-icons.svg#at-icon-brand-zalo"/></svg>')).not.toContain("AT-ICON-01");
    expect(ids('<svg class="at-icon" aria-hidden="true"><use href="/adtrue-ui/icons/sprite.svg#at-icon-brand-zalo"/></svg>')).toContain("AT-ICON-01");
    expect(ids('<svg class="at-icon" aria-hidden="true"><use href="/static/project-icons.svg?v=2#at-icon-brand-zalo"/></svg>')).not.toContain("AT-ICON-01");
    expect(ids('<svg class="at-icon" aria-hidden="true"><use href="/adtrue-ui/icons/sprite.svg?v=2#at-icon-brand-zalo"/></svg>')).toContain("AT-ICON-01");
    expect(ids('<svg class="at-icon" aria-hidden="true"><use href="#at-icon-brand-zalo"/></svg>')).toContain("AT-ICON-01");
  });

  it("refuses to write a project sprite named sprite.svg (the AdTRUE sprite's name)", () => {
    const r = run(withTabler, "icons", "build", "--names", "home", "--out", join(tmp(), "sprite.svg"));
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("sprite.svg");
  });

  it("needs --out and one of --names / --scan", () => {
    expect(run(withTabler, "icons", "build", "--names", "home").status).toBe(2);
    expect(run(withTabler, "icons", "build", "--out", "x.svg").status).toBe(2);
  });
});

describe("adtrue-ui fix --tokens (E2)", () => {
  const SRC = `.card {
  margin: 8px 16px;
  padding: 6px;
  gap: 0px;
  width: 8px;
  font-size: 14px;
  color: #0F172A;
  background: #5b3cc4;
  border-color: #123456;
  outline-color: var(--adtrue-c-online);
  box-shadow: 0 0 0 calc(8px + 1px) #f00;
}
`;
  const setup = () => {
    const dir = tmp();
    writeFileSync(join(dir, "a.css"), SRC);
    writeFileSync(join(dir, "page.html"), '<div style="margin: 8px"></div>');
    return dir;
  };

  it("prints a diff and leaves files alone without --write", () => {
    const dir = setup();
    const r = run(dir, "fix", "--tokens", dir);
    expect(r.status).toBe(0);
    expect(readFileSync(join(dir, "a.css"), "utf8")).toBe(SRC);
    expect(r.stdout).toContain("-  margin: 8px 16px;");
    expect(r.stdout).toContain("+  margin: var(--at-space-2) var(--at-space-4);");
  });

  it("--write replaces exact matches only and reports the nearest token for the rest", () => {
    const dir = setup();
    const r = run(dir, "fix", "--tokens", dir, "--write");
    expect(r.status).toBe(0);
    const css = readFileSync(join(dir, "a.css"), "utf8");
    expect(css).toContain("margin: var(--at-space-2) var(--at-space-4);");
    expect(css).toContain("padding: 6px;");
    expect(css).toContain("gap: 0px;");
    expect(css).toContain("width: 8px;");
    expect(css).toContain("font-size: var(--at-font-size-md);");
    expect(css).toContain("color: var(--at-color-text);");
    expect(css).toContain("background: #5b3cc4;");
    expect(css).toContain("border-color: #123456;");
    expect(css).toContain("outline-color: var(--at-color-success);");
    // Values inside functions are left alone.
    expect(css).toContain("calc(8px + 1px)");
    expect(readFileSync(join(dir, "page.html"), "utf8")).toBe('<div style="margin: 8px"></div>');
    expect(r.stdout).toMatch(/6px.*--at-space-1.*2px/);
    expect(r.stdout).toMatch(/#5b3cc4.*--at-color-primary/);
    expect(r.stdout).toMatch(/#123456.*nearest/);
  });

  it("SCSS variables and interpolation, strings and comments survive (review)", () => {
    const dir = tmp();
    const src = `$brand: #f3f5f9;
.a {
  color: darken($brand, 10%);
  margin: 8px /* note */ 16px;
  content: "#f3f5f9";
  padding: #{$gap} 8px;
  border-color: #F3F5F9;
}
`;
    writeFileSync(join(dir, "a.scss"), src);
    const r = run(dir, "fix", "--tokens", dir, "--write");
    expect(r.status).toBe(0);
    const out = readFileSync(join(dir, "a.scss"), "utf8");
    expect(out).toContain("$brand: #f3f5f9;");
    expect(out).toContain("margin: var(--at-space-2) /* note */ var(--at-space-4);");
    expect(out).toContain('content: "#f3f5f9";');
    expect(out).toContain("padding: #{$gap} 8px;");
    expect(out).toContain("border-color: var(--at-color-bg);");
  });

  it("a hex shared by many tokens: a short list, the ones that fit the property first (review)", () => {
    const dir = tmp();
    writeFileSync(join(dir, "a.css"), ".a { background: #fff; }\n.b { border-color: #fff; }\n");
    const r = run(dir, "fix", "--tokens", dir);
    const [bg, border] = r.stdout.split("\n").filter((l) => l.includes("#fff"));
    expect(bg).toMatch(/several tokens \(--at-color-surface[,)]/);
    expect(bg).toMatch(/\+\d+ more/);
    expect(bg).not.toContain("chart-1-on");
    // No border token is white: the surface (a gap ring) comes first.
    expect(border).toMatch(/several tokens \(--at-color-surface[,)]/);
  });

  it("8-digit hex and sub-pixel values: a note, no change", () => {
    const dir = tmp();
    writeFileSync(join(dir, "a.css"), ".a { color: #5b3cc480; padding: 1.5px; }\n");
    const r = run(dir, "fix", "--tokens", dir);
    expect(r.stdout).toMatch(/#5b3cc480.*alpha/);
    expect(r.stdout).not.toMatch(/1\.5px.*--at-space-0/);
  });

  it("a second run changes nothing", () => {
    const dir = setup();
    run(dir, "fix", "--tokens", dir, "--write");
    const once = readFileSync(join(dir, "a.css"), "utf8");
    const r = run(dir, "fix", "--tokens", dir, "--write");
    expect(r.status).toBe(0);
    expect(readFileSync(join(dir, "a.css"), "utf8")).toBe(once);
    expect(r.stdout).toContain("0 change");
  });
});
