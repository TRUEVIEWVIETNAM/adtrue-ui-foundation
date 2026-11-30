export type Lang = "vi" | "en";
export type Bilingual = Record<Lang, string>;
export type ComponentGroup = "layout" | "input" | "data" | "navigation" | "feedback";

export interface ComponentExample {
  id: string;
  title: Bilingual;
  file: string;
  /** Needs @adtrue/js to show its full behaviour. */
  interactive?: boolean;
  /** Harness replaces text in [data-at-longtext] with a long Vietnamese string. */
  longText?: boolean;
}

export interface AriaRequirement {
  /** CSS selector, relative to the document. */
  selector: string;
  /** Each entry: an attribute name, or "name|other" meaning "at least one of". */
  requires: string[];
  message: string;
}

export interface ComponentState {
  attr: string;
  values?: string[];
  meaning: string;
}

export interface ComponentMeta {
  /** kebab-case, also the folder name */
  name: string;
  group: ComponentGroup;
  title: Bilingual;
  summary: Bilingual;
  use: Record<Lang, string[]>;
  avoid: Record<Lang, string[]>;
  /** e.g. "at-btn" */
  root: string;
  /** without root, e.g. ["primary","sm"] => .at-btn--primary */
  modifiers: string[];
  /** e.g. ["icon"] => .at-btn__icon */
  elements: string[];
  /** Elements (without root) that may sit outside the root element, e.g. input "wrap"/"prefix". */
  freeElements?: string[];
  /** Extra classes this component owns that do not follow root naming (e.g. "at-avatar-group"). */
  extraClasses?: string[];
  states: ComponentState[];
  aria: AriaRequirement[];
  /** Roots this component may be placed directly inside; empty = anywhere. */
  parents: string[];
  /** Name of the @adtrue/js behavior, if any (data-at-<behavior>). */
  behavior?: string;
  /** English: what works without JavaScript. */
  noJs: string;
  /** English notes */
  a11y: string[];
  mistakes: { bad: string; good: string; why: string }[];
  examples: ComponentExample[];
}
