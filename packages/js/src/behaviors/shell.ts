import { controllers, emit, generated, type Behavior } from "../core";
import { restoreFocus } from "../focus";
import { float } from "../overlay";

const DEFAULT_PERSIST_KEY = "at-sidebar-collapsed";
const HOVER_DELAY = 150;

function storageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or disabled storage errors.
  }
}

/** App shell: mobile drawer, desktop sidebar collapse/persist, and floating rail tooltips. */
export const shell: Behavior = {
  name: "shell",
  selector: "[data-at-shell]",
  attach(el) {
    const menu = el.querySelector<HTMLElement>(".at-topbar__menu");
    const sidebar = el.querySelector<HTMLElement>(".at-shell__sidebar");
    if (!menu || !sidebar) return;
    const panel = sidebar.querySelector<HTMLElement>(".at-sidebar") ?? sidebar;
    const toggle = panel.querySelector<HTMLElement>(".at-sidebar__toggle");

    el.setAttribute("data-state", el.getAttribute("data-state") === "open" ? "open" : "closed");
    menu.setAttribute("aria-expanded", String(el.getAttribute("data-state") === "open"));
    const setOpen = (open: boolean, returnFocus = false, quiet = false) => {
      const changed = (el.getAttribute("data-state") === "open") !== open;
      el.setAttribute("data-state", open ? "open" : "closed");
      if (changed && !quiet) emit(el, "at:openchange", { open });
      menu.setAttribute("aria-expanded", String(open));
      if (open) sidebar.querySelector<HTMLElement>("a, button")?.focus();
      else if (returnFocus) restoreFocus(menu);
    };

    const persistAttr = el.getAttribute("data-at-persist");
    const persistKey = persistAttr === "false" ? null : persistAttr || DEFAULT_PERSIST_KEY;
    const collapseLabel = toggle?.getAttribute("data-at-label-collapse") || "Thu gọn menu";
    const expandLabel = toggle?.getAttribute("data-at-label-expand") || "Mở rộng menu";

    const syncToggleAria = (collapsed: boolean) => {
      if (!toggle) return;
      toggle.setAttribute("aria-expanded", String(!collapsed));
      toggle.setAttribute("aria-label", collapsed ? expandLabel : collapseLabel);
    };

    const setCollapsed = (collapsed: boolean, opts: { quiet?: boolean; persist?: boolean } = {}) => {
      const prev = el.getAttribute("data-collapsed") === "true";
      el.setAttribute("data-collapsed", String(collapsed));
      syncToggleAria(collapsed);
      if (opts.persist && persistKey) storageSet(persistKey, collapsed ? "1" : "0");
      if (prev !== collapsed && !opts.quiet) emit(el, "at:change", { value: collapsed });
    };

    if (toggle) {
      toggle.hidden = false;
      if (el.hasAttribute("data-collapsed")) {
        syncToggleAria(el.getAttribute("data-collapsed") === "true");
      } else if (persistKey && storageGet(persistKey) === "1") {
        setCollapsed(true, { quiet: true, persist: false });
      } else {
        syncToggleAria(false);
      }
    }

    // Floating tooltip for rail items (both tablet 768–1199px and collapsed desktop >=1200px).
    const tip = generated(document.createElement("div"));
    tip.className = "at-sidebar__tooltip";
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    el.append(tip);

    let hoverTimer: number | undefined;
    let activeTarget: HTMLElement | null = null;
    let stopFloat: (() => void) | undefined;

    const isRail = () => {
      const w = panel.getBoundingClientRect().width;
      return w > 0 && w <= 80;
    };

    const hideTip = () => {
      window.clearTimeout(hoverTimer);
      activeTarget = null;
      stopFloat?.();
      stopFloat = undefined;
      tip.hidden = true;
      tip.removeAttribute("style");
    };

    const showTip = (target: HTMLElement) => {
      if (!isRail()) return;
      const labelText = target.querySelector(".at-sidebar__label")?.textContent?.trim() ?? "";
      const text = target.matches(".at-sidebar__toggle") ? target.getAttribute("aria-label") || labelText : labelText;
      if (!text) return;
      if (activeTarget === target && !tip.hidden) return;
      stopFloat?.();
      activeTarget = target;
      tip.textContent = text;
      tip.hidden = false;
      stopFloat = float(target, tip, "right");
    };

    const navItemOf = (node: EventTarget | null) =>
      node instanceof Element ? node.closest<HTMLElement>(".at-sidebar__item, .at-sidebar__toggle") : null;

    const onPointerOver = (e: MouseEvent) => {
      const target = navItemOf(e.target);
      if (!target || (e.relatedTarget instanceof Node && target.contains(e.relatedTarget))) return;
      if (!isRail()) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => showTip(target), HOVER_DELAY);
    };

    const onPointerOut = (e: MouseEvent) => {
      const target = navItemOf(e.target);
      if (!target || (e.relatedTarget instanceof Node && target.contains(e.relatedTarget))) return;
      window.clearTimeout(hoverTimer);
      if (activeTarget === target && !target.contains(document.activeElement)) hideTip();
    };

    const onFocusIn = (e: FocusEvent) => {
      const target = navItemOf(e.target);
      if (!target) return;
      window.clearTimeout(hoverTimer);
      showTip(target);
    };

    const onFocusOut = (e: FocusEvent) => {
      const target = navItemOf(e.target);
      if (!target || (e.relatedTarget instanceof Node && target.contains(e.relatedTarget))) return;
      if (activeTarget === target) hideTip();
    };

    const onMenu = (e: Event) => {
      e.preventDefault();
      setOpen(el.getAttribute("data-state") !== "open");
    };
    const onClose = (e: Event) => {
      // The close link, or the backdrop (the sidebar wrapper's ::before, so the target is the wrapper).
      if (e.target !== sidebar && !(e.target as Element).closest(".at-sidebar__close")) return;
      e.preventDefault();
      setOpen(false, true);
    };
    const onToggle = (e: Event) => {
      e.preventDefault();
      hideTip();
      setCollapsed(el.getAttribute("data-collapsed") !== "true", { persist: true });
    };
    const onKey = (e: KeyboardEvent) => {
      if (!el.isConnected) return document.removeEventListener("keydown", onKey);
      if (e.key === "Escape") {
        hideTip();
        if (el.getAttribute("data-state") === "open") setOpen(false, true);
      }
    };

    controllers.set(el, {
      setOpen: (open) => setOpen(open, false, true),
      setValue: (value) => setCollapsed(Boolean(value), { quiet: true, persist: false }),
    });
    menu.addEventListener("click", onMenu);
    sidebar.addEventListener("click", onClose);
    toggle?.addEventListener("click", onToggle);
    panel.addEventListener("mouseover", onPointerOver);
    panel.addEventListener("mouseout", onPointerOut);
    panel.addEventListener("focusin", onFocusIn);
    panel.addEventListener("focusout", onFocusOut);
    panel.addEventListener("click", hideTip);
    document.addEventListener("keydown", onKey);
    return () => {
      controllers.delete(el);
      hideTip();
      tip.remove();
      menu.removeEventListener("click", onMenu);
      sidebar.removeEventListener("click", onClose);
      toggle?.removeEventListener("click", onToggle);
      panel.removeEventListener("mouseover", onPointerOver);
      panel.removeEventListener("mouseout", onPointerOut);
      panel.removeEventListener("focusin", onFocusIn);
      panel.removeEventListener("focusout", onFocusOut);
      panel.removeEventListener("click", hideTip);
      document.removeEventListener("keydown", onKey);
    };
  },
};
