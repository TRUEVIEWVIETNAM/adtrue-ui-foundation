import { classHelpersIn, type MigrateContext } from "./context";
import map from "./migrate-map.json" with { type: "json" };
import type { Finding } from "./scan";

export interface MigrateEntry {
  from: string;
  kind: "class" | "var" | "icon";
  source: string;
  to: string | null;
  note: string;
}
interface Prefix {
  from: string;
  kind: "class" | "var" | "icon";
  source: string;
  /** Optional: the whole name must match this pattern too (keeps a project's own box-… or col-… class out). */
  match?: string;
  note: string;
}

const entries = map.entries as MigrateEntry[];
const prefixes = (map.prefixes as Prefix[]).slice().sort((a, b) => b.from.length - a.from.length);
const exact = new Map<string, MigrateEntry>();
for (const e of entries) if (!exact.has(`${e.kind}:${e.from}`)) exact.set(`${e.kind}:${e.from}`, e);

/** The map entry for a legacy class / var / icon, falling back to the longest matching prefix rule. */
export function lookup(kind: MigrateEntry["kind"], name: string): MigrateEntry | undefined {
  const hit = exact.get(`${kind}:${name}`);
  if (hit) return hit;
  const p = prefixes.find((x) => x.kind === kind && name.startsWith(x.from) && (!x.match || new RegExp(`^(?:${x.match})$`).test(name)));
  return p ? { from: name, kind, source: p.source, to: null, note: p.note } : undefined;
}

/** Font Awesome names are icons; everything else in a class list is a class. */
const kindOf = (name: string): MigrateEntry["kind"] => (name === "fa" || name.startsWith("fa-") ? "icon" : "class");

/** Start offset of every line, computed once per file. */
function lineStarts(text: string): number[] {
  const starts = [0];
  for (let i = text.indexOf("\n"); i !== -1; i = text.indexOf("\n", i + 1)) starts.push(i + 1);
  return starts;
}

/** 1-based line and column of an offset (binary search in the line starts). */
function position(starts: number[], offset: number) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= offset) lo = mid;
    else hi = mid - 1;
  }
  return { line: lo + 1, column: offset - starts[lo] + 1 };
}

/** Advice for a Tailwind spacing / layout utility that has no AdTRUE class of its own. */
const TW_SPACING = "Tailwind spacing / layout utility: rely on the component's own spacing, at-stack (at-stack--gap-*), or var(--at-space-*).";

function finding(file: string, starts: number[], offset: number, e: MigrateEntry, ctx?: MigrateContext): Finding {
  const what = e.kind === "var" ? "CSS variable" : e.kind === "icon" ? "icon class" : "class";
  const use = e.to ? (e.kind === "icon" ? `Use the at-icon "${e.to}".` : `Use "${e.to}".`) : "";
  // In a Tailwind project a name shared with Bootstrap / Tabler (card, badge, mb-3) is a Tailwind or project utility.
  if (ctx?.tailwind && e.kind === "class" && !e.source.startsWith("adtrue")) {
    const own = ctx.projectUtilities.includes(e.from);
    return {
      file,
      ...position(starts, offset),
      ruleId: "AT-MIGRATE-01",
      level: "error",
      message: `Class "${e.from}" (${own ? "project @utility" : "Tailwind / project utility"}) is not an AdTRUE UI class.`,
      fix: use || TW_SPACING,
    };
  }
  return {
    file,
    ...position(starts, offset),
    ruleId: "AT-MIGRATE-01",
    level: "error",
    message: `Legacy ${what} "${e.from}" (${e.source}).`,
    fix: [use, e.note].filter(Boolean).join(" "),
  };
}

/**
 * Legacy class families whose names are built from a variable (`bg-<?php print $tone; ?>`, `'btn-' . $variant`):
 * the full name is unknown, the family is enough to know it must go.
 */
