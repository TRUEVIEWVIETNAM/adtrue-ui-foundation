import type { ResolvedToken, TokenJson } from "./types";

/** Flat JSON keyed by token name, for AI tooling, docs and non-web apps. Primitives carry no cssVar: they are not emitted as CSS. */
export function emitJson(tokens: ResolvedToken[]): string {
  const out: Record<string, TokenJson> = {};
  for (const t of tokens) {
    out[t.name] = {
      type: t.type,
      light: t.light,
      dark: t.dark,
      ...(t.description ? { description: t.description } : {}),
      ...(t.usage ? { usage: t.usage } : {}),
      ...(t.avoid ? { avoid: t.avoid } : {}),
      tier: t.tier,
      ...(t.tier === "primitive" ? {} : { cssVar: `--at-${t.name}` }),
    };
  }
  return JSON.stringify(out, null, 2) + "\n";
}
