import { scanFile } from "@adtrue/lint";
import type { Guide } from "./types";

/**
 * do / example: adtrue-ui check reports nothing.
 * dont: the set of reported rule IDs equals breaks exactly ([] = a mistake lint cannot see, so the file is clean).
 */
export function lintGuideExamples(guides: Guide[]): string[] {
  const errors: string[] = [];
  for (const g of guides) {
    for (const ex of g.meta.examples) {
      const html = g.html[ex.id];
      if (html === undefined) continue;
      const name = `${g.meta.id}/${ex.id}`;
      const found = scanFile(`${ex.file}`, html);
      const allowed = new Set(ex.kind === "dont" ? (ex.breaks ?? []) : []);
      for (const f of found) if (!allowed.has(f.ruleId)) errors.push(`${name}: unexpected ${f.ruleId} (line ${f.line})`);
      const seen = new Set(found.map((f) => f.ruleId));
      for (const r of allowed) if (!seen.has(r)) errors.push(`${name}: expected ${r}, not found`);
    }
  }
  return errors;
}
