import { controllers, emit, type Behavior } from "../core";

/** Tabs: upgrades link tabs to an ARIA tablist with automatic activation. */
export const tabs: Behavior = {
  name: "tabs",
  selector: "[data-at-tabs]",
  attach(el) {
    const list = el.querySelector<HTMLElement>(".at-tabs__list");
    const tabEls = [...el.querySelectorAll<HTMLElement>(".at-tabs__tab[data-at-tab]")];
    if (!list || !tabEls.length) return;
    const panelOf = (t: HTMLElement) => document.getElementById(t.getAttribute("data-at-tab") ?? "");
    list.setAttribute("role", "tablist");
    const initial = Math.max(0, tabEls.findIndex((t) => t.getAttribute("aria-current") === "page"));
    tabEls.forEach((t) => {
      t.setAttribute("role", "tab");
      t.removeAttribute("aria-current");
      if (!t.id) t.id = `${t.getAttribute("data-at-tab")}-tab`;
      const p = panelOf(t);
      if (p) {
        t.setAttribute("aria-controls", p.id);
        p.setAttribute("role", "tabpanel");
        p.setAttribute("aria-labelledby", t.id);
        p.removeAttribute("aria-label");
        p.tabIndex = 0;
      }
    });
    // A locked tab (aria-disabled, no href, no panel) joins the tablist as a tab people cannot pick (state-debt §5).
    const locked = [...list.querySelectorAll<HTMLElement>('.at-tabs__tab[aria-disabled="true"]:not([data-at-tab])')];
    // Their own role (often role="link" on an <a> without href, or none) comes back on destroy.
    const ownRole = new Map(locked.map((t) => [t, t.getAttribute("role")]));
    locked.forEach((t) => {
      t.setAttribute("role", "tab");
      t.setAttribute("aria-selected", "false");
      t.tabIndex = -1;
    });
    let current = -1;
    const select = (i: number, focus: boolean, quiet = false) => {
      const changed = i !== current;
      current = i;
      tabEls.forEach((t, j) => {
        const on = i === j;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const p = panelOf(t);
        if (p) p.hidden = !on;
      });
      if (focus) tabEls[i].focus();
      if (changed && !quiet) emit(el, "at:change", { value: tabEls[i].getAttribute("data-at-tab") });
    };
    const onClick = (e: Event) => {
      const t = (e.target as Element).closest<HTMLElement>(".at-tabs__tab");
      if (!t) return;
      e.preventDefault();
      const i = tabEls.indexOf(t);
      if (i >= 0) select(i, true);
    };
    const onKey = (e: KeyboardEvent) => {
      const i = tabEls.indexOf(document.activeElement as HTMLElement);
      if (i < 0) return;
      const n = tabEls.length;
      const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(next, true);
    };
    list.addEventListener("click", onClick);
    list.addEventListener("keydown", onKey);
    select(initial, false, true);
    controllers.set(el, {
      setValue(v) {
        const i = tabEls.findIndex((t) => t.getAttribute("data-at-tab") === v);
        if (i >= 0) select(i, false, true);
      },
    });
    return () => {
      controllers.delete(el);
      list.removeEventListener("click", onClick);
      list.removeEventListener("keydown", onKey);
      // Keep the selection for the next attach (StrictMode, Drupal detach/attach).
      if (current >= 0) tabEls[current].setAttribute("aria-current", "page");
      locked.forEach((t) => {
        const role = ownRole.get(t);
        if (role) t.setAttribute("role", role);
        else t.removeAttribute("role");
        t.removeAttribute("aria-selected");
        t.removeAttribute("tabindex");
      });
    };
  },
};
