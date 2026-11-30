import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CLI, grade } from "../grade";

const here = join(__dirname, "..", "drupal7-migrate");

/** A copy of the reference solution with one file edited. */
function solutionWith(file: string, edit: (s: string) => string): string {
  const dir = mkdtempSync(join(tmpdir(), "at-eval-"));
  cpSync(join(here, "solution"), dir, { recursive: true });
  const p = join(dir, file);
  const before = readFileSync(p, "utf8");
  const after = edit(before);
  expect(after, `edit of ${file} changed nothing`).not.toBe(before);
  writeFileSync(p, after);
  return dir;
}
const criterion = (r: ReturnType<typeof grade>, id: string) => r.criteria.find((x) => x.id === id)!;

describe("drupal7-migrate grader", () => {
  it("grader fails the untouched fixture and lists legacy classes", () => {
    const r = grade(join(here, "fixture"));
    expect(r.ok).toBe(false);
    const c = criterion(r, "check --migrate");
    expect(c.ok).toBe(false);
    for (const name of ["navbar-vertical", "btn-primary", "table-vcenter", "--adtrue-c-online", "fa-plus"]) expect(c.detail + "\n").toContain(name);
  });

  it("grader passes the reference solution", () => {
    const r = grade(join(here, "solution"));
    expect(r.criteria.filter((x) => !x.ok)).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it("grader fails a solution that drops a form field", () => {
    const dir = solutionWith("template.php", (s) => s.replace(/\$form\['note'\] = array\([\s\S]*?\);\n/, ""));
    const r = grade(dir);
    expect(r.ok).toBe(false);
    expect(criterion(r, "structure kept and converted").detail).toContain("note");
  });

  it("review: rendered HTML with legacy markup (form not switched on) fails the rendered-HTML criterion", () => {
    const dir = solutionWith("template.php", (s) => s.replace("$form['#adtrue_ui'] = TRUE;", ""));
    const c = criterion(grade(dir), "rendered HTML passes adtrue-ui check");
    expect(c.ok).toBe(false);
    expect(c.detail).toContain("form-item");
    expect(c.detail).toContain("btn-primary");
  });

  it("review: a CLI that prints something other than JSON is a failed criterion, not a crash", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-eval-cli-"));
    const fake = join(dir, "fake-cli.mjs");
    writeFileSync(fake, 'process.stdout.write("Segmentation fault\\n"); process.exit(1);\n');
    const r = grade(join(here, "solution"), { cli: [process.execPath, fake] });
    const c = criterion(r, "check --migrate");
    expect(c.ok).toBe(false);
    expect(c.detail).toContain("Segmentation fault");
    expect(r.ok).toBe(false);
  });

  it("review: the CLI criterion runs the checker from source, like the rendered-HTML criterion", () => {
    expect(CLI[CLI.length - 1]).toBe(join(__dirname, "..", "..", "packages", "lint", "src", "cli.ts"));
  });

  it("review: a list with no rows fails (data-label check needs cells)", () => {
    const dir = solutionWith("templates/screen-list.tpl.php", (s) => s.replace(/<tbody>[\s\S]*<\/tbody>/, "<tbody></tbody>"));
    const c = criterion(grade(dir), "structure kept and converted");
    expect(c.ok).toBe(false);
    expect(c.detail).toContain("list: no table rows");
  });

  it("review: a field whose #type changed fails (TASK.md: keep every field and its #type)", () => {
    const dir = solutionWith("template.php", (s) => s.replace(/('#type' => )'textarea'/, "$1'textfield'"));
    const c = criterion(grade(dir), "structure kept and converted");
    expect(c.ok).toBe(false);
    expect(c.detail).toContain("note");
  });
});
