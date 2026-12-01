import { emit, type Behavior } from "../core";
import { float } from "../overlay";

/** Hover card: opens on hover or keyboard focus after a delay, closes on leave, blur or Esc; focus stays on the target. */
export const hovercard: Behavior = {
  name: "hover-card",
  selector: "[data-at-hover-card]",
  attach(el) {
    const target = el.querySelector<HTMLElement>(".at-hover-card__target");
    const dropdown = el.querySelector<HTMLElement>(".at-hover-card__dropdown");
    if (!target || !dropdown) return;
    const delay = (a: string) => {
      const v = el.getAttribute(a);
      return v === null || v === "" ? 150 : Number(v);
    };
    let timer: number | undefined;
    let stopFloat: (() => void) | undefined;
    const set = (open: boolean) => {
      window.clearTimeout(timer);
      if (open === !dropdown.hidden) return;
      dropdown.hidden = !open;
      // Esc dismisses the card wherever focus is (WCAG 1.4.13), also when it was opened by the mouse.
      if (open) {
        stopFloat = float(target, dropdown, "bottom-start");
        document.addEventListener("keydown", onKey);
      } else {
        document.removeEventListener("keydown", onKey);
        stopFloat?.();
        stopFloat = undefined;
        dropdown.removeAttribute("style");
      }
      emit(el, "at:openchange", { open });
    };
    const later = (open: boolean) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => set(open), delay(open ? "data-open-delay" : "data-close-delay"));
    };
    const onEnter = () => later(true);
    const onLeave = () => {
      if (!el.contains(document.activeElement)) later(false);
    };
    const onFocusIn = () => later(true);
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) set(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || dropdown.hidden) return;
      e.preventDefault();
      set(false);
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
      stopFloat?.();
      dropdown.hidden = true;
      dropdown.removeAttribute("style");
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
    };
  },
};
