/**
 * Grades a converted Drupal 7 theme for the drupal7-migrate eval.
 * Usage: pnpm --filter evals grade <theme dir>   (exit 0 = pass)
 */
import { execFileSync, spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { parseHTML } from "linkedom";
import { legacyFindings } from "../packages/lint/src/migrate";
import { scanFile } from "../packages/lint/src/scan";

export interface Criterion {
  id: string;
  ok: boolean;
  detail: string;
}

const repo = join(import.meta.dirname, "..");
/** The checker CLI, run from source (as criterion 2 scans with the source), so no stale dist/ build is graded. */
export const CLI = [process.execPath, "--import", "tsx", join(repo, "packages", "lint", "src", "cli.ts")];

function render(dir: string, what: "page" | "list" | "form"): string {
  return execFileSync("php", [join(import.meta.dirname, "drupal7-migrate", "render.php"), dir, what], { encoding: "utf8" });
}

type CheckOutput = { findings: { file: string; line: number; ruleId: string; message: string }[] };

/** Parses `check --migrate --format json` output; null when it is not that JSON. */
function parseCheck(stdout: string): CheckOutput | null {
  try {
    const out = JSON.parse(stdout) as CheckOutput;
    return out && Array.isArray(out.findings) ? out : null;
  } catch {
    return null;
  }
}

/** Form fields the task keeps, each with the control its #type renders. */
const FIELDS: [string, string][] = [
  ["name", 'input[type="text"][name="name"]'],
  ["region", 'select[name="region"]'],
  ["note", 'textarea[name="note"]'],
  ["active", 'input[type="checkbox"][name="active"]'],
  ["orientation", 'input[type="radio"][name="orientation"]'],
  ["op", 'input[type="submit"][name="op"], button[type="submit"][name="op"]'],
];

export function grade(dirIn: string, opts: { cli?: string[] } = {}): { ok: boolean; criteria: Criterion[] } {
  const dir = resolve(dirIn);
  const criteria: Criterion[] = [];
  const [cmd, ...cmdArgs] = opts.cli ?? CLI;

  // 1. No legacy class, variable or icon (and no other check error) in the theme files.
  const r = spawnSync(cmd, [...cmdArgs, "check", dir, "--migrate", "--format", "json"], { encoding: "utf8", cwd: repo });
  const out = parseCheck(r.stdout ?? "");
  const errs = out?.findings ?? [];
  if (!out) {
    const said = [r.error?.message, r.stdout, r.stderr].filter(Boolean).join("\n").trim().split("\n").slice(0, 5).join("\n");
    criteria.push({ id: "check --migrate", ok: false, detail: `checker did not return JSON (exit ${r.status}): ${said || "no output"}` });
  } else {
    criteria.push({
      id: "check --migrate",
      ok: r.status === 0 && errs.length === 0,
      detail: errs.length ? errs.map((f) => `${f.file}:${f.line} ${f.ruleId} ${f.message}`).join("\n") : r.status === 0 ? "0 errors" : `exit ${r.status}: ${(r.stderr ?? "").trim()}`,
    });
  }

  // 2. Rendered HTML (page, list, form) is clean.
  let html: Record<string, string> = {};
  try {
    html = { page: render(dir, "page"), list: render(dir, "list"), form: render(dir, "form") };
    // check rules and legacy classes (Drupal's form-item, btn btn-primary… left by a form that is not switched on).
    const found = Object.entries(html).flatMap(([k, v]) => [...scanFile(`${k}.html`, v), ...legacyFindings(`${k}.html`, v)].map((f) => `${k}: ${f.ruleId} ${f.message}`));
    criteria.push({ id: "rendered HTML passes adtrue-ui check", ok: found.length === 0, detail: found.join("\n") || "0 errors" });
  } catch (e) {
    criteria.push({ id: "rendered HTML passes adtrue-ui check", ok: false, detail: `PHP render failed: ${(e as Error).message.split("\n").slice(0, 3).join(" ")}` });
  }

  // 3. Structure: app shell, table, fields; every form field kept.
  const doc = (s = "") => parseHTML(`<!doctype html><html><body>${s}</body></html>`).document;
  const page = doc(html.page);
  const list = doc(html.list);
  const form = doc(html.form);
  const fields = FIELDS.filter(([, sel]) => !form.querySelector(sel)).map(([n]) => n);
  const cells = [...list.querySelectorAll("table.at-table tbody td")];
  const structure = [
    page.querySelector(".at-shell main.at-shell__main") ? "" : "page: no .at-shell with main.at-shell__main",
    page.querySelector('.at-sidebar__item[aria-current="page"]') ? "" : "page: no current sidebar item",
    list.querySelector("table.at-table") ? "" : "list: no table.at-table",
    cells.length ? "" : "list: no table rows",
    cells.every((td) => td.getAttribute("data-label")) ? "" : "list: cells without data-label",
    form.querySelector(".at-field") ? "" : "form: no .at-field",
    fields.length ? `form: missing fields or changed #type: ${fields.join(", ")}` : "",
  ].filter(Boolean);
  criteria.push({ id: "structure kept and converted", ok: structure.length === 0, detail: structure.join("\n") || "ok" });

  // 4. CSS uses tokens only (no color literals): covered by AT-COLOR-* in check, reported on its own.
  const colors = errs.filter((f) => f.ruleId.startsWith("AT-COLOR"));
  criteria.push({ id: "CSS uses tokens only", ok: colors.length === 0, detail: colors.map((f) => `${f.file}:${f.line} ${f.message}`).join("\n") || "ok" });

  return { ok: criteria.every((c) => c.ok), criteria };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const dir = process.argv[2];
  if (!dir) {
    process.stderr.write("usage: grade <theme dir>\n");
    process.exit(2);
  }
  const res = grade(dir);
  for (const c of res.criteria) process.stdout.write(`${c.ok ? "PASS" : "FAIL"}  ${c.id}\n${c.ok ? "" : c.detail.replace(/^/gm, "      ") + "\n"}`);
  process.stdout.write(res.ok ? "RESULT: pass\n" : "RESULT: fail\n");
  process.exit(res.ok ? 0 : 1);
}
