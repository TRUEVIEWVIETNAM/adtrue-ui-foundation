import { generated, isLocked } from "./core";
import { float, onOutside } from "./overlay";
import { fold } from "./text";

let uid = 0;
export const nextId = (p: string) => `${p}-${++uid}`;

/** An option with a value apart from its text, and an optional group heading (optgroup label). */
export interface ListItem {
  value: string;
  label: string;
  group?: string;
}

export interface ListboxOptions {
  /** Called after the user picks an option (already applied). */
  onChange?: (value: string) => void;
  root: string;
  input: HTMLInputElement | HTMLTextAreaElement;
  container: HTMLElement;
  /** Options for the current query: plain strings (value = text) or items with a value and a group. */
  items: (query: string) => Array<string | ListItem>;
  /** Render at most this many options; a last row then says `moreLabel`. */
  limit?: number;
  moreLabel?: string;
  isSelected?: (value: string) => boolean;
  onPick: (value: string) => void;
  multiselectable?: boolean;
  /** Highlight the query inside option text. */
  highlight?: boolean;
  /** Keep open after picking (multi-select). */
  stayOpen?: boolean;
  /**
   * The query at the caret, or null when the list should be closed (Mentions: the text after "@"). Without it the
   * whole input is the query and arrow keys open the list; with it arrows only move inside an open list.
   */
  query?: () => string | null;
  /** Row shown (not an option) when nothing matches; without it the list closes instead. */
  empty?: string;
  /** Second line under an option's label (a person's department). */
  describe?: (value: string) => string | undefined;
  /** Tab picks the active option too (Mentions). */
  tabPicks?: boolean;
  /** Same width as the input (default); false lets CSS size the list. */
  matchWidth?: boolean;
}