const FAMILIES: MigrateEntry[] = [
  { from: "bg-…", kind: "class", source: "bootstrap5", to: null, note: "Background built from a variable: page and card backgrounds stay neutral; show state with at-status (dot + text), at-badge or at-alert (light variants)." },
  { from: "text-…", kind: "class", source: "bootstrap5", to: null, note: "Text utility built from a variable: color and alignment come from the components and tokens; show state with at-status (dot + text)." },
  { from: "btn-…", kind: "class", source: "bootstrap5", to: null, note: "Button variant built from a variable: use at-btn with a variant (at-btn--filled, --light, --outline, --subtle) and a color (--danger, --success…)." },
  { from: "badge-…", kind: "class", source: "bootstrap5", to: null, note: "Badge variant built from a variable: use at-badge and its modifier (see ai/components/badge.md)." },
  { from: "alert-…", kind: "class", source: "bootstrap5", to: null, note: "Alert tone built from a variable: use at-alert with at-alert--<tone> (info, success, warning, danger)." },
];
const family = (name: string) => FAMILIES.find((f) => name.startsWith(f.from.slice(0, -1)));

/** Drupal core classes the migration recipe keeps, and the AdTRUE class each one may sit next to. */
const DRUPAL_KEPT_CLASSES: Record<string, RegExp> = {
  "form-item": /^at-/,
  "form-wrapper": /^at-/,
  // file.js and AJAX uploads find the input by it.
  "form-file": /^at-upload__input$/,
};

/** Blank out template expressions (PHP, Blade, Go, JSX) so their contents are never read as classes. */
const blankExpr = (s: string) => s.replace(/<\?(?:php|=)?[\s\S]*?\?>|\{\{[\s\S]*?\}\}|\{[^{}]*\}/g, (m) => " ".repeat(m.length));
/** Blank out PHP variables interpolated in a string literal ("btn-$type", "{$x}"). */
const blankVars = (s: string) => s.replace(/\{\$[^}]*\}|\$\w+(?:->\w+|\[[^\]]*\])*/g, (m) => " ".repeat(m.length));

/** How far a bracket or string is followed (keeps a scan of an unbalanced file linear). */
const SPAN = 10000;

/** Offset of the bracket closing the one at `open` (string literals skipped); the end of the span when unbalanced. */
function closing(text: string, open: number): number {
  const end = Math.min(text.length, open + SPAN);
  let depth = 0;
  for (let i = open; i < end; i++) {
    const c = text[i];
    if (c === "'" || c === '"') {
      i = stringEnd(text, i);
      continue;
    }
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return end;
}

/** Offset of the quote closing the string literal that opens at `open`; the end of the span when unterminated. */
function stringEnd(text: string, open: number): number {
  const end = Math.min(text.length, open + SPAN);
  for (let i = open + 1; i < end; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === text[open]) return i;
  }
  return end;
}

