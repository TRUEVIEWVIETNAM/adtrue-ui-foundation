/**
 * Prepares an isolated folder for an agent to do one eval task: the fixture, TASK.md, ai/ and the checker CLI.
 * Usage: pnpm --filter evals prepare-run <task> <dir>
 */
import { copyFileSync, cpSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const repo = join(import.meta.dirname, "..");

export function prepare(task: string, dirIn: string): void {
  const dir = resolve(dirIn);
  const src = join(import.meta.dirname, task);
  if (!existsSync(join(src, "TASK.md"))) throw new Error(`unknown task ${task}`);
  const cli = join(repo, "packages", "lint", "dist", "cli.js");
  if (!existsSync(cli)) throw new Error("packages/lint/dist/cli.js is missing: run pnpm build");
  mkdirSync(join(dir, "bin"), { recursive: true });
  cpSync(join(src, "fixture"), join(dir, "fixture"), { recursive: true });
  copyFileSync(join(src, "TASK.md"), join(dir, "TASK.md"));
  cpSync(join(repo, "ai"), join(dir, "ai"), { recursive: true });
  copyFileSync(cli, join(dir, "bin", "adtrue-ui.mjs"));
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const [task, dir] = process.argv.slice(2);
  if (!task || !dir) {
    process.stderr.write("usage: prepare-run <task> <dir>\n");
    process.exit(2);
  }
  prepare(task, dir);
  process.stdout.write(`prepared ${task} in ${resolve(dir)}\n`);
}
