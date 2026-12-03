import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { emitCss } from "./emit-css";
import { emitJson } from "./emit-json";
import { emitTailwind, emitTailwindTheme } from "./emit-tailwind";
import { emitTs } from "./emit-ts";
import { loadTokens } from "./load";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const tokens = loadTokens(join(root, "tokens"));
mkdirSync(dist, { recursive: true });

const names = tokens.map((t) => JSON.stringify(t.name)).join(" | ");
const files: Record<string, string> = {
  "tokens.css": emitCss(tokens),
  "tailwind.css": emitTailwind(tokens),
  "tailwind-theme.json": JSON.stringify(emitTailwindTheme(tokens), null, 2) + "\n",
  "tokens.json": emitJson(tokens),
  "tokens.ts": emitTs(tokens),
  "tokens.js": `export const tokens = ${emitJson(tokens).trim()};\n`,
  "tokens.d.ts": `export type TokenName = ${names};
export interface TokenJson {
  type: "color" | "dimension" | "fontFamily" | "fontWeight" | "number" | "duration" | "cubicBezier" | "shadow";
  light: string;
  dark: string;
  description?: string;
  usage?: string;
  avoid?: string;
  tier: "primitive" | "semantic" | "component";
  /** Absent for primitives (not emitted as CSS). */
  cssVar?: string;
}
export declare const tokens: Record<TokenName, TokenJson>;
`,
};
for (const [name, body] of Object.entries(files)) writeFileSync(join(dist, name), body);
console.log(`@adtrue/tokens: ${tokens.length} tokens -> ${Object.keys(files).join(", ")}`);
