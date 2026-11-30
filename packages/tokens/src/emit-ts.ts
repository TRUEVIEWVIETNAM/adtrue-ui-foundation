import { emitJson } from "./emit-json";
import type { ResolvedToken } from "./types";

/** ESM module source: `tokens` data plus the `TokenName` union. */
export function emitTs(tokens: ResolvedToken[]): string {
  const names = tokens.map((t) => JSON.stringify(t.name)).join(" | ");
  return `export const tokens = ${emitJson(tokens).trim()} as const;
export type TokenName = ${names};
`;
}
