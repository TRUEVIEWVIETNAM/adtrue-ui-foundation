export type Lang = "vi" | "en";
export type Bilingual = Record<Lang, string>;
/** Purpose-based grouping used by docs navigation and ai/components.json. */
export type ComponentGroup = "layout" | "action" | "input" | "data" | "navigation" | "feedback" | "overlay" | "agent";
export const COMPONENT_GROUPS: { id: ComponentGroup; vi: string; en: string }[] = [
  { id: "layout", vi: "Bố cục", en: "Layout" },
  { id: "action", vi: "Nút & thao tác", en: "Buttons & actions" },
  { id: "input", vi: "Nhập dữ liệu", en: "Data input" },
  { id: "data", vi: "Hiển thị dữ liệu", en: "Data display" },
  { id: "navigation", vi: "Điều hướng", en: "Navigation" },
  { id: "feedback", vi: "Phản hồi", en: "Feedback" },
  { id: "overlay", vi: "Lớp nổi", en: "Overlays" },
  { id: "agent", vi: "Agent kit (trợ lý AI)", en: "Agent kit" },
];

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
  /** Attributes the element must not have (e.g. href on a disabled link). */
  forbids?: string[];
  message: string;
}

/** Canonical state names (spec 2026-12-16-state-framework-design.md). "custom" = a state of one component only. */
export type StateId =
  | "disabled" | "readonly" | "loading" | "selected" | "indeterminate" | "expanded"
  | "invalid" | "warning" | "success"
  | "empty" | "skeleton" | "error" | "overflow"
  | "custom";

export interface ComponentState {
  id: StateId;
  /** The attribute (control and validation states) or the child class (data states). */
  attr: string;
  values?: string[];
  meaning: string;
}

/** One equivalent name, or several when one AdTRUE component covers several entries. */
export type RefName = string | string[];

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
  /** without root, e.g. ["primary","sm"] => .at-btn--filled */
  modifiers: string[];
  /** Modifiers kept for existing markup but no longer recommended (the checker warns where a rule covers them). */
  deprecated?: { modifier: string; since: string; use: Bilingual }[];
  /** e.g. ["icon"] => .at-btn__icon */
  elements: string[];
  /** Elements (without root) that may sit outside the root element, e.g. input "wrap"/"prefix". */
  freeElements?: string[];
  /** Extra classes this component owns that do not follow root naming (e.g. "at-avatar-group"). */
  extraClasses?: string[];
  states: ComponentState[];
  /** States required on top of the group's defaults (registry/states.ts GROUP_REQUIRED). */
  requiredStates?: StateId[];
  /** Required states that do not apply to this component, each with a reason. */
  stateExemptions?: { id: StateId; reason: Bilingual }[];
  aria: AriaRequirement[];
  /** Roots this component may be placed directly inside; empty = anywhere. */
  parents: string[];
  /** Name of the @adtrue/js behavior, if any (data-at-<behavior>). */
  behavior?: string;
  /**
   * Equivalent component in other systems (spec 2026-12-17-missing-components-design.md §1.1); "—" = looked, none.
   * Mantine stays in `mantine`. A list when one AdTRUE component covers several entries of that system. `own` says why
   * AdTRUE needs it when neither Carbon nor Ant has one (spec 2026-12-18-own-components-review-design.md §2).
   */
  refs?: { carbon?: RefName; ant?: RefName; polaris?: RefName; own?: Bilingual };
  /** The whole component is kept for existing markup but replaced (spec 2026-12-18-own-components-review-design.md §3.2). */
  deprecatedComponent?: { since: string; use: Bilingual; /** old class → new class */ map: Record<string, string> };
  /** Matching Mantine page after https://mantine.dev/ (e.g. "core/button"): the visual reference, never a dependency. */
  mantine?: string;
  /** English: what works without JavaScript. */
  noJs: string;
  /** English notes */
  a11y: string[];
  mistakes: { bad: string; good: string; why: string }[];
  examples: ComponentExample[];
}
