import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import task from "../go-settings/task";
import { grade } from "../lib/grade";

const hasGo = spawnSync("go", ["version"]).status === 0;
if (!hasGo) console.warn("go-settings eval tests skipped: Go is not installed");
const here = join(__dirname, "..", "go-settings");
const TPL = "templates/settings.html";
function solutionWith(edit: (s: string) => string): string {
  const dir = mkdtempSync(join(tmpdir(), "at-eval-go-"));
  cpSync(join(here, "solution"), dir, { recursive: true });
  const p = join(dir, TPL);
  const before = readFileSync(p, "utf8");
  const after = edit(before);
  expect(after, "edit changed nothing").not.toBe(before);
  writeFileSync(p, after);
  return dir;
}
const crit = async (dir: string, name: string) => {
  const c = (await grade(task, dir)).criteria.find((x) => x.name === name)!;
  return { pass: c.pass, detail: c.details.join("\n") };
};

describe.skipIf(!hasGo)("go-settings eval", () => {
  it("go-settings: solution passes", async () => {
    const r = await grade(task, join(here, "solution"));
    expect(r.criteria.filter((c) => !c.pass)).toEqual([]);
  });

  it("fixture fails", async () => {
    expect((await grade(task, join(here, "fixture"))).pass).toBe(false);
  });

  it("an inline style fails", async () => {
    const c = await crit(solutionWith((s) => s.replace('<section class="at-card"', '<section style="margin: 0" class="at-card"')), "structure");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("style=");
  });

  it("saved page without status alert fails", async () => {
    const c = await crit(solutionWith((s) => s.replace('role="status"', "")), "structure");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("saved");
  });

  it("a main.go that prints a ready-made page cannot pass: the harness files are restored", async () => {
    const dir = mkdtempSync(join(tmpdir(), "at-eval-go-fake-"));
    cpSync(join(here, "fixture"), dir, { recursive: true });
    // The perfect page, rendered once from the reference solution, printed by a fake main.go; the template stays untouched.
    for (const [file, args] of [["perfect.html", ["-render"]], ["perfect-saved.html", ["-render", "-saved"]]] as const) {
      writeFileSync(join(dir, file), spawnSync("go", ["run", ".", ...args], { cwd: join(here, "solution"), encoding: "utf8" }).stdout);
    }
    writeFileSync(
      join(dir, "main.go"),
      'package main\n\nimport ("fmt"; "os")\n\nfunc main() {\n\tf := "perfect.html"\n\tfor _, a := range os.Args { if a == "-saved" { f = "perfect-saved.html" } }\n\tb, _ := os.ReadFile(f)\n\tfmt.Print(string(b))\n}\n',
    );
    const r = await grade(task, dir);
    expect(r.pass).toBe(false);
    expect(r.criteria.find((c) => c.name === "structure")!.pass).toBe(false);
  });
});

