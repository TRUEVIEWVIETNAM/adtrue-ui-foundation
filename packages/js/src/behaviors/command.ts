import type { Behavior } from "../core";
import { restoreFocus, trapFocus } from "../focus";
import { fold } from "../text";

interface CommandItem {
  group?: string;
  label: string;
  href?: string;
  /** Shown but not choosable: aria-disabled, skipped by the arrow keys (state-debt §5). */
  disabled?: boolean;
}

/** Command palette: Ctrl/⌘+K or the trigger opens it; type to filter (diacritic-insensitive); Enter opens. */
export const command: Behavior = {
  name: "command",
  selector: "dialog[data-at-command]",
  attach(dialog) {
    const dlg = dialog as HTMLDialogElement;
    const input = dlg.querySelector<HTMLInputElement>(".at-command__input");
    const list = dlg.querySelector<HTMLElement>(".at-command__list");
    const empty = dlg.querySelector<HTMLElement>(".at-command__empty");
    const data = dlg.querySelector<HTMLScriptElement>("script[data-at-command-items]");
    if (!input || !list) return;
    // Read on every render so items updated after attach (e.g. by React) are used.
    const items = (): CommandItem[] => (data ? JSON.parse(data.textContent || "[]") : []);
    const triggers = [...document.querySelectorAll<HTMLElement>(`[data-at-command-open="${dlg.id}"]`)];
    let active = -1;
    let opener: HTMLElement | null = null;
    let release: (() => void) | undefined;

    const options = () => [...list.querySelectorAll<HTMLElement>(".at-command__option")];
    /** Moves to option i, or past disabled options in direction `dir` (wrapping), so the arrow keys skip them. */
    const setActive = (i: number, dir: 1 | -1 = 1) => {
      const opts = options();
      const usable = opts.filter((o) => o.getAttribute("aria-disabled") !== "true").length;
      if (!usable) {
        active = -1;
        opts.forEach((o) => o.setAttribute("aria-selected", "false"));
        input.removeAttribute("aria-activedescendant");
        return;
      }
      active = (i + opts.length) % opts.length;
      while (opts[active].getAttribute("aria-disabled") === "true") active = (active + dir + opts.length) % opts.length;
      opts.forEach((o, j) => o.setAttribute("aria-selected", String(j === active)));
      input.setAttribute("aria-activedescendant", opts[active].id);
      opts[active].scrollIntoView({ block: "nearest" });
    };
    const render = () => {
      const q = fold(input.value.trim());
      const matches = items().filter((it) => !q || fold(it.label).includes(q));
      list.innerHTML = "";
      let group: string | undefined;
      matches.forEach((it, i) => {
        if (it.group && it.group !== group) {
          group = it.group;
          const g = document.createElement("li");
          g.className = "at-command__group";
          g.setAttribute("role", "presentation");
          g.textContent = it.group;
          list.append(g);
        }
        const li = document.createElement("li");
        li.className = "at-command__option";
        li.id = `${dlg.id}-opt-${i}`;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", "false");
        li.textContent = it.label;
        if (it.href) li.dataset.href = it.href;
        if (it.disabled) li.setAttribute("aria-disabled", "true");
        list.append(li);
      });
      if (empty) empty.hidden = matches.length > 0;
      setActive(0);
    };
    const go = (opt: HTMLElement | undefined) => {
      if (opt?.getAttribute("aria-disabled") === "true") return;
      const href = opt?.dataset.href;
      if (href) {
        dlg.close();
        window.location.assign(href);
      }
    };
    const open = (from: HTMLElement | null) => {
      opener = from ?? (document.activeElement as HTMLElement | null);
      input.value = "";
      render();
      if (!dlg.open) dlg.showModal();
      release = trapFocus(dlg);
      input.focus();
    };
    const onGlobalKey = (e: KeyboardEvent) => {
      if (!dlg.isConnected) {
        document.removeEventListener("keydown", onGlobalKey);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if (dlg.open) return;
        e.preventDefault();
        open(null);
      }
    };
    const onTrigger = (e: Event) => {
      e.preventDefault();
      open(e.currentTarget as HTMLElement);
    };
    const onInputKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") setActive(active + 1);
      else if (e.key === "ArrowUp") setActive(active - 1, -1);
      else if (e.key === "Enter") go(options()[active]);
      else return;
      e.preventDefault();
    };
    const onListClick = (e: Event) => go((e.target as Element).closest<HTMLElement>(".at-command__option") ?? undefined);
    const onClose = () => {
      release?.();
      restoreFocus(opener);
    };
    document.addEventListener("keydown", onGlobalKey);
    triggers.forEach((t) => t.addEventListener("click", onTrigger));
    input.addEventListener("input", render);
    input.addEventListener("keydown", onInputKey);
    list.addEventListener("click", onListClick);
    dlg.addEventListener("close", onClose);
    return () => {
      document.removeEventListener("keydown", onGlobalKey);
      triggers.forEach((t) => t.removeEventListener("click", onTrigger));
      input.removeEventListener("input", render);
      input.removeEventListener("keydown", onInputKey);
      list.removeEventListener("click", onListClick);
      dlg.removeEventListener("close", onClose);
    };
  },
};