/** A combobox popup listbox: filtering, aria-activedescendant, keyboard, outside click. */
export function listbox(o: ListboxOptions) {
  // Adopt a listbox rendered by a framework (React) or create one.
  const existing = o.container.querySelector<HTMLUListElement>(`:scope > .${o.root}__listbox`);
  const list = existing ?? generated(document.createElement("ul"));
  list.className = `${o.root}__listbox`;
  if (!list.id) list.id = nextId(o.root);
  list.setAttribute("role", "listbox");
  if (o.multiselectable) list.setAttribute("aria-multiselectable", "true");
  list.hidden = true;
  if (!existing) o.container.append(list);
  o.input.setAttribute("role", "combobox");
  o.input.setAttribute("aria-autocomplete", "list");
  o.input.setAttribute("aria-controls", list.id);
  o.input.setAttribute("aria-expanded", "false");
  let active = -1;
  let stopFloat: (() => void) | undefined;

  const opts = () => [...list.querySelectorAll<HTMLElement>(`.${o.root}__option`)];
  const setActive = (i: number) => {
    const all = opts();
    all.forEach((el) => el.removeAttribute("data-active"));
    if (!all.length) {
      active = -1;
      o.input.removeAttribute("aria-activedescendant");
      return;
    }
    active = (i + all.length) % all.length;
    all[active].setAttribute("data-active", "");
    o.input.setAttribute("aria-activedescendant", all[active].id);
    all[active].scrollIntoView({ block: "nearest" });
  };
  const render = (query: string) => {
    list.innerHTML = "";
    const q = fold(query.trim());
    const all = o.items(query).map((x) => (typeof x === "string" ? { value: x, label: x } : x));
    const shown = o.limit != null ? all.slice(0, o.limit) : all;
    let group: string | undefined;
    let headId = "";
    shown.forEach(({ value, label, group: g }, i) => {
      if (g && g !== group) {
        const head = document.createElement("li");
        head.className = `${o.root}__group`;
        head.id = headId = `${list.id}-g${i}`;
        head.setAttribute("role", "presentation");
        head.textContent = g;
        list.append(head);
      }
      group = g;
      const li = document.createElement("li");
      li.className = `${o.root}__option`;
      li.id = `${list.id}-${i}`;
      li.setAttribute("role", "option");
      li.dataset.value = value;
      li.setAttribute("aria-selected", String(o.isSelected?.(value) ?? false));
      // The heading is not an option: screen readers hear the group as the option's description.
      if (g) li.setAttribute("aria-describedby", headId);
      const at = q ? fold(label).indexOf(q) : -1;
      if (o.highlight && at >= 0) {
        const mark = document.createElement("mark");
        mark.className = `${o.root}__match`;
        mark.textContent = label.slice(at, at + q.length);
        li.append(label.slice(0, at), mark, label.slice(at + q.length));
      } else li.textContent = label;
      const extra = o.describe?.(value);
      if (extra) {
        const d = document.createElement("span");
        d.className = `${o.root}__description`;
        d.textContent = extra;
        li.append(d);
      }
      list.append(li);
    });
    if (shown.length < all.length && o.moreLabel) {
      const more = document.createElement("li");
      more.className = `${o.root}__more`;
      more.setAttribute("role", "presentation");
      more.textContent = o.moreLabel.replace("{n}", String(all.length - shown.length));
      list.append(more);
    }
    if (!shown.length && o.empty) {
      const none = document.createElement("li");
      none.className = `${o.root}__empty`;
      none.setAttribute("role", "presentation");
      none.textContent = o.empty;
      list.append(none);
    }
    active = -1;
    o.input.removeAttribute("aria-activedescendant");
  };
  const current = () => (o.query ? o.query() : o.input.value);
  const open = (query = "") => {
    if (isLocked(o.input) || (o.query && (o.input.readOnly || o.input.disabled))) return;
    render(query);
    // Nothing matches (free text): an empty popup would only cover the page.
    if (!opts().length && !o.empty) return close();
    list.hidden = false;
    o.input.setAttribute("aria-expanded", "true");
    stopFloat ??= float(o.input.closest(`.${o.root}__control`) as HTMLElement ?? o.input, list, "bottom-start", o.matchWidth ?? true);
  };
  const close = () => {
    list.hidden = true;
    o.input.setAttribute("aria-expanded", "false");
    o.input.removeAttribute("aria-activedescendant");
    stopFloat?.();
    stopFloat = undefined;
    list.removeAttribute("style");
  };
  const pick = (el: HTMLElement | undefined) => {
    if (!el) return;
    o.onPick(el.dataset.value!);
    if (o.stayOpen) {
      const keep = active;
      render(current() ?? "");
      setActive(keep);
    } else close();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      // With a caret query (a textarea) arrows move the caret until the list is open.
      if (list.hidden && o.query) return;
      if (list.hidden) open(o.input.value);
      setActive(active + (e.key === "ArrowDown" ? 1 : -1));
    } else if ((e.key === "Enter" || (e.key === "Tab" && o.tabPicks)) && !list.hidden && active >= 0) pick(opts()[active]);
    else if (e.key === "Escape" && !list.hidden) close();
    else return;
    e.preventDefault();
  };
  const onInput = () => {
    const q = current();
    if (q === null) close();
    else open(q);
  };
  const onClick = (e: Event) => pick((e.target as Element).closest<HTMLElement>(`.${o.root}__option`) ?? undefined);
  const field: HTMLElement = o.input;
  field.addEventListener("keydown", onKey);
  field.addEventListener("input", onInput);
  const onDown = (e: Event) => e.preventDefault();
  list.addEventListener("mousedown", onDown);
  list.addEventListener("click", onClick);
  const stopOutside = onOutside([o.container], close);
  // Focus leaving the field for somewhere outside (Tab, Shift+Tab) closes the list too; a press on an option keeps
  // focus in the field (mousedown is prevented above).
  const onFocusOut = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (!to || !o.container.contains(to)) close();
  };
  field.addEventListener("focusout", onFocusOut);
  return {
    open,
    close,
    destroy() {
      close();
      stopOutside();
      field.removeEventListener("keydown", onKey);
      field.removeEventListener("input", onInput);
      field.removeEventListener("focusout", onFocusOut);
      list.removeEventListener("mousedown", onDown);
      list.removeEventListener("click", onClick);
      if (existing) list.innerHTML = "";
      else list.remove();
    },
  };
}
