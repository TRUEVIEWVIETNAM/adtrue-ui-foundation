// HTML written in JavaScript / TypeScript template literals (server-rendered pages without a template engine).
// markupOf() keeps only the template text, blanking code, ${…} expressions, plain strings and comments with spaces,
// so the markup rules report lines and columns of the original file. Nested templates inside ${…} are kept too.

export const SCRIPT_FILE = /\.(?:ts|js|mjs|cjs|mts|cts)$/i;
const NOT_MARKUP = /\.d\.(?:ts|mts|cts)$|\.min\.js$/i;

export function templateMarkup(src: string): string {
  const keep = new Uint8Array(src.length);
  let i = 0;
  const n = src.length;

  const skipString = (q: string) => {
    i++;
    while (i < n && src[i] !== q && src[i] !== "\n") i += src[i] === "\\" ? 2 : 1;
    i++;
  };
  // Code until EOF (depth 0, top level) or the "}" closing a ${ … } expression.
  const code = (inExpr: boolean) => {
    let depth = 0;
    while (i < n) {
      const c = src[i];
      const next = src[i + 1];
      if (c === "/" && next === "/") {
        while (i < n && src[i] !== "\n") i++;
      } else if (c === "/" && next === "*") {
        const end = src.indexOf("*/", i + 2);
        i = end < 0 ? n : end + 2;
      } else if (c === '"' || c === "'") {
        skipString(c);
      } else if (c === "`") {
        template();
      } else if (c === "{") {
        depth++;
        i++;
      } else if (c === "}") {
        if (inExpr && depth === 0) return;
        depth--;
        i++;
      } else i++;
    }
  };
  // Template text from the opening backtick to the closing one.
  const template = () => {
    i++;
    while (i < n) {
      const c = src[i];
      if (c === "\\") {
        keep[i] = keep[i + 1] = 1;
        i += 2;
      } else if (c === "`") {
        i++;
        return;
      } else if (c === "$" && src[i + 1] === "{") {
        i += 2;
        code(true);
        i++; // the closing }
      } else {
        keep[i] = 1;
        i++;
      }
    }
  };
  code(false);
  let out = "";
  for (let k = 0; k < n; k++) out += keep[k] || src[k] === "\n" ? src[k] : " ";
  return out;
}

/** The markup the checker reads in a file: template text for scripts, "" for declarations / minified files, else the file. */
export function markupOf(path: string, text: string): string {
  if (!SCRIPT_FILE.test(path)) return text;
  if (NOT_MARKUP.test(path)) return "";
  return templateMarkup(text);
}
