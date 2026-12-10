import { emit, type Behavior } from "../core";
import { getColorScheme, isColorScheme, setColorScheme, syncColorScheme } from "../scheme";

/**
 * Colour scheme toggle: a dropdown menu (data-at-menu does keyboard, open / close, placement) whose
 * menuitemradio items carry data-at-scheme-value="light|dark|system". No controller: the menu owns this
 * element's (setOpen); code sets the scheme with setColorScheme().
 */
export const scheme: Behavior = {
  name: "scheme",
  selector: "[data-at-scheme]",
  attach(el) {
    const wasHidden = el.hidden;
    el.hidden = false; // data-at-js-only: usable once JS runs
    // The trigger's name also says the current choice ("Giao diện: Tối"), which sighted users read off its icon.
    const trigger = el.querySelector<HTMLElement>("summary");
    const label = trigger?.getAttribute("aria-label") ?? null;

    const sync = () => {
      const value = getColorScheme();
      el.setAttribute("data-scheme", value);
      let current = "";
      for (const item of el.querySelectorAll<HTMLElement>("[data-at-scheme-value]")) {
        const on = item.getAttribute("data-at-scheme-value") === value;
        item.setAttribute("aria-checked", String(on));
        if (on) current = item.textContent?.trim() ?? "";
      }
      if (trigger && label) trigger.setAttribute("aria-label", current ? `${label}: ${current}` : label);
    };
    const onClick = (e: Event) => {
      const item = (e.target as Element).closest<HTMLElement>("[data-at-scheme-value]");
      const value = item?.getAttribute("data-at-scheme-value");
      if (!item || !el.contains(item) || !isColorScheme(value)) return;
      const changed = getColorScheme() !== value;
      setColorScheme(value);
      sync();
      if (changed) emit(el, "at:change", { value });
    };
    el.addEventListener("click", onClick);
    // Other toggles and other tabs (watchColorScheme) announce changes on document.
    document.addEventListener("at:schemechange", sync);
    // Never show a choice the page does not wear (head script left out), and keep the cookie alive.
    syncColorScheme();
    sync();
    return () => {
      el.removeEventListener("click", onClick);
      document.removeEventListener("at:schemechange", sync);
      el.removeAttribute("data-scheme");
      if (trigger && label) trigger.setAttribute("aria-label", label);
      el.hidden = wasHidden;
    };
  },
};
