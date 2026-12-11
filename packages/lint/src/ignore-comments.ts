import { ruleById } from "./rules";
import type { Finding } from "./scan";

const MARKER = "adtrue-ui-ignore-next-line";

interface Ignore {
  /** 1-based line of the comment. */
  line: number;
  column: number;
  /** Rule IDs named after the marker; empty means every rule. */
  ids: string[];
}

/**
 * `adtrue-ui-ignore-next-line [RULE-ID …]` in a comment of any scanned language (`//`, `/* *\/`, `<!-- -->`, `{# #}`,
 * `<?php // ?>`): the IDs run from the marker to the end of the comment or line.
 */
function ignores(text: string): Ignore[] {
  const out: Ignore[] = [];
  const lines = text.split("\n");
  lines.forEach((l, i) => {
    const at = l.indexOf(MARKER);
    if (at === -1) return;
    const rest = l.slice(at + MARKER.length).split(/\*\/|-->|#\}|\?>/)[0];
    out.push({ line: i + 1, column: at + 1, ids: rest.split(/[\s,]+/).filter((w) => /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/.test(w)) });
  });
  return out;
}

/** Findings left once every `adtrue-ui-ignore-next-line` comment has taken out the next line's findings. */
export function applyIgnoreComments(text: string, findings: Finding[]): Finding[] {
  if (!text.includes(MARKER)) return findings;
  const skip = new Map<number, string[]>();
  for (const g of ignores(text)) skip.set(g.line + 1, g.ids);
  return findings.filter((f) => {
    const ids = skip.get(f.line);
    return !(ids && (ids.length === 0 || ids.includes(f.ruleId)));
  });
}

/** AT-IGNORE-01: an ignore comment naming a rule ID the checker does not have (a typo would silently skip nothing). */
export function unknownIgnoreRules(file: string, text: string): Finding[] {
  if (!text.includes(MARKER)) return [];
  const rule = ruleById.get("AT-IGNORE-01")!;
  return ignores(text).flatMap((g) =>
    g.ids
      .filter((id) => !ruleById.has(id))
      .map((id) => ({ file, line: g.line, column: g.column, ruleId: rule.id, level: rule.level, message: `Unknown rule ID "${id}" in ${MARKER}.`, fix: rule.fix })),
  );
}
