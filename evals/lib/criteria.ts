import { spawnSync } from "node:child_process";
import { globSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { parseHTML } from "linkedom";
import { legacyFindings } from "../../packages/lint/src/migrate";
import { scanFile } from "../../packages/lint/src/scan";
import { loadPage, withPage } from "./browser";
import type { Criterion, CriterionResult, GradeContext, RenderedPage } from "./types";

const repo = join(import.meta.dirname, "..", "..");
/** The checker CLI, run from source so no stale dist/ build is graded. */
export const CLI = [process.execPath, "--import", "tsx", join(repo, "packages", "lint", "src", "cli.ts")];

const renderFailed = (ctx: GradeContext): CriterionResult | null =>
  ctx.renderError !== undefined ? { pass: false, details: [`render failed: ${ctx.renderError}`] } : null;

type CheckJson = { file: string; line: number; ruleId: string; message: string; level: string }[];

/** Runs `adtrue-ui check --format json` on the files matching `globs` in the work copy. */
export function sourcesClean(globs: string[], opts: { migrate?: boolean; name?: string } = {}): Criterion {
  return {
    name: opts.name ?? "sources pass adtrue-ui check",
    async run(ctx) {
      const files = [...new Set(globs.flatMap((g) => globSync(g, { cwd: ctx.work })))].sort();
      if (!files.length) return { pass: false, details: [`no files match ${globs.join(", ")}`] };
      const [cmd, ...args] = ctx.cli ?? CLI;
      const r = spawnSync(cmd, [...args, "check", ...files, ...(opts.migrate ? ["--migrate"] : []), "--format", "json"], { encoding: "utf8", cwd: ctx.work });
      let findings: CheckJson;
      try {
        const parsed = JSON.parse(r.stdout ?? "");
        findings = Array.isArray(parsed) ? parsed : parsed.findings;
        if (!Array.isArray(findings)) throw new Error("no findings array");
      } catch {
        const said = [r.error?.message, r.stdout, r.stderr].filter(Boolean).join("\n").trim().split("\n").slice(0, 5).join("\n");
        return { pass: false, details: [`checker did not return JSON (exit ${r.status}): ${said || "no output"}`] };
      }
      const errors = findings.filter((f) => f.level === "error");
      return { pass: r.status === 0 && errors.length === 0, details: findings.length ? findings.map((f) => `${f.file}:${f.line} ${f.ruleId} ${f.message}`) : ["0 errors"] };
    },
  };
}

/** Rendered HTML has no check finding and no legacy (Tabler/Bootstrap/Drupal) class. */
export function renderedClean(name = "rendered HTML passes adtrue-ui check"): Criterion {
  return {
    name,
    async run(ctx) {
      const failed = renderFailed(ctx);
      if (failed) return failed;
      const found = ctx.pages.flatMap((p) => [...scanFile(`${p.name}.html`, p.html), ...legacyFindings(`${p.name}.html`, p.html)].map((f) => `${p.name}: ${f.ruleId} ${f.message}`));
      return { pass: found.length === 0, details: found.length ? found : ["0 errors"] };
    },
  };
}

/** axe WCAG 2.1 A/AA on every page at each width, and no horizontal scroll at the narrowest. */
export function axeClean(widths = [360, 1280]): Criterion {
  return {
    name: "accessibility (axe WCAG 2.1 AA, no horizontal scroll)",
    async run(ctx) {
      const failed = renderFailed(ctx);
      if (failed) return failed;
      const details = await withPage(async (page) => {
        const out: string[] = [];
        for (const p of ctx.pages) {
          for (const w of widths) {
            await loadPage(page, p.html, w, p.name);
            const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
            for (const v of res.violations) out.push(`${p.name}@${w}: ${v.id} (${v.help}) ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
            if (w === Math.min(...widths)) {
              const scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
              if (scroll > 0) out.push(`${p.name}@${w}: scrolls horizontally by ${scroll}px`);
            }
          }
        }
        return out;
      });
      return { pass: details.length === 0, details: details.length ? details : ["0 violations"] };
    },
  };
}

export const doc = (html = "") => parseHTML(/<html[\s>]/i.test(html) ? html : `<!doctype html><html><body>${html}</body></html>`).document;

/** Task-specific structure: `check` returns problems (empty = pass); pages are parsed with linkedom. */
export function structure(name: string, check: (pages: Record<string, Document>, raw: RenderedPage[]) => string[]): Criterion {
  return {
    name,
    async run(ctx) {
      const failed = renderFailed(ctx);
      if (failed) return failed;
      const pages = Object.fromEntries(ctx.pages.map((p) => [p.name, doc(p.html) as unknown as Document]));
      const problems = check(pages, ctx.pages).filter(Boolean);
      return { pass: problems.length === 0, details: problems.length ? problems : ["ok"] };
    },
  };
}
