import { controllers, emit, type Behavior } from "../core";
import { restoreFocus } from "../focus";

/** App shell: the topbar menu opens the sidebar as a drawer on phones. */
export const shell: Behavior = {
  name: "shell",
  selector: "[data-at-shell]",
  attach(el) {
    const menu = el.querySelector<HTMLElement>(".at-topbar__menu");
    const sidebar = el.querySelector<HTMLElement>(".at-shell__sidebar");
    if (!menu || !sidebar) return;
    el.setAttribute("data-state", el.getAttribute("data-state") === "open" ? "open" : "closed");
    menu.setAttribute("aria-expanded", String(el.getAttribute("data-state") === "open"));
    const set = (open: boolean, returnFocus = false, quiet = false) => {
      const changed = (el.getAttribute("data-state") === "open") !== open;
      el.setAttribute("data-state", open ? "open" : "closed");
      if (changed && !quiet) emit(el, "at:openchange", { open });
      menu.setAttribute("aria-expanded", String(open));
      if (open) sidebar.querySelector<HTMLElement>("a, button")?.focus();
      else if (returnFocus) restoreFocus(menu);
    };
    const onMenu = (e: Event) => {
      e.preventDefault();
      set(el.getAttribute("data-state") !== "open");
    };
    const onClose = (e: Event) => {
      // The close link, or the backdrop (the sidebar wrapper's ::before, so the target is the wrapper).
      if (e.target !== sidebar && !(e.target as Element).closest(".at-sidebar__close")) return;
      e.preventDefault();
      set(false, true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!el.isConnected) return document.removeEventListener("keydown", onKey);
      if (e.key === "Escape" && el.getAttribute("data-state") === "open") set(false, true);
    };
    controllers.set(el, { setOpen: (open) => set(open, false, true) });
    menu.addEventListener("click", onMenu);
    sidebar.addEventListener("click", onClose);
    document.addEventListener("keydown", onKey);
    return () => {
      controllers.delete(el);
      menu.removeEventListener("click", onMenu);
      sidebar.removeEventListener("click", onClose);
      document.removeEventListener("keydown", onKey);
    };
  },
};
