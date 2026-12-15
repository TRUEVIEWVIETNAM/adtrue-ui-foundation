import { markupOf } from "./template-literal";
import postcss, { type Declaration, type Root } from "postcss";
import postcssScss from "postcss-scss";
import { checkClasses, checkStructure } from "./components";
import { ICON_NAMES, iconFix } from "./icons";
import { codeClassGroups, renamedFindings } from "./migrate";
import { applyIgnoreComments, unknownIgnoreRules } from "./ignore-comments";
import { ruleById } from "./rules";

export interface Finding {
  file: string;
  line: number;
  column: number;
  ruleId: string;
  level: "error" | "warn";
  message: string;
  fix: string;
  /** `check --migrate` only: the function the finding sits in (null outside every function). */
  scope?: string | null;
}

const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(/i;
const PRIMITIVE_VAR = /var\(\s*--at-color-(?:violet|neutral|navy|green|amber|red|blue|white)\b/;
const LENGTH = /^-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em|pt|vh|vw|%)$/;
const SPACE_PROP = /^(?:margin|padding|gap|row-gap|column-gap|inset)(?:-|$)/;
const RADIUS_PROP = /^border(?:-[a-z]+)*-radius$/;
const FONT_URL = /fonts\.(?:googleapis|gstatic)\.com|https?:\/\/[^"')\s]*\.(?:woff2?|ttf|otf)\b/i;

/**
 * AT-FONT-01: something AdTRUE UI already ships, loaded from elsewhere (spec 2026-12-04-transcoder-feedback-1.7 §2).
 * Libraries AdTRUE UI does not have (hls.js, maps, players…) are the project's call and return undefined.
 */
function shippedDuplicate(url: string, kind: "style" | "script"): { what: string; use: string } | undefined {
  if (/adtrue/i.test(url)) return undefined;
  if (/font-?awesome|fontawesome|material[-+ _]?(?:icons|symbols)|bootstrap-icons|tabler-icons|@tabler\/icons|ionicons|feather-icons|remixicon/i.test(url)) {
    return { what: "an icon set", use: "Tabler Icons: the AdTRUE sprite (#at-icon-<name>), or install @tabler/icons in the project for icons the sprite does not have" };
  }
  if (FONT_URL.test(url)) return { what: "a web font", use: "adtrue.css, which includes Inter" };
  if (/\bchart(?:\.umd)?(?:\.min)?\.js\b|\/chart\.js(?:@|\/|$)/i.test(url)) return { what: "Chart.js", use: "adtrue-chart.js (Chart.js with the AdTRUE theme), or @adtrue/js/chart with a bundler" };
  if (/popper|tippy|flatpickr|select2|tom-select|choices(?:\.min)?\.(?:js|css)|\/choices\.js/i.test(url)) {
    return { what: "a UI behaviour library", use: "adtrue.js (tooltips, popovers, menus, dialogs, date pickers, selects)" };
  }
  if (/bootstrap(?:\.bundle)?(?:\.min)?\.(?:css|js)|\/bootstrap@|\/bootstrap\/dist|@tabler\/core|\btabler(?:\.min)?\.(?:css|js)|admin-?lte/i.test(url)) {
    return kind === "script" ? { what: "a UI framework's JavaScript", use: "adtrue.js" } : { what: "a UI framework", use: "adtrue.css" };
  }
  return undefined;
}
const TW_ARBITRARY_COLOR =
  /(?<![\w-])(?:(?:bg|text|border(?:-[trblxy])?|fill|stroke|ring|outline|from|via|to|shadow|decoration|accent|caret|divide|placeholder)-\[(?:#|rgb|hsl|oklch|color:)|\[(?:color|background(?:-color)?|border-color|fill|stroke):)/g;
const GRADIENT = /\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/i;
const ALLOWED_KEYWORDS = new Set(["transparent", "currentcolor", "inherit", "initial", "unset", "revert", "none"]);
// CSS named colors (CSS Color 4), lower-case.
const NAMED_COLORS = new Set(
  ("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue " +
    "chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey " +
    "darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray " +
    "darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen " +
    "fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki " +
    "lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen " +
    "lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime " +
    "limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue " +
    "mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive " +
    "olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum " +
    "powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver " +
    "skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white " +
    "whitesmoke yellow yellowgreen").split(" "),
);
const COLOR_PROPS = /^(?:color|background(?:-color)?|border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?(?:-color)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|text-decoration(?:-color)?|caret-color|accent-color|column-rule(?:-color)?|--.*)$/;

/** Words of a value outside strings, url() and var() names, for named-color detection. */
function bareWords(value: string): string[] {
  return value
    .replace(/(["'])[\s\S]*?\1/g, " ")
    .replace(/url\([^)]*\)/gi, " ")
    .replace(/var\(\s*--[\w-]+/g, " ")
    .toLowerCase()
    .split(/[^a-z-]+/)
    .filter(Boolean);
}

/** Blank out a match while keeping newlines, so offsets keep their line/column. */
const blank = (s: string) => s.replace(/[^\n]/g, " ");

function position(text: string, offset: number): { line: number; column: number } {
  const before = text.slice(0, offset);
  const line = before.split("\n").length;
  return { line, column: offset - before.lastIndexOf("\n") };
}

/** Split a declaration value on top-level whitespace (keeps var(...) / calc(...) whole). */
function topLevelParts(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of value) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (/\s/.test(ch) && depth === 0) {
      if (cur) parts.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur) parts.push(cur);
  return parts;
}

/** Token-rule checks for one declaration; returns rule ids. */
export function checkDeclaration(prop: string, value: string): string[] {
  const p = prop.toLowerCase().trim();
  const v = value.trim();
  const out: string[] = [];
  const literal = COLOR_LITERAL.test(v.replace(/url\([^)]*\)/g, "").replace(/(["'])[\s\S]*?\1/g, ""));
  const named = COLOR_PROPS.test(p) && bareWords(v).some((w) => NAMED_COLORS.has(w) && !ALLOWED_KEYWORDS.has(w));
  // --at-swatch / --at-swatch-on carry a colour the user chose and stored (#6b3ff2): data, not a style choice.
  if ((literal || named) && !/^--at-swatch(?:-on)?$/.test(p)) out.push("AT-COLOR-01");
  if (GRADIENT.test(v)) out.push("AT-COLOR-04");
  if (PRIMITIVE_VAR.test(v)) out.push("AT-COLOR-03");
  if (p === "font-family" && !/^(?:var\(--at-font-(?:sans|mono)\)|inherit)$/.test(v)) out.push("AT-TYPE-01");
  if (p === "font-size" && /\d(?:px|rem|em|pt)\b/.test(v)) out.push("AT-TYPE-02");
  if (p === "font" && !/^(?:inherit|initial|unset)$/.test(v)) {
    if (!/var\(--at-font-(?:sans|mono)\)/.test(v)) out.push("AT-TYPE-01");
    if (/\d(?:px|rem|em|pt)\b/.test(v)) out.push("AT-TYPE-02");
  }
  if (SPACE_PROP.test(p) && topLevelParts(v.replace(/!important/, "")).some((part) => part !== "0" && LENGTH.test(part)))
    out.push("AT-SPACE-01");
  if (RADIUS_PROP.test(p) && topLevelParts(v).some((part) => part !== "0" && part !== "50%" && LENGTH.test(part)))
    out.push("AT-RADIUS-01");
  return out;
}

function fontFinding(file: string, line: number, column: number, url: string, kind: "style" | "script"): Finding {
  const d = shippedDuplicate(url, kind) ?? { what: "a web font", use: "adtrue.css, which includes Inter" };
  return finding(file, "AT-FONT-01", line, column, `"${url}" loads ${d.what}, which AdTRUE UI already ships.`, `Use ${d.use}.`);
}

function finding(file: string, ruleId: string, line: number, column: number, message?: string, fix?: string): Finding {
  const rule = ruleById.get(ruleId)!;
  return { file, line, column, ruleId, level: rule.level, message: message ?? rule.statement, fix: fix ?? rule.fix };
}

function scanCss(file: string, css: string, lineOffset = 0, columnOffset = 0, scss = false): Finding[] {
  const out: Finding[] = [];
  let root: Root;
  try {
    root = scss ? postcssScss.parse(css) : postcss.parse(css);
  } catch {
    return out;
  }
  const at = (node: { source?: { start?: { line: number; column: number } } }) => {
    const s = node.source?.start ?? { line: 1, column: 1 };
    return { line: s.line + lineOffset, column: s.line === 1 ? s.column + columnOffset : s.column };
  };
  root.walkDecls((d: Declaration) => {
    const { line, column } = at(d);
    const inFontFace = d.parent?.type === "atrule" && (d.parent as { name?: string }).name === "font-face";
    const ids = checkDeclaration(d.prop, d.value).filter((id) => !(inFontFace && id === "AT-TYPE-01"));
    for (const id of ids) out.push(finding(file, id, line, column));
    if (d.prop === "src" && FONT_URL.test(d.value)) out.push(fontFinding(file, line, column, d.value, "style"));
  });
  root.walkAtRules("import", (r) => {
    if (shippedDuplicate(r.params, "style")) {
      const { line, column } = at(r);
      out.push(fontFinding(file, line, column, r.params, "style"));
    }
  });
  return out;
}

function inlineDeclarations(body: string): [string, string][] {
  return body
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const i = d.indexOf(":");
      return [d.slice(0, i).trim(), d.slice(i + 1).trim()] as [string, string];
    })
    .filter(([p]) => p);
}

function scanMarkup(file: string, raw: string): Finding[] {
  const out: Finding[] = [];
  const isJsx = /\.(?:jsx|tsx)$/.test(file);
  let text = raw
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/^\s*\/\/.*$/gm, blank);
  const push = (ids: string[], offset: number) => {
    const { line, column } = position(text, offset);
    for (const id of ids) out.push(finding(file, id, line, column));
  };

  // <style> blocks: scan as CSS, then hide them from the attribute checks.
  text = text.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, open: string, css: string, close: string, offset: number) => {
    const { line, column } = position(text, offset + open.length);
    out.push(...scanCss(file, css, line - 1, column - 1));
    return open + blank(css) + close;
  });

  for (const m of text.matchAll(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/g)) {
    // Inline PHP in a value (`--x: <?php print $x; ?>`) is the value, not more declarations: its `;` must not split.
    const decls = inlineDeclarations(m[2].replace(/<\?(?:php|=)?[\s\S]*?\?>/g, "0"));
    const ids = decls.flatMap(([p, v]) => checkDeclaration(p, v));
    if (decls.some(([p]) => !p.startsWith("--"))) ids.push("AT-STYLE-01");
    push([...new Set(ids)], m.index!);
  }

  if (isJsx) {
    for (const m of text.matchAll(/\bstyle\s*=\s*\{\{([\s\S]*?)\}\}/g)) {
      const pairs = [...m[1].matchAll(/["']?([\w-]+)["']?\s*:\s*(["'`])([\s\S]*?)\2/g)];
      const ids = pairs.flatMap(([, k, , v]) => checkDeclaration(k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), v));
      const keys = [...m[1].matchAll(/(?:^|[,{\s])["']?([\w-]+)["']?\s*:/g)].map((k) => k[1]);
      if (keys.some((k) => !k.startsWith("--"))) ids.push("AT-STYLE-01");
      push([...new Set(ids)], m.index!);
    }
  }

  // Arbitrary Tailwind colors can sit in class strings, cn()/clsx() calls or template literals: scan all code.
  for (const m of text.matchAll(TW_ARBITRARY_COLOR)) push(["AT-COLOR-02"], m.index!);

  // Variant × color: a color modifier on a button needs a variant modifier (AT-VARIANT-01).
  // Class attributes, plus class lists built in code (cn()/clsx() calls, PHP 'class' => array(…)).
  const groups = [
    ...[...text.matchAll(/\bclass(?:Name)?\s*=\s*\{?\s*["'`]([^"'`]*)["'`]/g)].map((m) => ({ tokens: m[1].split(/\s+/), offset: m.index! })),
    ...codeClassGroups(text),
  ];
  const variantAt = new Set<number>();
  for (const g of groups) {
    for (const root of ["at-btn", "at-icon-btn"]) {
      if (!g.tokens.includes(root)) continue;
      const has = (mods: string[]) => mods.some((x) => g.tokens.includes(`${root}--${x}`));
      if (has(["primary", "success", "warning", "danger", "info", "gray"]) && !has(["filled", "light", "outline", "subtle", "default"])) {
        const { line, column } = position(text, g.offset);
        if (variantAt.has(line * 100000 + column)) continue;
        variantAt.add(line * 100000 + column);
        out.push(finding(file, "AT-VARIANT-01", line, column));
      }
    }
  }

  // Icon names must exist in the sprite (#at-icon-<name> in markup, <Icon name="…"> in JSX).
  const icons = [...text.matchAll(/#at-icon-([\w-]+)/g), ...(isJsx ? text.matchAll(/<Icon\b[^>]*?\bname=["']([\w-]+)["']/g) : [])];
  for (const m of icons) {
    if (ICON_NAMES.has(m[1])) continue;
    // A project sprite (adtrue-ui icons build) is another .svg file: its names are the project's own.
    // A cache-busting query (project-icons.svg?v=2) is not part of the file name.
    const url = /[^\s"'(]*$/.exec(text.slice(Math.max(0, m.index! - 300), m.index!))![0]
      .replace(/^[\w-]+=/, "")
      .replace(/\?.*$/, "");
    if (/\.svg$/i.test(url) && !/(?:^|\/)sprite\.svg$/i.test(url)) continue;
    const { line, column } = position(text, m.index!);
    out.push(finding(file, "AT-ICON-01", line, column, `Icon "${m[1]}" is not in the AdTRUE sprite.`, iconFix(m[1])));
  }

  for (const m of text.matchAll(/<(link|script)\b[^>]*?\b(href|src)\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
    const kind = m[1].toLowerCase() === "script" ? "script" : "style";
    if (shippedDuplicate(m[3], kind)) {
      const { line, column } = position(text, m.index!);
      out.push(fontFinding(file, line, column, m[3], kind));
    }
  }
  for (const m of text.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/g)) {
    if (shippedDuplicate(m[1], "style")) {
      const { line, column } = position(text, m.index!);
      out.push(fontFinding(file, line, column, m[1], "style"));
    }
  }
  for (const f of checkClasses(text)) {
    const { line, column } = position(text, f.offset);
    out.push(finding(file, f.ruleId, line, column, f.message, f.fix));
  }
  if (!isJsx) {
    for (const f of checkStructure(text, { nesting: /\.html?$/i.test(file) })) {
      const { line, column } = position(text, f.offset);
      out.push(finding(file, f.ruleId, line, column, f.message, f.fix));
    }
  }
  return out;
}

/** Scan one file's content and return every finding, sorted by position. */
export { markupOf } from "./template-literal";

export function scanFile(path: string, raw: string): Finding[] {
  const lower = path.toLowerCase();
  // .ts / .js: only the HTML written in template literals is markup.
  const content = markupOf(path, raw);
  const found = lower.endsWith(".css")
    ? scanCss(path, content)
    : lower.endsWith(".scss")
      ? scanCss(path, content, 0, 0, true)
      : scanMarkup(path, content);
  // Names renamed in 1.0: the specific finding (with the new name) replaces the generic unknown-class one.
  const renamed = renamedFindings(path, content);
  const names = new Set(renamed.map((f) => /"([^"]+)"/.exec(f.message)?.[1]));
  const kept = found.filter((f) => !(f.ruleId === "AT-CLASS-01" && [...names].some((n) => n && f.message.includes(`"${n}"`))));
  return applyIgnoreComments(raw, [...kept, ...renamed, ...unknownIgnoreRules(path, raw)]).sort((a, b) => a.line - b.line || a.column - b.column);
}
