import type { Behavior } from "../core";

/** Accordion over native <details>: with data-at-accordion="single", opening one item closes the others. */
export const accordion: Behavior = {
  name: "accordion",
  selector: '[data-at-accordion="single"]',
  attach(el) {
    // "toggle" does not bubble: listen in the capture phase.
    const onToggle = (e: Event) => {
      const opened = e.target as HTMLDetailsElement;
      if (!(opened instanceof HTMLDetailsElement) || !opened.open || opened.parentElement !== el) return;
      for (const d of el.children) if (d !== opened && d instanceof HTMLDetailsElement) d.open = false;
    };
    el.addEventListener("toggle", onToggle, true);
    return () => el.removeEventListener("toggle", onToggle, true);
  },
};
