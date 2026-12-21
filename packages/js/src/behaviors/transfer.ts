import { controllers, emit, generated, type Behavior } from "../core";
import { emptyNote, filterItems } from "../filter";

let seq = 0;

/**
 * Transfer (spec 2026-12-17-components-3b-design.md §3). The server renders one list of real checkboxes (name[]); the
 * ticked ones are the selection. With JS the list stays in the DOM, hidden, and keeps the form value; two panes show a
 * copy of each item ("Có thể chọn" / "Đã chọn") with a marking checkbox of its own, and the move buttons tick or untick
 * the real checkboxes. Copies rather than the real <li>s move, so a framework that owns the list (React) keeps it.
 */
export const transfer: Behavior = {
  name: "transfer",
  selector: "[data-at-transfer]",
  attach(el) {
    const source = el.querySelector<HTMLElement>(":scope > .at-transfer__list");
    if (!source) return;
    const id = `at-transfer-${++seq}`;
    const noun = el.getAttribute("data-at-transfer-noun") || "mục";
    const remote = () => el.hasAttribute("data-at-remote");
    const reals = () => [...source.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      return n;
    };

    type Pane = { kind: "source" | "target"; root: HTMLElement; title: HTMLElement; count: HTMLElement; search: HTMLInputElement; all: HTMLInputElement; list: HTMLUListElement; empty: (n: number) => void; label: string };
    const pane = (kind: Pane["kind"], label: string, i: number): Pane => {
      const root = make("section", "at-transfer__pane");
      root.dataset.pane = kind;
      const head = make("div", "at-transfer__head");
      const title = make("p", "at-transfer__title");
      title.id = `${id}-${i}`;
      root.setAttribute("aria-labelledby", title.id);
      const count = make("span", "at-transfer__count");
      head.append(title, count);
      const tools = make("div", "at-transfer__tools");
      const search = make("input", "at-input at-input--sm at-transfer__search");
      search.type = "search";
      search.autocomplete = "off";
      search.setAttribute("aria-label", `Tìm trong ${label}`);
      search.placeholder = `Tìm ${noun}`;
      const allLabel = make("label", "at-checkbox at-transfer__all");
      const all = make("input", "at-checkbox__input");
      all.type = "checkbox";
      const box = make("span", "at-checkbox__box");
      const allText = make("span", "at-checkbox__label");
      allText.textContent = "Chọn tất cả";
      allLabel.append(all, box, allText);
      tools.append(search, allLabel);
      const list = make("ul", "at-transfer__list");
      root.append(head, tools, list);
      const empty = emptyNote(root, "Không tìm thấy", "at-transfer__empty");
      return { kind, root, title, count, search, all, list, empty, label };
    };
    const left = pane("source", el.getAttribute("data-source-title") || "Có thể chọn", 1);
    const right = pane("target", el.getAttribute("data-target-title") || "Đã chọn", 2);
    const moves = make("div", "at-transfer__moves");
    const button = (dir: "add" | "remove") => {
      const b = make("button", "at-btn at-btn--sm at-transfer__move");
      b.type = "button";
      b.dataset.move = dir;
      return b;
    };
    const add = button("add");
    const remove = button("remove");
    moves.append(add, remove);
    const panes = generated(make("div", "at-transfer__panes"));
    panes.append(left.root, moves, right.root);
    const live = generated(make("span", "at-sr-only"));
    live.setAttribute("aria-live", "polite");
    source.after(panes);
    el.append(live);
    const wasHidden = source.hidden;
    source.hidden = true;

    /** One copy per real checkbox, reused across renders so marks survive a re-sort. */
    const copies = new Map<HTMLInputElement, { li: HTMLLIElement; mark: HTMLInputElement }>();
    const copyOf = (real: HTMLInputElement) => {
      let c = copies.get(real);
      if (c) return c;
      const li = make("li", "at-transfer__item");
      const label = real.closest("label");
      const clone = (label ?? real).cloneNode(true) as HTMLElement;
      const mark = (clone.matches("input") ? clone : clone.querySelector("input")) as HTMLInputElement;
      for (const a of ["name", "id", "form", "required", "aria-describedby"]) mark.removeAttribute(a);
      mark.checked = false;
      mark.dataset.value = real.value;
      clone.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      clone.removeAttribute("data-at-longtext");
      li.append(clone);
      c = { li, mark };
      copies.set(real, c);
      return c;
    };
    const items = (p: Pane) => [...p.list.querySelectorAll<HTMLLIElement>(":scope > .at-transfer__item")];
    const marks = (p: Pane, visibleOnly = false) =>
      items(p)
        .filter((li) => !visibleOnly || !li.hidden)
        .map((li) => li.querySelector<HTMLInputElement>("input")!)
        .filter((m) => !m.disabled);
    const applyFilter = (p: Pane) => {
      // "Không tìm thấy" only answers a search: an empty pane with no query shows nothing.
      const searching = p.search.value.trim() !== "";
      const n = remote() ? items(p).length : filterItems(items(p), p.search.value);
      p.empty(searching ? n : 1);
    };
    const roving = (p: Pane) => {
      const ms = items(p).map((li) => li.querySelector<HTMLInputElement>("input")!);
      const current = ms.find((m) => m.tabIndex === 0 && !m.closest("li")!.hidden && !m.disabled);
      const first = current ?? ms.find((m) => !m.closest("li")!.hidden && !m.disabled);
      ms.forEach((m) => (m.tabIndex = m === first ? 0 : -1));
    };
    const refresh = () => {
      for (const p of [left, right]) {
        const all = marks(p);
        const marked = all.filter((m) => m.checked).length;
        const total = items(p).length;
        p.title.textContent = p.kind === "target" ? `${p.label} (${total})` : p.label;
        p.count.textContent = `Đã đánh dấu ${marked}/${total}`;
        const vis = marks(p, true);
        const on = vis.filter((m) => m.checked).length;
        p.all.checked = vis.length > 0 && on === vis.length;
        p.all.indeterminate = on > 0 && on < vis.length;
        p.all.disabled = vis.length === 0;
        const btn = p.kind === "source" ? add : remove;
        btn.disabled = marked === 0;
        btn.innerHTML =
          p.kind === "source"
            ? `Thêm (${marked}) <span class="at-transfer__arrow-x" aria-hidden="true">→</span><span class="at-transfer__arrow-y" aria-hidden="true">↓</span>`
            : `<span class="at-transfer__arrow-x" aria-hidden="true">←</span><span class="at-transfer__arrow-y" aria-hidden="true">↑</span> Bỏ (${marked})`;
      }
    };
    /** The picked values: the checked real boxes, plus picks the list no longer holds (the app replaced the items). */
    const picked = new Set(reals().filter((r) => r.checked).map((r) => r.value));
    /** Picks whose real box is gone: their copy stays in "Đã chọn" and a hidden input keeps them in the form. */
    const kept = new Map<string, { li: HTMLLIElement; mark: HTMLInputElement; input: HTMLInputElement }>();
    const keptInputs = generated(make("span", ""));
    keptInputs.hidden = true;
    el.append(keptInputs);
    const render = () => {
      const seen = new Set<HTMLInputElement>();
      for (const real of reals()) {
        seen.add(real);
        const fresh = !copies.has(real);
        // A box the app just rendered takes the pick from what was picked before (a remote search replaced the items).
        if (fresh && !real.disabled && (picked.has(real.value) || kept.has(real.value))) real.checked = true;
        if (real.checked) picked.add(real.value);
        else picked.delete(real.value);
        const k = kept.get(real.value);
        if (k) {
          k.li.remove();
          k.input.remove();
          kept.delete(real.value);
        }
        const c = copyOf(real);
        c.mark.disabled = real.disabled;
        const to = real.checked ? right : left;
        if (c.li.parentElement !== to.list) c.mark.checked = false;
        to.list.append(c.li);
      }
      const present = new Set([...seen].map((r) => r.value));
      for (const [real, c] of copies)
        if (!seen.has(real)) {
          copies.delete(real);
          if (picked.has(real.value) && !present.has(real.value) && !kept.has(real.value) && real.name) {
            const input = make("input", "");
            input.type = "hidden";
            input.name = real.name;
            input.value = real.value;
            keptInputs.append(input);
            kept.set(real.value, { li: c.li, mark: c.mark, input });
            right.list.append(c.li);
          } else c.li.remove();
        }
      for (const [v, k] of kept) if (!picked.has(v)) {
        k.li.remove();
        k.input.remove();
        kept.delete(v);
      }
      applyFilter(left);
      applyFilter(right);
      roving(left);
      roving(right);
      refresh();
    };
    const value = () => [...reals().filter((r) => r.checked).map((r) => r.value), ...kept.keys()];
    const move = (from: Pane) => {
      const toTarget = from.kind === "source";
      let n = 0;
      for (const [real, c] of copies) {
        if (c.li.parentElement !== from.list || !c.mark.checked || real.disabled) continue;
        real.checked = toTarget;
        n++;
      }
      if (!toTarget)
        for (const [v, k] of kept) {
          if (!k.mark.checked) continue;
          picked.delete(v);
          n++;
        }
      if (!n) return;
      const button = toTarget ? add : remove;
      const hadFocus = document.activeElement === button;
      render();
      // The button is disabled now (nothing marked): keep focus in the pane the items left, not on a dead control.
      if (hadFocus && button.disabled) {
        const next = marks(from, true);
        (next.find((m) => m.tabIndex === 0) ?? next[0] ?? marks(toTarget ? right : left, true)[0])?.focus();
      }
      live.textContent = `${toTarget ? "Đã thêm" : "Đã bỏ"} ${n} ${noun}`;
      emit(el, "at:change", { value: value() });
    };

    const onChange = (e: Event) => {
      const t = e.target as HTMLInputElement;
      for (const p of [left, right]) {
        if (t === p.all) for (const m of marks(p, true)) m.checked = t.checked;
      }
      if (panes.contains(t)) refresh();
    };
    const onInput = (e: Event) => {
      const p = e.target === left.search ? left : e.target === right.search ? right : null;
      if (!p) return;
      if (remote()) el.dispatchEvent(new CustomEvent("at:search", { bubbles: true, detail: { query: p.search.value, pane: p.kind } }));
      else applyFilter(p);
      roving(p);
      refresh();
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLInputElement;
      const p = left.list.contains(t) ? left : right.list.contains(t) ? right : null;
      if (!p || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
      const ms = marks(p, true);
      const i = ms.indexOf(t);
      const to = e.key === "ArrowDown" ? ms[i + 1] : e.key === "ArrowUp" ? ms[i - 1] : e.key === "Home" ? ms[0] : ms[ms.length - 1];
      e.preventDefault();
      if (!to) return;
      items(p).forEach((li) => (li.querySelector("input")!.tabIndex = -1));
      to.tabIndex = 0;
      to.focus();
    };
    const onClick = (e: MouseEvent) => {
      const b = (e.target as Element).closest("[data-move]");
      if (b === add) move(left);
      else if (b === remove) move(right);
    };
    panes.addEventListener("change", onChange);
    panes.addEventListener("input", onInput);
    panes.addEventListener("keydown", onKey);
    panes.addEventListener("click", onClick);
    // The app (or React) may replace the items, e.g. after at:search: render again.
    const observer = new MutationObserver(() => render());
    observer.observe(source, { childList: true, subtree: true });
    // The form puts the real boxes back to their markup; picks kept from items the app replaced are not in it.
    // Listened on the document: the transfer may move into a form after it is attached.
    const onReset = (e: Event) =>
      (e.target as Node).contains(el) &&
      setTimeout(() => {
        for (const k of kept.values()) {
          k.li.remove();
          k.input.remove();
        }
        kept.clear();
        picked.clear();
        render();
      });
    document.addEventListener("reset", onReset, true);
    render();

    controllers.set(el, {
      setValue(v) {
        const want = new Set(Array.isArray(v) ? v.map(String) : []);
        for (const r of reals()) if (!r.disabled) r.checked = want.has(r.value);
        for (const v of [...picked]) if (!want.has(v)) picked.delete(v);
        render();
      },
    });
    return () => {
      controllers.delete(el);
      observer.disconnect();
      document.removeEventListener("reset", onReset, true);
      panes.remove();
      live.remove();
      keptInputs.remove();
      source.hidden = wasHidden;
    };
  },
};
