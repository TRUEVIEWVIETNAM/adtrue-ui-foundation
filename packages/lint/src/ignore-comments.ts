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

const BLOCK = /adtrue-ui:\s*legacy-(start|end)\b/;

/** Scan of the legacy-start / legacy-end markers: blocks (1-based lines, marker lines included) and stray markers. */
function blockScan(text: string): { blocks: { from: number; to: number }[]; stray: { line: number; column: number; message: string }[] } {
  const blocks: { from: number; to: number }[] = [];
  const stray: { line: number; column: number; message: string }[] = [];
  if (!text.includes("adtrue-ui:")) return { blocks, stray };
  const lines = text.split("\n");
  let open: { line: number; column: number } | null = null;
  let depth = 0;
  lines.forEach((l, i) => {
    const m = BLOCK.exec(l);
    if (!m) return;
    if (m[1] === "start") {
      if (depth++ === 0) open = { line: i + 1, column: m.index + 1 };
    } else if (depth === 0) {
      stray.push({ line: i + 1, column: m.index + 1, message: "adtrue-ui: legacy-end without legacy-start." });
    } else if (--depth === 0) {
      blocks.push({ from: open!.line, to: i + 1 });
      open = null;
    }
  });
  if (open) {
    const o = open as { line: number; column: number };
    blocks.push({ from: o.line, to: lines.length });
    stray.push({ ...o, message: "adtrue-ui: legacy-start without legacy-end: the block runs to the end of the file." });
  }
  return { blocks, stray };
}

/**
 * Blocks of code kept for the old theme only, between `adtrue-ui: legacy-start` and `adtrue-ui: legacy-end` in a
 * comment of any language. `check --migrate` counts their findings apart, like the files under `[legacy]`.
 */
export function legacyBlocks(text: string): { from: number; to: number }[] {
  return blockScan(text).blocks;
}

/** Findings inside a legacy block, and the rest. */
export function splitLegacyBlocks(text: string, findings: Finding[]): { kept: Finding[]; legacy: Finding[] } {
  const blocks = legacyBlocks(text);
  if (!blocks.length) return { kept: findings, legacy: [] };
  const inBlock = (f: Finding) => blocks.some((b) => f.line >= b.from && f.line <= b.to);
  return { kept: findings.filter((f) => !inBlock(f)), legacy: findings.filter(inBlock) };
}

/** AT-IGNORE-01: an ignore comment naming a rule ID the checker does not have (a typo would silently skip nothing),
 *  or an unbalanced legacy-start / legacy-end marker. */
export function unknownIgnoreRules(file: string, text: string): Finding[] {
  const rule = ruleById.get("AT-IGNORE-01")!;
  const markers = blockScan(text).stray.map((s) => ({ file, line: s.line, column: s.column, ruleId: rule.id, level: rule.level, message: s.message, fix: rule.fix }));
  if (!text.includes(MARKER)) return markers;
  return [...markers, ...ignores(text).flatMap((g) =>
    g.ids
      .filter((id) => !ruleById.has(id))
      .map((id) => ({ file, line: g.line, column: g.column, ruleId: rule.id, level: rule.level, message: `Unknown rule ID "${id}" in ${MARKER}.`, fix: rule.fix })),
  )];
}
