import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { init } from "../src/init";

const repo = join(__dirname, "..", "..", "..");
const tmp = () => mkdtempSync(join(tmpdir(), "adtrue-init-"));
const kit = join(repo, "ai", "consumer");

describe("adtrue-ui init", () => {
  it("init writes the three files with the ai dir", () => {
    const cwd = tmp();
    const r = init({ cwd, aiDir: "vendor/adtrue-ui/ai", kitDir: kit, targets: ["agents", "claude", "cursor"] });
    for (const f of ["AGENTS.md", ".claude/skills/adtrue-ui/SKILL.md", ".cursor/rules/adtrue-ui.mdc"]) {
      expect(existsSync(join(cwd, f)), f).toBe(true);
      expect(readFileSync(join(cwd, f), "utf8"), f).not.toContain("{{AI_DIR}}");
    }
    expect(readFileSync(join(cwd, "AGENTS.md"), "utf8")).toContain("vendor/adtrue-ui/ai/llms.txt");
    expect(r.written.length).toBe(3);
  });

  it("init keeps existing content and is idempotent", () => {
    const cwd = tmp();
    writeFileSync(join(cwd, "AGENTS.md"), "# My project\n\nOwn rule.\n");
    mkdirSync(join(cwd, ".cursor", "rules"), { recursive: true });
    writeFileSync(join(cwd, ".cursor", "rules", "other.mdc"), "mine");
    const opts = { cwd, aiDir: "ai", kitDir: kit, targets: ["agents", "claude", "cursor"] as const };
    init({ ...opts, targets: [...opts.targets] });
    const second = init({ ...opts, targets: [...opts.targets] });
    const agents = readFileSync(join(cwd, "AGENTS.md"), "utf8");
    expect(agents).toContain("Own rule.");
    expect(agents.split("<!-- adtrue-ui:start -->").length - 1).toBe(1);
    expect(agents.split("<!-- adtrue-ui:end -->").length - 1).toBe(1);
    expect(readFileSync(join(cwd, ".cursor", "rules", "other.mdc"), "utf8")).toBe("mine");
    expect(second.updated).toContain("AGENTS.md");
  });

  it("cli init exits 0 and prints written paths", () => {
    const cwd = tmp();
    const r = spawnSync(process.execPath, [join(repo, "packages", "lint", "dist", "cli.js"), "init", "--ai-dir", "vendor/ai", "--only", "agents"], { cwd, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain("AGENTS.md");
    expect(readFileSync(join(cwd, "AGENTS.md"), "utf8")).toContain("vendor/ai/llms.txt");
    expect(existsSync(join(cwd, ".cursor"))).toBe(false);
  });

  it("init fills the check command the project can run", () => {
    const cwd = tmp();
    init({ cwd, aiDir: "vendor/adtrue-ui-1.0.0/ai", kitDir: kit, checkCmd: "node vendor/adtrue-ui-1.0.0/bin/adtrue-ui.mjs check", targets: ["agents", "claude", "cursor"] });
    for (const f of ["AGENTS.md", ".claude/skills/adtrue-ui/SKILL.md", ".cursor/rules/adtrue-ui.mdc"]) {
      const body = readFileSync(join(cwd, f), "utf8");
      expect(body, f).toContain("node vendor/adtrue-ui-1.0.0/bin/adtrue-ui.mjs check");
      expect(body, f).not.toContain("{{CHECK_CMD}}");
    }
  });

  it("init fills the CLI command for outdated / upgrade", () => {
    const cwd = tmp();
    init({ cwd, aiDir: "vendor/adtrue-ui-1.0.0/ai", kitDir: kit, cliCmd: "node vendor/adtrue-ui-1.0.0/bin/adtrue-ui.mjs", targets: ["agents", "claude", "cursor"] });
    for (const f of ["AGENTS.md", ".claude/skills/adtrue-ui/SKILL.md", ".cursor/rules/adtrue-ui.mdc"]) {
      const body = readFileSync(join(cwd, f), "utf8");
      expect(body, f).toContain("node vendor/adtrue-ui-1.0.0/bin/adtrue-ui.mjs check");
      expect(body, f).toContain("node vendor/adtrue-ui-1.0.0/bin/adtrue-ui.mjs upgrade");
      expect(body, f).not.toContain("{{CLI}}");
    }
  });

  it("cli init in an installed project uses the stable node_modules path and pnpm exec", () => {
    const cwd = tmp();
    cpSync(join(repo, "ai"), join(cwd, "node_modules", "@adtrue", "lint", "ai"), { recursive: true });
    const r = spawnSync(process.execPath, [join(repo, "packages", "lint", "dist", "cli.js"), "init", "--only", "agents"], { cwd, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    const agents = readFileSync(join(cwd, "AGENTS.md"), "utf8");
    expect(agents).toContain("node_modules/@adtrue/lint/ai/llms.txt");
    expect(agents).toContain("pnpm exec adtrue-ui check");
    expect(agents).toContain("pnpm exec adtrue-ui outdated");
    expect(agents).not.toContain(".pnpm");
  });

  it("cli init from @adtrue/ui (pnpm) uses the stable node_modules path, not pnpm's versioned one", () => {
    const cwd = tmp();
    cpSync(join(repo, "ai"), join(cwd, "node_modules", "@adtrue", "ui", "ai"), { recursive: true });
    writeFileSync(join(cwd, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");
    const r = spawnSync(process.execPath, [join(repo, "packages", "lint", "dist", "cli.js"), "init", "--only", "agents"], { cwd, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    const agents = readFileSync(join(cwd, "AGENTS.md"), "utf8");
    expect(agents).toContain("node_modules/@adtrue/ui/ai/llms.txt");
    expect(agents).toContain("pnpm exec adtrue-ui check");
    expect(agents).not.toContain("packages/lint");
  });

  it("cli init from @adtrue/ui with npm runs the checker through npm exec", () => {
    const cwd = tmp();
    cpSync(join(repo, "ai"), join(cwd, "node_modules", "@adtrue", "ui", "ai"), { recursive: true });
    writeFileSync(join(cwd, "package-lock.json"), "{}\n");
    const r = spawnSync(process.execPath, [join(repo, "packages", "lint", "dist", "cli.js"), "init", "--only", "agents"], { cwd, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(join(cwd, "AGENTS.md"), "utf8")).toContain("npm exec --no -- adtrue-ui check");
  });

  it("a block with a start marker but no end marker is replaced, not duplicated", () => {
    const cwd = tmp();
    writeFileSync(join(cwd, "AGENTS.md"), "# P\n\n<!-- adtrue-ui:start -->\nold half block\n");
    init({ cwd, aiDir: "ai", kitDir: kit, targets: ["agents"] });
    const agents = readFileSync(join(cwd, "AGENTS.md"), "utf8");
    expect(agents.split("<!-- adtrue-ui:start -->").length - 1).toBe(1);
    expect(agents).not.toContain("old half block");
    expect(agents).toContain("# P");
  });
});

