import { isLocked, onInit, shared } from "./core";

/**
 * Read-only guard (spec 2026-12-16-state-debt-design.md §4.1): DS controls marked aria-readonly="true" whose native
 * element has no readonly attribute keep their value. One listener set per document; Tab still moves focus.
 * Batch 2 adds rows for checkbox, radio, switch, chip, segmented, swatch, slider and the choice cards.
 */
const GUARDED: { selector: string; keys: RegExp }[] = [
  // <select> changes with arrows, Home/End, PageUp/PageDown, Space and type-ahead letters.
  { selector: "select.at-select__control", keys: /^(Arrow(Up|Down|Left|Right)|Home|End|PageUp|PageDown| |Spacebar|.)$/u },
];

const guarded = (t: EventTarget | null): { keys: RegExp } | undefined => {
  if (!(t instanceof Element) || t.getAttribute("aria-readonly") !== "true" || !isLocked(t)) return undefined;
  return GUARDED.find((g) => t.matches(g.selector));
};

const installed = shared("readonlyGuard", () => new WeakSet<Document>());

export function installReadonlyGuard(doc: Document = document): void {
  if (installed.has(doc)) return;
  installed.add(doc);
  doc.addEventListener("mousedown", (e) => guarded(e.target) && e.preventDefault(), true);
  doc.addEventListener("keydown", (e) => {
    const g = guarded(e.target);
    if (g && !e.ctrlKey && !e.metaKey && !e.altKey && g.keys.test(e.key)) e.preventDefault();
  }, true);
}

onInit(() => typeof document !== "undefined" && installReadonlyGuard(document));
