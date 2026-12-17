import type { Behavior } from "../core";

/**
 * Text (spec 2026-12-17-missing-components-design.md §4.2): while CSS cuts the text (at-text--truncate / --clamp),
 * the element carries title = the full text, so a mouse user can read it; when it fits, the title goes away.
 * An author title is never touched. Screen readers always read the whole text (CSS only hides it visually).
 */
export const text: Behavior = {
  name: "text",
  selector: "[data-at-text]",
  attach(el) {
    if (el.hasAttribute("title") && !el.hasAttribute("data-at-text-title")) return;
    const measure = () => {
      const cut = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      if (cut) {
        el.setAttribute("title", (el.textContent ?? "").trim());
        el.setAttribute("data-at-text-title", "");
      } else if (el.hasAttribute("data-at-text-title")) {
        el.removeAttribute("title");
        el.removeAttribute("data-at-text-title");
      }
    };
    measure();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : undefined;
    ro?.observe(el);
    const mo = new MutationObserver(measure);
    mo.observe(el, { characterData: true, childList: true, subtree: true });
    return () => {
      ro?.disconnect();
      mo.disconnect();
      if (el.hasAttribute("data-at-text-title")) {
        el.removeAttribute("title");
        el.removeAttribute("data-at-text-title");
      }
    };
  },
};
