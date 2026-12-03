import type { Bilingual, Lang } from "@adtrue/css/registry";

export type { Bilingual, Lang };
export type GuideKind = "foundation" | "ui-pattern" | "scenario";
export type SectionKey = "intent" | "anatomy" | "rules" | "do-dont" | "a11y" | "extend" | "flow" | "adtrue";

/** Section titles: the only level-2 headings allowed in vi.md / en.md. */
export const SECTIONS: Record<SectionKey, Bilingual> = {
  intent: { en: "Intent", vi: "Mục đích" },
  anatomy: { en: "Anatomy", vi: "Cấu tạo" },
  rules: { en: "Rules", vi: "Quy tắc" },
  "do-dont": { en: "Do and don't", vi: "Nên và không nên" },
  a11y: { en: "Accessibility", vi: "Trợ năng" },
  extend: { en: "Extending", vi: "Mở rộng" },
  flow: { en: "Flow", vi: "Luồng" },
  adtrue: { en: "AdTRUE example", vi: "Ví dụ AdTRUE" },
};

export const REQUIRED: Record<GuideKind, SectionKey[]> = {
  foundation: ["intent", "rules", "extend"],
  "ui-pattern": ["intent", "anatomy", "rules", "do-dont", "a11y", "extend"],
  scenario: ["intent", "flow", "rules", "do-dont", "a11y", "extend", "adtrue"],
};

/** Folder under guides/ and URL segment of each kind. */
export const KIND_DIR: Record<GuideKind, string> = { foundation: "foundations", "ui-pattern": "ui-patterns", scenario: "scenarios" };
export const KINDS: GuideKind[] = ["foundation", "ui-pattern", "scenario"];

export interface GuideExample {
  id: string;
  /** File in examples/. */
  file: string;
  title: Bilingual;
  kind: "do" | "dont" | "example";
  /** dont only: the rule IDs adtrue-ui check must report, exactly; [] = a mistake lint cannot see. */
  breaks?: string[];
  /** Required for dont: why it is wrong, one sentence. */
  why?: Bilingual;
  /** Needs adtrue.js to show its full behaviour. */
  interactive?: boolean;
}

export interface GuideMeta {
  /** kebab-case, also the folder name */
  id: string;
  kind: GuideKind;
  /** English in both locales (h1, sidebar). */
  title: string;
  summary: Bilingual;
  /** Component names from the registry. */
  components: string[];
  /** Other guides, "<kind>/<id>". */
  related: string[];
  examples: GuideExample[];
}

export interface ParsedSection {
  key: SectionKey;
  body: string;
  /** Example ids in the order of their <!-- example: id --> markers. */
  examples: string[];
}

export interface Guide {
  meta: GuideMeta;
  /** guides/<kind dir>/<id>, relative to the guides root. */
  dir: string;
  vi: ParsedSection[];
  en: ParsedSection[];
  /** example id -> file content */
  html: Record<string, string>;
}

export type GuideOrder = Record<GuideKind, string[]>;
