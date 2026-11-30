import type { Behavior } from "../core";

const DELAY = 500;

/** Tooltip: 500ms hover delay, immediate on focus, Esc hides. CSS alone already shows it on hover/focus. */
export const tooltip: Behavior = {
  name: "tooltip",
  selector: "[data-at-tooltip]",
  attach(el) {
    let timer: number | undefined;
    const set = (state: "open" | "closed") => {
      window.clearTimeout(timer);
      el.setAttribute("data-state", state);
    };
    const onEnter = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => set("open"), DELAY);
    };
    const onLeave = () => {
      if (!el.contains(document.activeElement)) set("closed");
      else window.clearTimeout(timer);
    };
    const onFocusIn = () => set("open");
    const onFocusOut = () => set("closed");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") set("closed");
    };
    set("closed");
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    el.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      el.removeAttribute("data-state");
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      el.removeEventListener("keydown", onKey);
    };
  },
};
