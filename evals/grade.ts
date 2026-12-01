/**
 * Grades an agent's output for one eval task.
 * Usage: pnpm --filter evals grade <task> <output dir> [--json] [--shots <dir>]   (exit 0 = pass)
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { screenshot } from "./lib/browser";
import { grade } from "./lib/grade";
import { tasks } from "./tasks";

const [id, out, ...rest] = process.argv.slice(2);
const task = tasks[id ?? ""];
if (!task || !out) {
  process.stderr.write(`usage: grade <task> <output dir> [--json] [--shots <dir>]\ntasks: ${Object.keys(tasks).join(", ")}\n`);
  process.exit(2);
}
const json = rest.includes("--json");
const shots = rest.includes("--shots") ? resolve(rest[rest.indexOf("--shots") + 1]) : undefined;
const report = await grade(task, out);
if (shots) {
  // Screenshots for a person to compare with the demo screen (not part of pass/fail).
  mkdirSync(shots, { recursive: true });
  const { readFileSync } = await import("node:fs");
  const demo = readFileSync(join(import.meta.dirname, "..", "apps", "demo-html", "screens", `${task.demo}.html`), "utf8");
  for (const w of [360, 1280]) await screenshot(demo, w, join(shots, `demo-${task.demo}-${w}.png`));
  const { mkdtempSync, cpSync, rmSync } = await import("node:fs");
  const work = mkdtempSync(join(import.meta.dirname, ".work", `${task.id}-shots-`));
  try {
    cpSync(resolve(out), work, { recursive: true });
    for (const p of await task.render(work)) for (const w of [360, 1280]) await screenshot(p.html, w, join(shots, `${p.name}-${w}.png`));
  } catch (e) {
    process.stderr.write(`screenshots skipped: ${(e as Error).message}\n`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
if (json) process.stdout.write(JSON.stringify(report, null, 2) + "\n");
else {
  process.stdout.write(`| Criterion | Result |\n|---|---|\n`);
  for (const c of report.criteria) process.stdout.write(`| ${c.name} | ${c.pass ? "PASS" : "FAIL"} |\n`);
  for (const c of report.criteria.filter((x) => !x.pass)) process.stdout.write(`\nFAIL ${c.name}\n${c.details.map((d) => `  ${d}`).join("\n")}\n`);
  process.stdout.write(`\nRESULT: ${report.pass ? "pass" : "fail"}\n`);
}
process.exit(report.pass ? 0 : 1);
