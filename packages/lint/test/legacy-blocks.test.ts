import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { legacyBlocks, splitLegacyBlocks, unknownIgnoreRules } from "../src/ignore-comments";
import type { Finding } from "../src/scan";

const f = (line: number): Finding => ({ file: "a.inc", line, column: 1, ruleId: "AT-MIGRATE-01", level: "error", message: "x", fix: "" });
const lines = (n: number, marks: Record<number, string>) => Array.from({ length: n }, (_, i) => marks[i + 1] ?? `$x${i + 1} = 1;`).join("\n");

describe("legacy-start / legacy-end blocks (55)", () => {
  it("findings inside a block are legacy, the rest are kept", () => {
    const text = lines(10, { 3: "// adtrue-ui: legacy-start", 7: "// adtrue-ui: legacy-end" });
    expect(legacyBlocks(text)).toEqual([{ from: 3, to: 7 }]);
    const r = splitLegacyBlocks(text, [f(5), f(9)]);
    expect(r.legacy.map((x) => x.line)).toEqual([5]);
    expect(r.kept.map((x) => x.line)).toEqual([9]);
  });

  it("every comment form is read", () => {
    for (const [a, b] of [["/* adtrue-ui: legacy-start */", "/* adtrue-ui: legacy-end */"], ["<!-- adtrue-ui: legacy-start -->", "<!-- adtrue-ui: legacy-end -->"], ["{# adtrue-ui: legacy-start #}", "{# adtrue-ui: legacy-end #}"], ["# adtrue-ui: legacy-start", "# adtrue-ui: legacy-end"]])
      expect(legacyBlocks(lines(5, { 2: a, 4: b }))).toEqual([{ from: 2, to: 4 }]);
  });

  it("an unclosed legacy-start runs to the end of the file and is reported", () => {
    const text = lines(6, { 2: "// adtrue-ui: legacy-start" });
    expect(legacyBlocks(text)).toEqual([{ from: 2, to: 6 }]);
    const u = unknownIgnoreRules("a.inc", text);
    expect(u).toHaveLength(1);
    expect(u[0]).toMatchObject({ ruleId: "AT-IGNORE-01", line: 2 });
    expect(u[0].message).toContain("legacy-start without legacy-end");
  });

  it("a stray legacy-end is reported; nested blocks keep the outer one", () => {
    expect(unknownIgnoreRules("a.inc", lines(4, { 2: "// adtrue-ui: legacy-end" }))[0].message).toContain("legacy-end without legacy-start");
    const nested = lines(9, { 1: "// adtrue-ui: legacy-start", 3: "// adtrue-ui: legacy-start", 5: "// adtrue-ui: legacy-end", 8: "// adtrue-ui: legacy-end" });
    expect(legacyBlocks(nested)).toEqual([{ from: 1, to: 8 }]);
  });
});

describe("check --migrate with legacy blocks (55)", () => {
  const cli = join(__dirname, "..", "dist", "cli.js");
  beforeAll(() => execFileSync("pnpm", ["build"], { cwd: join(__dirname, ".."), stdio: "ignore" }));

  it("findings in a block are not counted; the file is clean", () => {
    const d = mkdtempSync(join(tmpdir(), "at-lb-"));
    writeFileSync(join(d, "a.inc"), "<?php\nif (!adtrue_ui_enabled()) {\n  // adtrue-ui: legacy-start\n  $o = '<a class=\"btn\" href=\"#\">x</a>';\n  // adtrue-ui: legacy-end\n}\n$o = '<a class=\"at-btn\" href=\"#\">x</a>';\n");
    const r = spawnSync("node", [cli, "check", d, "--migrate", "--format", "json"], { encoding: "utf8" });
    expect(r.status).toBe(0);
    const j = JSON.parse(r.stdout);
    expect(j.progress.clean).toBe(1);
    expect(j.progress.legacyTheme).toMatchObject({ files: 0, blocks: 1, findings: 1 });
    const t = spawnSync("node", [cli, "check", d, "--migrate"], { encoding: "utf8" });
    expect(t.stderr).toContain("legacy theme: 0 files, 1 blocks, 1 findings (not counted)");
  });
});
