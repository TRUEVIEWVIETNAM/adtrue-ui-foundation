import data from "@adtrue/tokens/tokens.json";

export interface Tok {
  name: string;
  type: string;
  light: string;
  dark: string;
  description?: string;
  usage?: string;
  avoid?: string;
  tier: string;
  cssVar: string;
}

export const all: Tok[] = Object.entries(data as Record<string, Omit<Tok, "name">>).map(([name, t]) => ({ name, ...t }));
export const semantic = (prefix: string | RegExp) =>
  all.filter((t) => t.tier === "semantic" && (typeof prefix === "string" ? t.name.startsWith(prefix) : prefix.test(t.name)));

export const labels = {
  vi: { token: "Token", cssVar: "Biến CSS", light: "Sáng", dark: "Tối", use: "Dùng cho", avoid: "Tránh", value: "Giá trị", sample: "Mẫu" },
  en: { token: "Token", cssVar: "CSS variable", light: "Light", dark: "Dark", use: "Use for", avoid: "Avoid", value: "Value", sample: "Sample" },
};
export type Lang = keyof typeof labels;
