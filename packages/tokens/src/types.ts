export type TokenType =
  | "color"
  | "dimension"
  | "fontFamily"
  | "fontWeight"
  | "number"
  | "duration"
  | "cubicBezier"
  | "shadow"
  | "image";

export type Tier = "primitive" | "semantic" | "component";

export interface ResolvedToken {
  path: string[];
  name: string;
  type: TokenType;
  light: string;
  dark: string;
  description?: string;
  usage?: string;
  avoid?: string;
  tier: Tier;
}

export interface TokenJson {
  type: TokenType;
  light: string;
  dark: string;
  description?: string;
  usage?: string;
  avoid?: string;
  tier: Tier;
  /** Absent for primitives (not emitted as CSS). */
  cssVar?: string;
}
