/**
 * The function a line belongs to (`check --migrate` JSON `scope`): most leftover legacy classes sit in old
 * branches or functions no route calls any more, and the name says which.
 */

interface Range {
  name: string;
  from: number;
  to: number;
}

/** Strings and comments blanked to spaces (newlines kept), so braces and names inside them are not read. */
function blank(text: string): string {
  const out = text.split("");
  const wipe = (from: number, to: number) => {
    for (let k = from; k < to; k++) if (out[k] !== "\n") out[k] = " ";
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "/" && text[i + 1] === "/") {
      const end = text.indexOf("\n", i);
      const to = end < 0 ? text.length : end;
      wipe(i, to);
      i = to - 1;
    } else if (c === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      const to = end < 0 ? text.length : end + 2;
      wipe(i, to);
      i = to - 1;
    } else if (c === "'" || c === '"' || c === "`") {
      let j = i + 1;
      while (j < text.length && text[j] !== c) j += text[j] === "\\" ? 2 : 1;
      wipe(i, Math.min(j + 1, text.length));
      i = j;
    }
  }
  return out.join("");
}

const KEYWORDS = new Set(["if", "for", "foreach", "while", "switch", "catch", "elseif", "function", "return", "with"]);

/** What a "{" opens, from the code before it: a function name, a class (kind "class"), or nothing. */
function opener(head: string, inClass: string | null): { name: string | null; cls?: string } {
  let m = /\bclass\s+([A-Za-z_]\w*)[^{}]*$/.exec(head);
  if (m && !/\bfunction\b/.test(head.slice(m.index))) return { name: null, cls: m[1] };
  m = /\bfunction\s*&?\s*([A-Za-z_$][\w$]*)\s*\([^()]*\)\s*(?::\s*\??[\w\\]+\s*)?$/.exec(head);
  if (m) return { name: inClass ? `${inClass}::${m[1]}` : m[1] };
  m = /(\$?[A-Za-z_$][\w$]*)\s*[:=]\s*(?:async\s+)?(?:function\s*[\w$]*\s*\([^()]*\)\s*(?:use\s*\([^()]*\)\s*)?|\([^()]*\)\s*=>\s*|[A-Za-z_$][\w$]*\s*=>\s*)$/.exec(head);
  if (m) return { name: m[1] };
  m = /(?:^|[,{;]\s*)(?:async\s+)?([A-Za-z_$][\w$]*)\s*\([^()]*\)\s*$/.exec(head);
  if (m && !KEYWORDS.has(m[1])) return { name: inClass ? `${inClass}::${m[1]}` : m[1] };
  return { name: null };
}

/** Function ranges (1-based lines) of a PHP or JS file. */
export function functionRanges(text: string): Range[] {
  const src = blank(text);
  const ranges: Range[] = [];
  const stack: { name: string | null; cls?: string; line: number }[] = [];
  let line = 1;
  let last = 0;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === "\n") line++;
    else if (c === "{") {
      const head = src.slice(Math.max(last, i - 400), i).replace(/\s+/g, " ").trim();
      const cls = [...stack].reverse().find((s) => s.cls !== undefined || s.name !== null);
      stack.push({ ...opener(head, cls?.cls ?? null), line });
      last = i + 1;
    } else if (c === "}") {
      const top = stack.pop();
      if (top?.name) ranges.push({ name: top.name, from: top.line, to: line });
      last = i + 1;
    } else if (c === ";") last = i + 1;
  }
  return ranges;
}

let cache: { text: string; ranges: Range[] } | null = null;

/** Name of the innermost function holding `line` (1-based), or null outside every function. */
export function scopeAt(text: string, line: number): string | null {
  if (cache?.text !== text) cache = { text, ranges: functionRanges(text) };
  let best: Range | null = null;
  for (const r of cache.ranges) if (line >= r.from && line <= r.to && (!best || r.from >= best.from)) best = r;
  return best?.name ?? null;
}
