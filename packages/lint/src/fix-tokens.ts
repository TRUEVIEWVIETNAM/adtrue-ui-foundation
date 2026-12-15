import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import postcss, { type Declaration } from "postcss";
import scss from "postcss-scss";
import tokens from "../../tokens/dist/tokens.json" with { type: "json" };
import map from "./migrate-map.json" with { type: "json" };
import { filesUnder } from "./files";

export const FIX_USAGE = "usage: adtrue-ui fix --tokens <path...> [--write]\n";

type Token = { type: string; light: string; tier: string; cssVar: string };
const all = Object.entries(tokens as Record<string, Token>).filter(([, t]) => t.tier === "semantic");
const px = (v: string) => (/^\d+(?:\.\d+)?px$/.test(v) ? parseFloat(v) : undefined);
/** px tokens of one scale (space-*, font-size-* without the table-only size). */
const scale = (prefix: string, skip: string[] = []) =>
  all.filter(([n]) => n.startsWith(prefix) && !skip.includes(n)).flatMap(([, t]) => (px(t.light) !== undefined ? [{ v: px(t.light)!, cssVar: t.cssVar }] : []));
const SPACE = scale("space-");
// font-size-table equals font-size-md (14px) but belongs to tables: 14px becomes font-size-md.
const FONT = scale("font-size-", ["font-size-table"]);
const hex6 = (h: string) => {
  const x = h.replace("#", "").toLowerCase();
  return "#" + (x.length === 3 ? [...x].map((c) => c + c).join("") : x);
};
const COLORS = all.filter(([, t]) => t.type === "color" && /^#[0-9a-f]{6}$/i.test(t.light)).map(([, t]) => ({ hex: t.light.toLowerCase(), cssVar: t.cssVar }));
const VARS = new Map(
  (map as { entries: { from: string; kind: string; to?: string }[] }).entries.filter((e) => e.kind === "var" && e.to?.startsWith("--")).map((e) => [e.from, e.to!]),
);

const SPACING_PROP = /^(?:(?:margin|padding|inset|scroll-margin|scroll-padding)(?:-[a-z-]+)?|gap|row-gap|column-gap|top|right|bottom|left)$/;

/**
 * Apply `fn` to the parts of a value outside parentheses, quoted strings and comments
 * (calc(), var(), url(), quoted strings and CSS comments stay as written).
 */
function topLevel(value: string, fn: (part: string) => string): string {
  let out = "";
  let part = "";
  let i = 0;
  const flush = () => {
    out += fn(part);
    part = "";
  };
  while (i < value.length) {
    const ch = value[i];
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < value.length && value[j] !== ch) j += value[j] === "\\" ? 2 : 1;
      flush();
      out += value.slice(i, j + 1);
      i = j + 1;
    } else if (ch === "/" && value[i + 1] === "*") {
      const j = value.indexOf("*/", i + 2);
      const end = j === -1 ? value.length : j + 2;
      flush();
      out += value.slice(i, end);
      i = end;
    } else if (ch === "(") {
      // The function name belongs with the parenthesis: leave it unchanged, with everything up to the matching ")".
      const name = /[\w-]*$/.exec(part)![0];
      part = part.slice(0, part.length - name.length);
      flush();
      let depth = 0;
      let j = i;
      for (; j < value.length; j++) {
        if (value[j] === "(") depth++;
        else if (value[j] === ")" && --depth === 0) break;
      }
      out += name + value.slice(i, j + 1);
      i = j + 1;
    } else {
      part += ch;
      i++;
    }
  }
  flush();
  return out;
}

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dist = (a: string, b: string) => Math.round(Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])));

interface Note {
  line: number;
  text: string;
}