/** String literals ('…' / "…") in a span of code, with their content offsets. */
function* literals(text: string, from: number, to: number): Generator<{ value: string; offset: number }> {
  for (const m of text.slice(from, to).matchAll(/(['"])((?:\\.|(?!\1)[^\\])*)\1/g)) yield { value: m[2], offset: from + m.index! + 1 };
}

/**
 * Legacy classes, CSS variables and icons in one file (AT-MIGRATE-01): class attributes (also around inline PHP
 * and escaped inside PHP strings), FAPI `'class' => array(...)` / `['class'][] = '…'` / `['classes_array'][] = '…'`,
 * jQuery addClass/removeClass/toggleClass/hasClass and classList calls, `var(--adtrue-…)`, selectors in CSS files
 * and in `<style>` blocks, and legacy families built from a variable (`bg-<?php print $tone; ?>`).
 */
export function legacyFindings(file: string, raw: string, ctx?: MigrateContext): Finding[] {
  const out: Finding[] = [];
  const seen = new Set<number>();
  const starts = lineStarts(raw);
  const text = raw.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, (m) => " ".repeat(m.length));
  const report = (name: string, offset: number, kind: MigrateEntry["kind"] = kindOf(name)) => {
    // AdTRUE classes are current, except the ones renamed in 1.0 (an exact map entry).
    if ((name.startsWith("at-") && !exact.has(`class:${name}`)) || seen.has(offset)) return;
    const e = kind === "class" && name.endsWith("-") ? family(name) : lookup(kind, name);
    if (!e) return;
    seen.add(offset);
    out.push(finding(file, starts, offset, e, ctx));
  };
  const tokens = (value: string, offset: number) => {
    const words = [...blankExpr(value).matchAll(/[A-Za-z][\w-]*/g)];
    // Drupal's own field classes stay next to at-field: misc/states.js and autocomplete find fields by them.
    // form-wrapper also stays next to any AdTRUE class (the recipe's containers and fieldsets): #states finds it.
    // form-file stays on the at-upload__input the recipe makes of a file element.
    const kept = (name: string) => DRUPAL_KEPT_CLASSES[name] && words.some((w) => DRUPAL_KEPT_CLASSES[name].test(w[0]));
    for (const m of words) if (!kept(m[0])) report(m[0], offset + m.index!);
  };
  const literalTokens = (from: number, to: number) => {
    for (const s of literals(text, from, to)) tokens(blankVars(s.value), s.offset);
  };
  const cssSelectors = (css: string, base: number) => {
    // selectors: class names outside declaration blocks
    for (const block of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
      for (const m of block[1].matchAll(/\.([A-Za-z][\w-]*)/g)) report(m[1], base + block.index! + m.index! + 1);
    }
  };
  const isCss = /\.(css|scss)$/i.test(file);

  if (!isCss) {
    // class="…" / className="…" (values may hold inline PHP), also escaped in PHP strings: class=\"…\"
    // PHP variables in a class string built by concatenation ('<a class="seg' . ($active ? …) . '"') are not classes.
    for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*(\\?["'])((?:(?!\1)[^<]|<\?[\s\S]*?\?>)*)\1/g)) tokens(blankVars(blankExpr(m[2])), m.index! + m[0].length - m[1].length - m[2].length);
    // FAPI / preprocess: 'class' => array(…) | […] | 'a b', ['class'] = …, ['classes_array'] = array(…)
    for (const m of text.matchAll(/(?:['"](?:class|classes_array)['"]\s*=>|\[\s*['"](?:class|classes_array)['"]\s*\]\s*=(?![=>]))\s*(array\s*\(|\[|['"])/g)) {
      const open = m.index! + m[0].length - 1;
      literalTokens(open, Math.min((m[1] === "'" || m[1] === '"' ? stringEnd(text, open) : closing(text, open)) + 1, text.length));
    }
    // FAPI / preprocess: $el['#attributes']['class'][] = 'a'; $variables['classes_array'][] = 'a';
    for (const m of text.matchAll(/\[\s*['"](?:class|classes_array)['"]\s*\]\s*\[\s*\]\s*=\s*/g)) {
      const at = m.index! + m[0].length;
      const lit = /^(['"])((?:\\.|(?!\1)[^\\])*)\1/.exec(text.slice(at, at + 500));
      if (lit) tokens(blankVars(lit[2]), at + 1);
    }
    // jQuery: .addClass('a b') / .removeClass / .toggleClass / .hasClass; DOM: classList.add('a', 'b') / remove / toggle / contains / replace
    for (const m of text.matchAll(/\.(?:(?:add|remove|toggle|has)Class|classList\s*\.\s*(?:add|remove|toggle|contains|replace))\s*\(/g)) {
      const open = m.index! + m[0].length - 1;
      literalTokens(open, closing(text, open) + 1);
    }
    // <style> blocks in templates
    for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)) cssSelectors(m[1], m.index! + m[0].indexOf(">") + 1);
  } else {
    cssSelectors(text, 0);
  }
  for (const m of text.matchAll(/var\(\s*(--[A-Za-z][\w-]*)/g)) report(m[1], m.index! + m[0].indexOf(m[1]), "var");
  if (!isCss) out.push(...materialFindings(file, text, starts, seen));
  if (!isCss && !/\.(?:html?|twig|vue|svelte)$/i.test(file)) out.push(...stringListFindings(file, text, starts, seen, new Set([...(ctx?.classHelpers ?? []), ...classHelpersIn(raw)])));
  return out.sort((a, b) => a.line - b.line || a.column - b.column);
}

const CLASS_WORD = /^[A-Za-z][\w-]*$/;
/** A legacy class name, or the start of a legacy family ("col-md-", "btn-") when the name ends with "-". */
function legacyEntry(name: string): MigrateEntry | undefined {
  if (name.startsWith("at-") && !exact.has(`class:${name}`)) return undefined;
  if (!name.endsWith("-")) return lookup("class", name);
  const f = family(name) ?? lookup("class", `${name}1`) ?? lookup("class", `${name}6`);
  return f && { ...f, from: name };
}

function warn(file: string, starts: number[], offset: number, message: string, fix: string): Finding {
  return { file, ...position(starts, offset), ruleId: "AT-MIGRATE-03", level: "warn", message, fix };
}

/** Name of the function whose argument list holds `at` (scanning back over balanced brackets), or "". */
function callee(text: string, at: number): string {
  let depth = 0;
  for (let i = at - 1; i >= 0 && i > at - 2000; i--) {
    const c = text[i];
    if (c === ")" || c === "]") depth++;
    else if (c === "[") depth--;
    else if (c === "(") {
      if (depth === 0) return /([A-Za-z_][\w]*)\s*$/.exec(text.slice(Math.max(0, i - 80), i))?.[1] ?? "";
      depth--;
    }
    else if ((c === ";" || c === "{" || c === "}") && depth === 0) return "";
  }
  return "";
}

/** Literals of the last assignment above `before` to the variable that starts the expression at `from` ($class, cls). */
function assignedLiterals(text: string, before: number, from: number): { value: string; offset: number }[] {
  const v = /^\s*(\$?[A-Za-z_][\w]*)\s*(?:[.+;)]|['"]|$)/.exec(text.slice(from, from + 80));
  if (!v || /^(?:array|t|check_plain|implode|join)$/.test(v[1])) return [];
  const name = v[1].replace(/\$/g, "\\$");
  const window = text.slice(Math.max(0, before - 6000), before);
  let last: RegExpExecArray | null = null;
  for (const m of window.matchAll(new RegExp(`(?:^|[^\\w$])${name}\\s*=(?!=)`, "g"))) last = m as RegExpExecArray;
  if (!last) return [];
  return expressionLiterals(text, Math.max(0, before - 6000) + last.index! + last[0].length);
}

/** String literals of the expression starting at `from`, up to ". '" / "+ '" (or ";" / end of line) at depth 0. */
function expressionLiterals(text: string, from: number): { value: string; offset: number }[] {
  const out: { value: string; offset: number }[] = [];
  let depth = 0;
  for (let i = from; i < text.length && i < from + 2000; i++) {
    const c = text[i];
    if (c === "'" || c === '"') {
      const end = stringEnd(text, i);
      // A compared value ($choice === 'card') or an array key ('card' => …) is not a class.
      const compared = /(?:[!=]==?|<>)\s*$/.test(text.slice(Math.max(from, i - 6), i)) || /^\s*(?:[!=]==?|<>|=>)/.test(text.slice(end + 1, end + 7));
      if (!compared) out.push({ value: text.slice(i + 1, end), offset: i + 1 });
      i = end;
      continue;
    }
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (depth === 0 && (c === ";" || c === "\n" || ((c === "." || c === "+") && /^[.+]\s*['"]/.test(text.slice(i, i + 20))))) break;
  }
  return out;
}

/**
 * AT-MIGRATE-03: legacy classes AT-MIGRATE-01 cannot see as classes. String lists passed to a helper
 * (link_html($u, $t, array('btn', 'btn-primary'))), a legacy family completed by concatenation ('col-md-' . $w),
 * and class attributes built entirely by concatenation (class="' . $class . '").
 */
function stringListFindings(file: string, text: string, starts: number[], seen: Set<number>, helpers: Set<string>): Finding[] {
  const out: Finding[] = [];
  // Literal lists: array('a', 'b') / ['a', 'b'] whose items are all one-word strings.
  for (const m of text.matchAll(/\barray\s*\(|\[/g)) {
    const open = m.index! + m[0].length - 1;
    const close = closing(text, open);
    const inner = text.slice(open + 1, close);
    const items = [...literals(text, open + 1, close)];
    if (!items.length || inner.replace(/(['"])(?:\\.|(?!\1)[^\\])*\1/g, "").replace(/[\s,]/g, "") !== "") continue;
    if (!items.every((x) => CLASS_WORD.test(x.value))) continue;
    // Drupal's own classes the recipe keeps next to an AdTRUE class (form-file next to at-upload__input).
    const kept = (name: string) => DRUPAL_KEPT_CLASSES[name] && items.some((x) => DRUPAL_KEPT_CLASSES[name].test(x.value));
    const legacy = items.filter((x) => !seen.has(x.offset) && !kept(x.value) && legacyEntry(x.value));
    if (!legacy.length || items.some((x) => seen.has(x.offset))) continue;
    const fn = callee(text, open);
    // Code that looks legacy names up or strips them (array_diff($classes, array('btn', …))) does not render them.
    if (/^(?:array_diff\w*|array_intersect\w*|in_array|array_search|array_keys|str_replace|preg_replace|preg_match|strtr)$/i.test(fn)) continue;
    const named = /class|link|button|btn|attributes/i.test(fn);
    if (!named && !(legacy.length === items.length && items.length >= 2)) continue;
    for (const x of legacy) {
      seen.add(x.offset);
      const e = legacyEntry(x.value)!;
      out.push(warn(file, starts, x.offset, `Legacy class "${x.value}" (${e.source}) in a string list; if it ends up in a class attribute, replace it.`, [e.to ? `Use "${e.to}".` : "", e.note].filter(Boolean).join(" ")));
    }
  }
  // A legacy family completed by concatenation: 'col-md-' . $w, '<div class="col-md-' . $w, "btn-" + type.
  // Only as a whole literal (an old framework's family) or at the end of a class attribute: file names and keys are not classes.
  for (const m of text.matchAll(/([A-Za-z][\w-]*-)(['"])\s*[.+]/g)) {
    const at = m.index!;
    const e = legacyEntry(m[1]);
    if (!e || seen.has(at)) continue;
    const open = text.lastIndexOf(m[2], at - 1);
    const before = open < 0 ? "" : text.slice(open + 1, at);
    const wholeLiteral = before === "" && !e.source.startsWith("adtrue");
    if (!wholeLiteral && !/\bclass(?:Name)?\s*=\s*\\?["'][^"'<>]*$/.test(before)) continue;
    seen.add(at);
    out.push(warn(file, starts, at, `Legacy class family "${m[1]}…" (${e.source}) completed by concatenation.`, `Build the AdTRUE class instead (${e.to ? `"${e.to}"; ` : ""}${e.note}).`));
  }
  // class="' . <expression> . '": the string literals of the expression are its classes; with none, nothing can be checked.
  for (const m of text.matchAll(/\bclass\s*=\s*\\?(["'])(['"])\s*[.+]/g)) {
    const at = m.index!;
    if (seen.has(at)) continue;
    seen.add(at);
    const from = at + m[0].length;
    // class="' . helper() . '": a helper marked @adtrue-ui-classes returns classes checked where it is defined.
    const call = /^\s*([A-Za-z_]\w*)\s*\(/.exec(text.slice(from, from + 80));
    if (call && helpers.has(call[1])) continue;
    let parts = expressionLiterals(text, from);
    // class="' . $class . '": read the literals of the variable's last assignment above, when there is one;
    // also through one call that only escapes or joins it (check_plain($class), implode(' ', $classes)).
    if (!parts.length) parts = assignedLiterals(text, at, from);
    if (!parts.length) {
      const wrapped = /^\s*(?:check_plain|htmlspecialchars|esc_attr|trim|implode|join|drupal_attributes)\s*\(\s*(?:(['"])[^'"]*\1\s*,\s*)?(?=\$\w+\s*\))/.exec(text.slice(from, from + 80));
      if (wrapped) parts = assignedLiterals(text, at, from + wrapped[0].length);
    }
    if (!parts.length) {
      out.push(
        warn(
          file,
          starts,
          at,
          "Class attribute built by concatenation: its classes cannot be checked.",
          "Write a static AdTRUE root next to the variable part (class=\"at-badge ' . $tone . '\"), return the classes from a helper whose docblock carries @adtrue-ui-classes, or put // adtrue-ui-ignore-next-line AT-MIGRATE-03 above a line checked by hand.",
        ),
      );
      continue;
    }
    for (const lit of parts) {
      for (const w of lit.value.matchAll(/[A-Za-z][\w-]*/g)) {
        const offset = lit.offset + w.index!;
        const e = !w[0].endsWith("-") && legacyEntry(w[0]);
        if (!e || seen.has(offset)) continue;
        seen.add(offset);
        out.push(warn(file, starts, offset, `Legacy class "${w[0]}" (${e.source}) in a class built by concatenation.`, [e.to ? `Use "${e.to}".` : "", e.note].filter(Boolean).join(" ")));
      }
    }
  }
  return out;
}

/** Material Symbols / Material Icons font classes: the icon name is the element's text. */
const MATERIAL = /^material-(?:symbols-(?:outlined|rounded|sharp)|icons(?:-outlined|-round|-sharp|-two-tone)?)$/;
const MATERIAL_ADVICE =
  "Material icons are replaced by the Tabler Icons sprite: <svg class=\"at-icon\" width=\"20\" height=\"20\" aria-hidden=\"true\" focusable=\"false\"><use href=\".../sprite.svg#at-icon-NAME\"/></svg>.";

/** Elements carrying a Material font class (AT-MIGRATE-01 at the class), with the Tabler name when the text is a known icon name. */
function materialFindings(file: string, text: string, starts: number[], seen: Set<number>): Finding[] {
  const out: Finding[] = [];
  for (const m of text.matchAll(/\bclass\s*=\s*(\\?["'])([^"'<>]*)\1[^>]*>/g)) {
    const valueAt = m.index! + m[0].indexOf(m[2], m[0].indexOf("=") + 1);
    for (const w of m[2].matchAll(/[A-Za-z][\w-]*/g)) {
      if (!MATERIAL.test(w[0])) continue;
      const offset = valueAt + w.index!;
      if (seen.has(offset)) continue;
      seen.add(offset);
      const after = m.index! + m[0].length;
      const content = /^([^<]*)/.exec(text.slice(after, after + 200))![1].trim();
      const to = /^[a-z0-9_]+$/.test(content) ? lookup("icon", content) : undefined;
      const tabler = to?.source === "material" ? to.to : null;
      out.push({
        file,
        ...position(starts, offset),
        ruleId: "AT-MIGRATE-01",
        level: "error",
        message: `Legacy icon font class "${w[0]}" (material)${content && /^[a-z0-9_]+$/.test(content) ? ` with icon "${content}"` : ""}.`,
        fix: tabler ? `Use the at-icon "${tabler}" (Tabler Icons name). ${MATERIAL_ADVICE}` : `Pick the Tabler Icons name for this icon (recipes/migrate-map.json lists the Material names). ${MATERIAL_ADVICE}`,
      });
    }
  }
  return out;
}

/** Names renamed by AdTRUE UI 1.0 itself (map source "adtrue_ui_0"): reported by the default check too, with the new name. */
export function renamedFindings(file: string, raw: string): Finding[] {
  return legacyFindings(file, raw).filter((f) => f.message.endsWith("(adtrue_ui_0)."));
}

/**
 * Class lists built in code that the attribute scan cannot see: string literals inside cn() / clsx() / cx() / classNames()
 * calls and PHP 'class' => array(…) lists, one group per call or array, with the offset of its first literal.
 */
export function* codeClassGroups(raw: string): Generator<{ tokens: string[]; offset: number }> {
  const text = raw.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, (m) => " ".repeat(m.length));
  const group = function* (open: number) {
    const lits = [...literals(text, open, closing(text, open) + 1)];
    if (lits.length) yield { tokens: lits.flatMap((l) => blankVars(l.value).split(/\s+/).filter(Boolean)), offset: lits[0].offset };
  };
  for (const m of text.matchAll(/\b(?:cn|clsx|cx|classNames|twMerge)\s*\(/g)) yield* group(m.index! + m[0].length - 1);
  for (const m of text.matchAll(/['"](?:class|classes_array)['"]\s*=>\s*(array\s*\(|\[)/g)) yield* group(m.index! + m[0].length - 1);
}
