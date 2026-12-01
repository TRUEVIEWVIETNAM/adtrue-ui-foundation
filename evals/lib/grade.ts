import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import type { EvalTask, GradeContext, GradeReport } from "./types";

export { CLI } from "./criteria";

const work = join(import.meta.dirname, "..", ".work");

/** Grades an agent's output folder for one task. Never throws for a bad output: it fails criteria with a reason. */
export async function grade(task: EvalTask, outIn: string, opts: { cli?: string[] } = {}): Promise<GradeReport> {
  const out = resolve(outIn);
  mkdirSync(work, { recursive: true });
  const dir = mkdtempSync(join(work, `${task.id}-`));
  try {
    if (existsSync(out)) cpSync(out, dir, { recursive: true });
    // Render with the task's own harness (main.go, template.php, layout…), never with an edited copy.
    if (task.fixtureDir) for (const f of task.locked ?? []) cpSync(join(task.fixtureDir, f), join(dir, f));
    const ctx: GradeContext = { out, work: dir, pages: [], cli: opts.cli };
    if (!existsSync(out)) ctx.renderError = `output folder not found: ${out}`;
    else {
      try {
        ctx.pages = await task.render(dir);
      } catch (e) {
        ctx.renderError = String((e as Error).message ?? e).split("\n").filter(Boolean).slice(0, 4).join(" | ");
      }
    }
    const criteria = [];
    for (const c of task.criteria) {
      try {
        criteria.push({ name: c.name, ...(await c.run(ctx)) });
      } catch (e) {
        criteria.push({ name: c.name, pass: false, details: [`error: ${(e as Error).message}`] });
      }
    }
    return { task: task.id, pass: criteria.every((c) => c.pass), criteria };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
