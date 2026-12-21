import { controllers, emit, type Behavior } from "../core";
import { restoreFocus } from "../focus";
import { float, onOutside } from "../overlay";

/**
 * Shared logic for <details>-based overlays (menu, popover, toggletip, popconfirm).
 * initialFocus: selector inside the content focused when it opens (popconfirm: Cancel).
 * Any [data-at-close] inside the content closes it and returns focus to the trigger;
 * [data-at-js-only][hidden] inside the content shows once JS runs (spec 2026-12-17-missing-components-design.md §4.5).
 */
function attachDetails(el: HTMLElement, opts: { root: string; roving: boolean; initialFocus?: string }) {
  const details = el as HTMLDetailsElement;
  const trigger = el.querySelector<HTMLElement>(`.${opts.root}__trigger`);
  const content = el.querySelector<HTMLElement>(`.${opts.root}__content`);
  if (!trigger || !content) return;
  const items = () => [...content.querySelectorAll<HTMLElement>(`.${opts.root}__item:not([disabled]):not([aria-disabled="true"])`)];
  let stopFloat: (() => void) | undefined;
  let stopOutside: (() => void) | undefined;
  /** Set by setOpen(): the next toggle event is programmatic and emits nothing. */
  let quiet = false;
  let last = details.open;

  const sync = () => {
    trigger.setAttribute("aria-expanded", String(details.open));
    if (details.open !== last) {
      last = details.open;
      if (quiet) quiet = false;
      else emit(el, "at:openchange", { open: details.open });
      if (details.open && opts.initialFocus) content.querySelector<HTMLElement>(opts.initialFocus)?.focus();
    }
    if (details.open) {
      stopFloat?.();
      stopFloat = float(trigger, content, el.classList.contains(`${opts.root}--end`) ? "bottom-end" : "bottom-start");
    } else {
      stopFloat?.();
      content.removeAttribute("style");
    }
  };
  const close = (focusTrigger: boolean) => {
    details.open = false;
    if (focusTrigger) restoreFocus(trigger);
  };
  const focusItem = (i: number) => {
    const list = items();
    if (!list.length) return;
    list[(i + list.length) % list.length].focus();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && details.open) {
      e.preventDefault();
      close(true);
      return;
    }
    if (!opts.roving) return;
    const list = items();
    const idx = list.indexOf(document.activeElement as HTMLElement);
    if (e.target === trigger && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      details.open = true;
      sync();
      focusItem(e.key === "ArrowDown" ? 0 : -1);
    } else if (content.contains(e.target as Node)) {
      if (e.key === "ArrowDown") focusItem(idx + 1);
      else if (e.key === "ArrowUp") focusItem(idx - 1);
      else if (e.key === "Home") focusItem(0);
      else if (e.key === "End") focusItem(-1);
      else if (e.key === "Tab") close(false);
      else if (e.key.length === 1 && /\S/.test(e.key)) {
        const k = e.key.toLocaleLowerCase("vi");
        const start = idx + 1;
        const next = [...list.slice(start), ...list.slice(0, start)].find((it) => it.textContent!.trim().toLocaleLowerCase("vi").startsWith(k));
        next?.focus();
      } else return;
      e.preventDefault();
    }
  };
  const onItemClick = (e: Event) => {
    const t = e.target as Element;
    if (t.closest(`.${opts.root}__item`) || t.closest("[data-at-close]")) close(true);
  };
  const jsOnly = [...content.querySelectorAll<HTMLElement>("[data-at-js-only][hidden]")];
  jsOnly.forEach((x) => (x.hidden = false));

  // Registered for the element's lifetime: the toggle event is async, so a quick outside click must still close it.
  stopOutside = onOutside([el], () => {
    if (details.open) close(false);
  });
  controllers.set(el, {
    setOpen(open) {
      if (open === details.open) return;
      quiet = true;
      details.open = open;
      sync();
    },
  });
  // With JS the content stays invisible until float() has placed it (CSS: [data-state="ready"]).
  el.setAttribute("data-state", "ready");
  details.addEventListener("toggle", sync);
  el.addEventListener("keydown", onKey);
  content.addEventListener("click", onItemClick);
  sync();
  return () => {
    controllers.delete(el);
    el.removeAttribute("data-state");
    details.removeEventListener("toggle", sync);
    el.removeEventListener("keydown", onKey);
    content.removeEventListener("click", onItemClick);
    stopFloat?.();
    stopOutside?.();
    jsOnly.forEach((x) => (x.hidden = true));
  };
}

export const menu: Behavior = { name: "menu", selector: "details[data-at-menu]", attach: (el) => attachDetails(el, { root: "at-menu", roving: true }) };
export const popover: Behavior = { name: "popover", selector: "details[data-at-popover]", attach: (el) => attachDetails(el, { root: "at-popover", roving: false }) };
export const toggletip: Behavior = { name: "toggletip", selector: "details[data-at-toggletip]", attach: (el) => attachDetails(el, { root: "at-toggletip", roving: false }) };
export const popconfirm: Behavior = {
  name: "popconfirm",
  selector: "details[data-at-popconfirm]",
  attach: (el) => attachDetails(el, { root: "at-popconfirm", roving: false, initialFocus: "[data-at-close]" }),
};
