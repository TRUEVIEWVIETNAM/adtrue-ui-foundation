// AT-MIGRATE-02: Tailwind utilities the AdTRUE theme does not provide (default palette, TailAdmin names, sizes).
// @adtrue/tokens/tailwind.css resets --color-*, --text-*, --radius-*, --shadow-*, --font-* to AdTRUE tokens, so these
// classes silently lose their style. Only reported by `adtrue-ui check --migrate`.
import theme from "../../tokens/dist/tailwind-theme.json" with { type: "json" };
import { codeClassGroups } from "./migrate";
import type { MigrateContext } from "./context";
import type { Finding } from "./scan";

const COLORS = new Set<string>(theme.colors);
const TEXT = new Set<string>(theme.text);
const RADIUS = new Set<string>(theme.radius);
const SHADOW = new Set<string>(theme.shadow);
const FONT = new Set<string>(theme.font);

/** Utilities that take a colour; longest first so border-x wins over border. */
const COLOR_PREFIXES = ["ring-offset", "inset-shadow", "inset-ring", "placeholder", "decoration", "border-x", "border-y", "border-t", "border-r", "border-b", "border-l", "border-s", "border-e", "outline", "divide", "accent", "shadow", "stroke", "border", "caret", "ring", "fill", "from", "text", "via", "bg", "to"];
/** Colour keywords Tailwind keeps without a theme. */
const KEYWORDS = new Set(["transparent", "current", "inherit", "none"]);
/** Default Tailwind palette and TailAdmin colour names (with an optional shade). */
const PALETTE = /^(gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue-light|blue|indigo|violet|purple|fuchsia|pink|rose|brand|error|success|warning|black|white|theme-[a-z]+(?:-[a-z]+)*?)(?:-(\d{2,3}))?$/;
/** text-* utilities that are not sizes. */
const TEXT_OTHER = new Set(["left", "center", "right", "justify", "start", "end", "wrap", "nowrap", "balance", "pretty", "ellipsis", "clip"]);
const SIZE_LIKE = /^(?:\d?xs|sm|base|md|lg|\d?xl|theme-[a-z0-9-]+|title-[a-z0-9-]+)$/;
const RADIUS_RE = /^rounded(?:-(?:tl|tr|br|bl|ss|se|es|ee|t|r|b|l|s|e))?-(.+)$/;
const FONT_WORD = /^[a-z]+$/;

type Role = "text" | "bg" | "border";
const roleOf = (prefix: string): Role => (prefix === "text" || prefix === "placeholder" || prefix === "caret" || prefix === "decoration" ? "text" : prefix === "bg" || prefix === "from" || prefix === "via" || prefix === "to" ? "bg" : "border");

/** The AdTRUE colour name for a palette colour, by role and shade (bảng đổi màu 1.3.0), or undefined. */
function semantic(family: string, shade: number | undefined, role: Role): string | undefined {
  const s = shade ?? 500;
  if (family === "white") return role === "text" ? "text-on-primary" : role === "bg" ? "surface" : "border";
  if (family === "black") return role === "text" ? "text" : undefined;
  if (/^(gray|slate|zinc|neutral|stone)$/.test(family)) {
    if (role === "text") return s >= 700 ? "text" : s >= 300 ? "text-muted" : "text-subtle";
    if (role === "bg") return s <= 50 ? "bg" : s <= 100 ? "surface-subtle" : s <= 300 ? "surface-hover" : undefined;
    return s <= 300 ? "border" : "border-strong";
  }
  const status = /^(brand|violet|purple|indigo)$/.test(family)
    ? "primary"
    : /^(red|rose|error)$/.test(family)
      ? "danger"
      : /^(green|emerald|teal|lime|success)$/.test(family)
        ? "success"
        : /^(amber|yellow|orange|warning)$/.test(family)
          ? "warning"
          : /^(blue|sky|cyan|blue-light)$/.test(family)
            ? "info"
            : undefined;
  if (!status) return undefined;
  if (role === "bg") return s <= 200 ? `${status}-light` : status === "primary" ? "primary" : `${status}-filled`;
  if (role === "text") return s <= 200 ? `${status}-light-text` : status;
  return status;
}

/** Common Tailwind / TailAdmin size keys -> the AdTRUE key, when the AdTRUE theme has it. */
const SIZE_ALIASES: Record<"text" | "shadow" | "rounded" | "font", Record<string, string>> = {
  text: { base: "md" },
  shadow: { "2xs": "xs", "2xl": "xl" },
  rounded: { "2xl": "xl", "3xl": "xl", "4xl": "xl" },
  font: { normal: "regular", light: "regular", extralight: "regular", thin: "regular", extrabold: "bold", black: "bold" },
};
const SCALE: Record<"text" | "shadow" | "rounded" | "font", Set<string>> = { text: TEXT, shadow: SHADOW, rounded: RADIUS, font: FONT };
/** "text-theme-sm" -> "sm", "text-base" -> "md": the AdTRUE size to suggest, or undefined. */
function sizeAlias(kind: "text" | "shadow" | "rounded" | "font", key: string): string | undefined {
  const k = key.replace(/^theme-/, "");
  const to = SCALE[kind].has(k) ? k : SIZE_ALIASES[kind][k];
  return to && SCALE[kind].has(to) ? to : undefined;
}

const position = (raw: string, offset: number) => {
  const before = raw.slice(0, offset);
  const line = before.split("\n").length;
  return { line, column: offset - before.lastIndexOf("\n") };
};

