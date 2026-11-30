import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ResolvedToken, Tier, TokenType } from "./types";

interface RawToken {
  $type: TokenType;
  $value: string | number;
  $description?: string;
  $extensions?: { at?: { dark?: string | number; usage?: string; avoid?: string } };
}

interface Entry {
  tier: Tier;
  path: string[];
  raw: RawToken;
}

const TIERS: Tier[] = ["primitive", "semantic", "component"];
const ALIAS = /^\{([^}]+)\}$/;

function isToken(node: unknown): node is RawToken {
  return typeof node === "object" && node !== null && "$value" in node;
}

function collect(node: Record<string, unknown>, tier: Tier, path: string[], out: Entry[]): void {
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    if (isToken(child)) out.push({ tier, path: [...path, key], raw: child });
    else if (typeof child === "object" && child !== null) collect(child as Record<string, unknown>, tier, [...path, key], out);
  }
}

/** Read every *.tokens.json in `dir`, resolve `{a.b.c}` aliases and validate semantic tokens. */
export function loadTokens(dir: string): ResolvedToken[] {
  const entries: Entry[] = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".tokens.json")).sort()) {
    const json = JSON.parse(readFileSync(join(dir, file), "utf8")) as Record<string, unknown>;
    for (const [tier, tree] of Object.entries(json)) {
      if (!TIERS.includes(tier as Tier)) throw new Error(`${file}: unknown tier "${tier}"`);
      collect(tree as Record<string, unknown>, tier as Tier, [], entries);
    }
  }

  const byPath = new Map(entries.map((e) => [e.path.join("."), e]));
  const label = (e: Entry) => `${e.tier}.${e.path.join(".")}`;

  const resolve = (value: string | number, owner: Entry, seen: Set<string>): string => {
    const m = typeof value === "string" ? ALIAS.exec(value) : null;
    if (!m) return String(value);
    const ref = m[1];
    if (seen.has(ref)) throw new Error(`${label(owner)}: circular alias ${[...seen, ref].join(" -> ")}`);
    const target = byPath.get(ref);
    if (!target) throw new Error(`${label(owner)}: unknown alias ${value}`);
    return resolve(target.raw.$value, owner, new Set([...seen, ref]));
  };

  const tokens = entries.map((e): ResolvedToken => {
    const at = e.raw.$extensions?.at ?? {};
    const isSemanticColor = e.tier === "semantic" && e.raw.$type === "color";
    if (isSemanticColor && at.dark === undefined) throw new Error(`${label(e)}: missing dark value`);
    if (isSemanticColor && !at.usage) throw new Error(`${label(e)}: missing usage`);
    const self = new Set([e.path.join(".")]);
    const light = resolve(e.raw.$value, e, self);
    return {
      path: e.path,
      name: e.path.join("-"),
      type: e.raw.$type,
      light,
      dark: at.dark === undefined ? light : resolve(at.dark, e, self),
      description: e.raw.$description,
      usage: at.usage,
      avoid: at.avoid,
      tier: e.tier,
    };
  });

  return tokens.sort((a, b) => a.name.localeCompare(b.name));
}
