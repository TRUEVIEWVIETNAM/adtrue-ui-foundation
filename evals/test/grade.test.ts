import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import task from "../drupal7-migrate/task";
import { CLI, grade } from "../lib/grade";
import { axeClean } from "../lib/criteria";
import { prepare } from "../prepare";

const here = join(__dirname, "..", "drupal7-migrate");
const tmp = (p = "at-eval-") => mkdtempSync(join(tmpdir(), p));

/** A copy of the reference solution with one file edited. */
function solutionWith(file: string, edit: (s: string) => string): string {
  const dir = tmp();
  cpSync(join(here, "solution"), dir, { recursive: true });
  const p = join(dir, file);
  const before = readFileSync(p, "utf8");
  const after = edit(before);
  expect(after, `edit of ${file} changed nothing`).not.toBe(before);
  writeFileSync(p, after);
  return dir;
}
type Report = Awaited<ReturnType<typeof grade>>;
const criterion = (r: Report, name: string) => {
  const c = r.criteria.find((x) => x.name === name);
  expect(c, `criterion ${name} in ${r.criteria.map((x) => x.name).join(", ")}`).toBeDefined();
  return { ...c!, detail: c!.details.join("\n") };
};

describe("drupal7-migrate grader", () => {
  it("grader fails the untouched fixture and lists legacy classes", async () => {
    const r = await grade(task, join(here, "fixture"));
    expect(r.pass).toBe(false);
    const c = criterion(r, "check --migrate");
    expect(c.pass).toBe(false);
    for (const name of ["navbar-vertical", "btn-primary", "table-vcenter", "--adtrue-c-online", "fa-plus"]) expect(c.detail + "\n").toContain(name);
  });

  it("grader passes the reference solution", async () => {
    const r = await grade(task, join(here, "solution"));
    expect(r.criteria.filter((x) => !x.pass)).toEqual([]);
    expect(r.pass).toBe(true);
  });

  it("grader fails a solution that drops a form field", async () => {
    const r = await grade(task, solutionWith("template.php", (s) => s.replace(/\$form\['note'\] = array\([\s\S]*?\);\n/, "")));
    expect(r.pass).toBe(false);
    expect(criterion(r, "structure kept and converted").detail).toContain("note");
  });

  it("rendered HTML with legacy markup (form not switched on) fails", async () => {
    const c = criterion(await grade(task, solutionWith("template.php", (s) => s.replace("$form['#adtrue_ui'] = TRUE;", ""))), "rendered HTML passes adtrue-ui check");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("form-item");
    expect(c.detail).toContain("btn-primary");
  });

  it("a CLI that prints something other than JSON is a failed criterion, not a crash", async () => {
    const dir = tmp("at-eval-cli-");
    const fake = join(dir, "fake-cli.mjs");
    writeFileSync(fake, 'process.stdout.write("Segmentation fault\\n"); process.exit(1);\n');
    const r = await grade(task, join(here, "solution"), { cli: [process.execPath, fake] });
    const c = criterion(r, "check --migrate");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("Segmentation fault");
    expect(r.pass).toBe(false);
  });

  it("the CLI criterion runs the checker from source", () => {
    expect(CLI[CLI.length - 1]).toBe(join(__dirname, "..", "..", "packages", "lint", "src", "cli.ts"));
  });

  it("a list with no rows fails", async () => {
    const c = criterion(await grade(task, solutionWith("templates/screen-list.tpl.php", (s) => s.replace(/<tbody>[\s\S]*<\/tbody>/, "<tbody></tbody>"))), "structure kept and converted");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("list: no table rows");
  });

  it("a field whose #type changed fails", async () => {
    const c = criterion(await grade(task, solutionWith("template.php", (s) => s.replace(/('#type' => )'textarea'/, "$1'textfield'"))), "structure kept and converted");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("note");
  });
});

describe("eval framework", () => {
  it("missing or broken output fails with a reason", async () => {
    // Empty output: every criterion fails, each saying why.
    const empty = await grade(task, tmp("at-eval-empty-"));
    expect(empty.pass).toBe(false);
    for (const c of empty.criteria) {
      expect(c.pass, c.name).toBe(false);
      expect(c.details[0] ?? "", c.name).toMatch(/render failed|no files/i);
    }
    // PHP syntax error: every criterion that needs the rendered pages fails with PHP's message.
    const broken = await grade(task, solutionWith("template.php", (s) => s.replace("<?php", "<?php function ((")));
    expect(broken.pass).toBe(false);
    for (const name of ["rendered HTML passes adtrue-ui check", "structure kept and converted", "accessibility (axe WCAG 2.1 AA, no horizontal scroll)"]) {
      const c = criterion(broken, name);
      expect(c.pass, name).toBe(false);
      expect(c.detail, name).toMatch(/render failed: PHP/);
    }
  });

  it("axeClean fails an unlabeled input", async () => {
    const r = await axeClean().run({ out: "", work: "", pages: [{ name: "p", html: '<main><input class="at-input" type="text"></main>' }] });
    expect(r.pass).toBe(false);
    expect(r.details.join("\n")).toMatch(/label/i);
  });

  it("prepare copies fixture, ai and the CLI but not the solution", () => {
    const dir = join(tmp(), "ws");
    prepare("drupal7-migrate", dir);
    for (const f of ["TASK.md", "fixture/template.php", "ai/llms.txt", "ai/consumer/AGENTS.md", "bin/adtrue-ui.mjs"]) expect(existsSync(join(dir, f)), f).toBe(true);
    expect(existsSync(join(dir, "solution"))).toBe(false);
  });

  it("prepared CLI runs without node_modules", () => {
    const dir = join(tmp(), "ws");
    prepare("drupal7-migrate", dir);
    const r = spawnSync(process.execPath, [join(dir, "bin", "adtrue-ui.mjs"), "check", join(dir, "fixture"), "--migrate", "--format", "json"], { cwd: dir, encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(JSON.parse(r.stdout).findings.length).toBeGreaterThan(0);
  });
});
