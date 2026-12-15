import { emit, type Behavior } from "../core";

const SELECTED = '[aria-current]:not([aria-current="false"]), [aria-pressed="true"]';

/**
 * Quick filter. Links need nothing. Buttons (filtering in place): one aria-pressed="true" at a time, then at:change
 * with { value } from data-value. --scroll: the selected item is scrolled into the row on load (the row only,
 * never the page).
 */
export const quickFilter: Behavior = {
  name: "quick-filter",
  selector: "[data-at-quick-filter]",
  attach(el) {
    const list = el.querySelector<HTMLElement>(":scope > .at-quick-filter__list");
    if (!list) return;
    const current = list.querySelector<HTMLElement>(`:scope > .at-quick-filter__item:is(${SELECTED})`);
    if (current && list.scrollWidth > list.clientWidth) {
      const l = list.getBoundingClientRect();
      const c = current.getBoundingClientRect();
      list.scrollLeft += c.left - l.left - (l.width - c.width) / 2;
    }
    const onClick = (e: Event) => {
      const item = (e.target as Element).closest<HTMLButtonElement>("button.at-quick-filter__item[aria-pressed]");
      if (!item || item.parentElement !== list || item.disabled) return;
      if (item.getAttribute("aria-pressed") === "true") return;
      for (const b of list.querySelectorAll<HTMLButtonElement>(":scope > button.at-quick-filter__item[aria-pressed]")) b.setAttribute("aria-pressed", String(b === item));
      emit(el, "at:change", { value: item.getAttribute("data-value") ?? "" });
    };
    list.addEventListener("click", onClick);
    return () => list.removeEventListener("click", onClick);
  },
};