/** Rewrite one declaration's value; notes for values left alone. */
function fixValue(decl: Declaration, notes: Note[]): string {
  const line = decl.source?.start?.line ?? 0;
  const prop = decl.prop.toLowerCase();
  let value = decl.value.replace(/var\(\s*(--adtrue-[\w-]+)/g, (m, name: string) => (VARS.has(name) ? `var(${VARS.get(name)}` : m));
  const scaleFor = SPACING_PROP.test(prop) ? SPACE : prop === "font-size" ? FONT : undefined;
  value = topLevel(value, (part) => {
    let p = part;
    if (scaleFor) {
      p = p.replace(/(^|[\s,/])(\d*\.?\d+)px(?=$|[\s,/!])/g, (m, pre: string, n: string) => {
        const v = parseFloat(n);
        if (v === 0) return m;
        const hit = scaleFor.find((t) => t.v === v);
        if (hit) return `${pre}var(${hit.cssVar})`;
        const near = [...scaleFor].sort((a, b) => Math.abs(a.v - v) - Math.abs(b.v - v) || a.v - b.v)[0];
        // Under 2px: a hairline, not spacing; nothing useful to suggest.
        if (near.v === 0) return m;
        notes.push({ line, text: `${prop}: ${n}px has no exact token; nearest ${near.cssVar} (${near.v}px), off by ${Math.abs(near.v - v)}px` });
        return m;
      });
    }
    return p.replace(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b/gi, (m) => {
      if (m.length === 5 || m.length === 9) {
        notes.push({ line, text: `${prop}: ${m} has alpha; not changed, use color-mix(in srgb, var(--at-color-…) N%, transparent)` });
        return m;
      }
      const h = hex6(m);
      const hits = COLORS.filter((c) => c.hex === h);
      if (hits.length === 1) return `var(${hits[0].cssVar})`;
      if (hits.length > 1) {
        // The tokens that fit the property first (surfaces for backgrounds and rings, text for color),
        // data palettes (chart and category colors) last; three named, the rest counted.
        const fits = /^color$|^fill$|^stroke$/.test(prop) ? /text|-on-/ : /surface|-bg\b|border/;
        const rank = (c: { cssVar: string }) => (fits.test(c.cssVar) ? 0 : 1) + (/chart-|category-/.test(c.cssVar) ? 2 : 0);
        const ranked = [...hits].sort((a, b) => rank(a) - rank(b));
        const more = ranked.length > 3 ? ` +${ranked.length - 3} more` : "";
        notes.push({ line, text: `${prop}: ${m} matches several tokens (${ranked.slice(0, 3).map((c) => c.cssVar).join(", ")}${more}); not changed, pick the one whose meaning fits` });
      }
      else {
        const near = [...COLORS].sort((a, b) => dist(a.hex, h) - dist(b.hex, h))[0];
        notes.push({ line, text: `${prop}: ${m} has no exact token; nearest ${near.cssVar} (${near.hex}), RGB distance ${dist(near.hex, h)}` });
      }
      return m;
    });
  });
  return value;
}

/** One stylesheet: the rewritten text and the notes on what was left alone. */
export function fixTokens(text: string, file: string): { text: string; notes: Note[] } {
  const notes: Note[] = [];
  const root = (/\.scss$/i.test(file) ? scss : postcss).parse(text, { from: file });
  root.walkDecls((decl) => {
    // Token definitions (and overrides of them) stay as written. Sass variables ($brand) feed Sass functions
    // (darken(), mix()) that cannot take var(); interpolation (#{…}) is resolved by Sass: both stay as written.
    if (decl.prop.startsWith("--at-") || decl.prop.startsWith("$") || decl.prop.startsWith("@") || decl.value.includes("#{")) return;
    // A value with comments keeps them in raws.value.raw: rewrite that, so the comments survive.
    const raw = (decl.raws as { value?: { value: string; raw: string } }).value;
    const next = fixValue(decl, notes);
    if (next === decl.value) return;
    const nextRaw = raw && raw.value === decl.value ? fixValue(Object.assign(decl.clone(), { value: raw.raw }), []) : undefined;
    decl.value = next;
    if (nextRaw !== undefined) (decl.raws as { value?: { value: string; raw: string } }).value = { value: next, raw: nextRaw };
  });
  return { text: root.toString(/\.scss$/i.test(file) ? scss.stringify : undefined), notes };
}

/** `adtrue-ui fix --tokens <paths> [--write]`: a diff by default, files rewritten with --write. Stylesheets only. */
export function runFix(args: string[], cwd: string): number {
  let tokensMode = false;
  let write = false;
  const paths: string[] = [];
  for (const a of args) {
    if (a === "--tokens") tokensMode = true;
    else if (a === "--write") write = true;
    else if (a.startsWith("--")) {
      process.stderr.write(`adtrue-ui fix: unknown argument ${a}\n${FIX_USAGE}`);
      return 2;
    } else paths.push(a);
  }
  if (!tokensMode || !paths.length) {
    process.stderr.write(FIX_USAGE);
    return 2;
  }
  const missing = paths.filter((p) => !existsSync(resolve(cwd, p)));
  if (missing.length) {
    process.stderr.write(`adtrue-ui fix: path not found: ${missing.join(", ")}\n`);
    return 2;
  }
  let changes = 0;
  let changedFiles = 0;
  for (const file of filesUnder(paths.map((p) => resolve(cwd, p)), (p) => /\.s?css$/i.test(p))) {
    if (!/\.s?css$/i.test(file)) continue;
    const name = relative(cwd, file) || file;
    const before = readFileSync(file, "utf8");
    const { text: after, notes } = fixTokens(before, file);
    if (after !== before) {
      const a = before.split("\n");
      const b = after.split("\n");
      const out = [`--- ${name}`, `+++ ${name}`];
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if (a[i] === b[i]) continue;
        changes++;
        out.push(`@@ line ${i + 1} @@`);
        if (a[i] !== undefined) out.push(`-${a[i]}`);
        if (b[i] !== undefined) out.push(`+${b[i]}`);
      }
      process.stdout.write(out.join("\n") + "\n");
      changedFiles++;
      if (write) writeFileSync(file, after);
    }
    for (const n of notes) process.stdout.write(`${name}:${n.line}  note  ${n.text}\n`);
  }
  process.stdout.write(`adtrue-ui fix --tokens: ${changes} change(s) in ${changedFiles} file(s)${write ? "" : " (dry run; add --write to apply)"}\n`);
  return 0;
}