/** CSS property a colour utility sets, for token-form suggestions. */
const COLOR_PROPERTY: Record<string, string> = {
  text: "color", placeholder: "color", caret: "caret-color", accent: "accent-color", decoration: "text-decoration-color",
  bg: "background-color", from: "background-color", via: "background-color", to: "background-color",
  fill: "fill", stroke: "stroke", outline: "outline-color",
};
const TOKEN_HINT = "Prefer the AdTRUE component that already sets it; in your own CSS use";

function check(file: string, raw: string, token: string, offset: number, ctx?: MigrateContext): Finding | undefined {
  // Outside the AdTRUE Tailwind theme, suggest CSS token declarations instead of AdTRUE utilities.
  const tokens = ctx !== undefined && !ctx.adtrueTailwind;
  const parts = token.split(":");
  const dark = parts.slice(0, -1).includes("dark");
  let u = parts[parts.length - 1].replace(/^!/, "").replace(/^-/, "");
  if (/[[(]/.test(u)) return undefined;
  u = u.replace(/\/[\w.]+$/, "");
  const report = (fix: string) => ({ file, ...position(raw, offset), ruleId: "AT-MIGRATE-02", level: "error" as const, message: tokens ? `"${token}" is a Tailwind class, not an AdTRUE token.` : `"${token}" is not in the AdTRUE Tailwind theme, so it has no style.`, fix });
  const generic = "Use a utility the AdTRUE theme provides (ai/tokens.md, Tailwind): semantic colours such as text-text-muted, bg-surface, border-border, bg-primary; sizes xs–3xl; radius xs–xl.";

  const sized = (kind: "text" | "shadow" | "rounded" | "font", key: string, base = kind as string) => {
    const to = sizeAlias(kind, key);
    if (!to) return report(generic);
    if (!tokens) return report(`Use "${base}-${to}".`);
    const decl =
      kind === "text"
        ? `font-size: var(--at-font-size-${to})`
        : kind === "shadow"
          ? `box-shadow: var(--at-shadow-${to})`
          : kind === "rounded"
            ? `border-radius: var(--at-radius-${to})`
            : to === "sans" || to === "mono"
              ? `font-family: var(--at-font-${to})`
              : `font-weight: var(--at-font-weight-${to})`;
    return report(`${TOKEN_HINT} \`${decl}\`.`);
  };
  const prefix = COLOR_PREFIXES.find((p) => u.startsWith(`${p}-`));
  if (prefix) {
    const rest = u.slice(prefix.length + 1);
    if (COLORS.has(rest) || KEYWORDS.has(rest)) return undefined;
    // TailAdmin sizes look like colours (text-theme-sm, shadow-theme-xs): sizes first.
    if ((prefix === "text" || prefix === "shadow") && /^theme-(?:\d?xs|sm|md|lg|\d?xl)$/.test(rest)) return sized(prefix, rest);
    const pal = PALETTE.exec(rest);
    if (pal) {
      if (dark) return report("AdTRUE tokens follow dark mode by themselves: remove this dark: class and map the light one to a token.");
      const name = semantic(pal[1], pal[2] ? Number(pal[2]) : undefined, roleOf(prefix));
      if (!name || !COLORS.has(name)) return report(generic);
      if (!tokens) return report(`Use "${prefix}-${name}".`);
      return report(`${TOKEN_HINT} \`${COLOR_PROPERTY[prefix] ?? "border-color"}: var(--at-color-${name})\`.`);
    }
    if (prefix === "text" && !TEXT.has(rest) && !TEXT_OTHER.has(rest) && SIZE_LIKE.test(rest)) return sized("text", rest);
    if (prefix === "shadow" && !SHADOW.has(rest) && (SIZE_LIKE.test(rest) || rest === "inner")) return sized("shadow", rest);
    return undefined;
  }
  const r = RADIUS_RE.exec(u);
  if (r && !RADIUS.has(r[1]) && r[1] !== "none" && r[1] !== "full" && SIZE_LIKE.test(r[1])) return sized("rounded", r[1], u.slice(0, u.length - r[1].length - 1));
  if (u.startsWith("font-")) {
    const k = u.slice(5);
    if (FONT_WORD.test(k) && !FONT.has(k)) return sized("font", k);
  }
  return undefined;
}

/** Dead Tailwind utilities in class / className attributes and cn() / clsx() / cx() / classNames() / twMerge() literals. */
export function tailwindFindings(file: string, raw: string, ctx?: MigrateContext): Finding[] {
  const out: Finding[] = [];
  const seen = new Set<string>();
  const text = raw.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, (m) => " ".repeat(m.length));
  const add = (token: string, offset: number) => {
    // one cn() call reports all its literals at the offset of the first, so key by token too
    const key = `${offset}:${token}`;
    if (seen.has(key)) return;
    const f = check(file, raw, token, offset, ctx);
    if (f) {
      seen.add(key);
      out.push(f);
    }
  };
  for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*\{?\s*(["'`])([^"'`]*)\1/g)) {
    const start = m.index! + m[0].length - 1 - m[2].length;
    for (const t of m[2].matchAll(/\S+/g)) add(t[0], start + t.index!);
  }
  for (const g of codeClassGroups(raw)) for (const t of g.tokens) add(t, g.offset);
  return out.sort((a, b) => a.line - b.line || a.column - b.column);
}
