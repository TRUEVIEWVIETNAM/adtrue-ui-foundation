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
      // A group's summary shows its flyout instead (the flyout carries the group name).
      if (!isRail() || target.closest(".at-sidebar__group")) return;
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

    // Rail flyouts for sidebar groups (details.at-sidebar__group): hover / focus / click opens, leaving / Esc closes.
    let flyout: { group: HTMLDetailsElement; wasOpen: boolean; stop: () => void } | null = null;
    let flyoutTimer: number | undefined;
    // Focus returned to the summary by Esc must not reopen the flyout.
    let returning = false;
    const groupOf = (node: EventTarget | null) => (node instanceof Element ? node.closest<HTMLDetailsElement>(".at-sidebar__group") : null);
    const hideFlyout = (focusSummary = false) => {
      window.clearTimeout(flyoutTimer);
      if (!flyout) return;
      const { group, wasOpen, stop } = flyout;
      flyout = null;
      stop();
      group.removeAttribute("data-at-flyout");
      group.querySelector<HTMLElement>(".at-sidebar__sub")?.removeAttribute("style");
      group.open = wasOpen;
      if (focusSummary) {
        returning = true;
        group.querySelector<HTMLElement>("summary")?.focus();
        returning = false;
      }
    };
    const showFlyout = (group: HTMLDetailsElement) => {
      window.clearTimeout(flyoutTimer);
      if (!isRail() || flyout?.group === group) return;
      hideFlyout();
      const summary = group.querySelector<HTMLElement>("summary");
      const sub = group.querySelector<HTMLElement>(".at-sidebar__sub");
      if (!summary || !sub) return;
      hideTip();
      const wasOpen = group.open;
      group.open = true;
      group.setAttribute("data-at-flyout", "");
      sub.setAttribute("data-at-label", summary.querySelector(".at-sidebar__label")?.textContent?.trim() ?? "");
      flyout = { group, wasOpen, stop: float(summary, sub, "right-start") };
    };
    const onGroupOver = (e: MouseEvent) => {
      const group = groupOf(e.target);
      if (group) showFlyout(group);
    };
    const onGroupOut = (e: MouseEvent) => {
      const group = groupOf(e.target);
      if (!group || flyout?.group !== group || (e.relatedTarget instanceof Node && group.contains(e.relatedTarget))) return;
      if (group.contains(document.activeElement)) return;
      flyoutTimer = window.setTimeout(() => hideFlyout(), 150);
    };
    const onGroupFocusIn = (e: FocusEvent) => {
      const group = groupOf(e.target);
      if (group && !returning) showFlyout(group);
    };
    const onGroupFocusOut = (e: FocusEvent) => {
      const group = groupOf(e.target);
      if (!group || flyout?.group !== group || (e.relatedTarget instanceof Node && group.contains(e.relatedTarget))) return;
      hideFlyout();
    };
    const onGroupClick = (e: MouseEvent) => {
      // In the rail the summary opens the flyout, it does not unfold the group inside the narrow bar. A click only
      // opens: the hover or focus just before it (mouse, tap, Tab then Enter) has opened it already, and a toggle
      // would close it again. Leaving, focus moving out and Esc close it.
      const summary = e.target instanceof Element ? e.target.closest("summary") : null;
      const group = groupOf(summary);
      if (!summary || !group || !isRail()) return;
      e.preventDefault();
      showFlyout(group);
    };
    const onGroupKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && flyout && flyout.group.contains(e.target as Node)) {
        e.stopPropagation();
        hideFlyout(true);
      }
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
    panel.addEventListener("mouseover", onGroupOver);
    panel.addEventListener("mouseout", onGroupOut);
    panel.addEventListener("focusin", onGroupFocusIn);
    panel.addEventListener("focusout", onGroupFocusOut);
    panel.addEventListener("click", onGroupClick);
    panel.addEventListener("keydown", onGroupKey);
    document.addEventListener("keydown", onKey);
    return () => {
      hideFlyout();
      panel.removeEventListener("mouseover", onGroupOver);
      panel.removeEventListener("mouseout", onGroupOut);
      panel.removeEventListener("focusin", onGroupFocusIn);
      panel.removeEventListener("focusout", onGroupFocusOut);
      panel.removeEventListener("click", onGroupClick);
      panel.removeEventListener("keydown", onGroupKey);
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
