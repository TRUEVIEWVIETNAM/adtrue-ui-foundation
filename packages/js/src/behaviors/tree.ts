import { emit, type Behavior } from "../core";

const ROW = ".at-tree__label, .at-tree__leaf";
/** A box locked here because an ancestor is ticked ("node" trees): shown as ticked, never sent. */
const INCLUDED = "data-at-included";
/** Set by tree-select on a result whose picked ancestor is not among the rows (remote search). */
export const UNDER_PICK = "data-at-under-pick";

/** An ancestor of this box's node is ticked itself, so the ancestor already stands for it ("node" trees). */
export const isCovered = (box: Element): boolean => box.hasAttribute(UNDER_PICK) || underTicked(box);

/** The same, looking at the rows only. */
export function underTicked(box: Element): boolean {
  let li = box.closest(".at-tree__item");
  while ((li = li?.parentElement?.closest(".at-tree__item") ?? null)) if (li.querySelector<HTMLInputElement>(":scope > .at-tree__check")?.checked) return true;
  return false;
}

/**
 * Tree: ARIA tree semantics and arrow-key navigation over a <details>-based hierarchy.
 * data-at-tree-check: checkboxes (.at-tree__check) in rows tick whole branches and show indeterminate for partial ones;
 * Space on a row ticks it. data-at-tree-check="node": a tick picks that node itself, its descendants are included and
 * locked, nothing rolls up. data-at-tree-check="single": radios, one node (the tree inside a single tree select).
 * data-at-tree-select="single": rows with data-value are options (aria-selected), click /
 * Enter / Space picks one. Both report through at:change.
 */
export const tree: Behavior = {
  name: "tree",
  selector: "[data-at-tree]",
  attach(root) {
    const ownRole = root.getAttribute("role");
    root.setAttribute("role", "tree");
    const items = () => [...root.querySelectorAll<HTMLElement>(".at-tree__label, .at-tree__leaf")];
    const visible = () => items().filter((it) => it.getClientRects().length > 0);
    const detailsOf = (it: HTMLElement) => (it.classList.contains("at-tree__label") ? (it.parentElement as HTMLDetailsElement) : null);
    const level = (it: HTMLElement) => {
      let n = 0;
      for (let p: Element | null = it; p && p !== root; p = p.parentElement) if (p.classList.contains("at-tree__item")) n++;
      return n;
    };
    const sync = () => {
      root.querySelectorAll(".at-tree__item").forEach((li) => li.setAttribute("role", "none"));
      root.querySelectorAll(".at-tree__children").forEach((ul) => ul.setAttribute("role", "group"));
      root.querySelectorAll(".at-tree__group").forEach((d) => d.setAttribute("role", "none"));
      items().forEach((it) => {
        it.setAttribute("role", "treeitem");
        it.setAttribute("aria-level", String(level(it)));
        const d = detailsOf(it);
        if (d) it.setAttribute("aria-expanded", String(d.open));
      });
    };
    const checkMode = root.hasAttribute("data-at-tree-check");
    const nodeMode = root.getAttribute("data-at-tree-check") === "node";
    const radioMode = root.getAttribute("data-at-tree-check") === "single";
    const selectMode = root.getAttribute("data-at-tree-select") === "single";
    // A leaf holds its checkbox; a group's checkbox sits before its <details> (not inside the summary).
    const checkOf = (row: Element | null) =>
      (row?.matches(".at-tree__label") ? row.parentElement?.parentElement : row)?.querySelector<HTMLInputElement>(":scope > .at-tree__check") ?? null;
    /** Rows of the direct child items of a group. */
    const childRows = (group: HTMLDetailsElement) =>
      [...group.querySelectorAll<HTMLElement>(":scope > .at-tree__children > .at-tree__item")].map((li) => li.querySelector<HTMLElement>(":scope > .at-tree__group > .at-tree__label, :scope > .at-tree__leaf"));
    const markRow = (row: HTMLElement, c: HTMLInputElement) => row.setAttribute("aria-checked", c.indeterminate ? "mixed" : String(c.checked));
    /** Groups from the deepest up: each takes its state from its children. */
    const rollUp = () => {
      for (const group of [...root.querySelectorAll<HTMLDetailsElement>(".at-tree__group")].reverse()) {
        const row = group.querySelector<HTMLElement>(":scope > .at-tree__label");
        const own = checkOf(row);
        // Disabled boxes keep their state and do not count: a group is "all" when every box that can change is ticked.
        const all = childRows(group).map(checkOf).filter((c): c is HTMLInputElement => !!c);
        const kids = all.some((c) => !c.disabled) ? all.filter((c) => !c.disabled) : all;
        if (!row || !own || !kids.length) continue;
        const on = kids.filter((c) => c.checked && !c.indeterminate).length;
        const mixed = kids.some((c) => c.indeterminate);
        own.checked = on === kids.length;
        own.indeterminate = mixed || (on > 0 && on < kids.length);
      }
      root.querySelectorAll<HTMLElement>(ROW).forEach((row) => {
        const c = checkOf(row);
        if (c) markRow(row, c);
      });
    };
    /** The row of a box: the leaf around it, or the label of the group after it. */
    const rowOf = (c: HTMLInputElement) => c.closest<HTMLElement>(".at-tree__leaf") ?? c.parentElement!.querySelector<HTMLElement>(":scope > .at-tree__group > .at-tree__label");
    const boxes = () => [...root.querySelectorAll<HTMLInputElement>(".at-tree__check")];
    /** Unlock what cover() locked. keepTicks: after a form reset the boxes already hold their first values. */
    const uncover = (keepTicks = false) => {
      for (const c of boxes()) {
        if (!c.hasAttribute(INCLUDED)) continue;
        // "locked": the app had disabled it already, so it is not ours to enable.
        if (c.getAttribute(INCLUDED) !== "locked") c.disabled = false;
        c.removeAttribute(INCLUDED);
        if (!keepTicks) c.checked = false;
        rowOf(c)?.removeAttribute("aria-disabled");
      }
    };
    /** The nearest ticked ancestor is disabled as well: the whole field is read-only, so the box shows what the node includes. */
    const underLocked = (c: Element) => {
      let li = c.closest(".at-tree__item");
      while ((li = li?.parentElement?.closest(".at-tree__item") ?? null)) {
        const own = li.querySelector<HTMLInputElement>(":scope > .at-tree__check");
        if (own?.checked) return own.disabled;
      }
      return false;
    };
    /** Lock every box under a ticked node. A box the server disabled on its own (one spot under repair) keeps its state. */
    const cover = (keepTicks = false) => {
      uncover(keepTicks);
      for (const c of boxes()) {
        const row = rowOf(c);
        if (isCovered(c) && (!c.disabled || (!c.checked && underLocked(c)))) {
          c.setAttribute(INCLUDED, c.disabled ? "locked" : "");
          c.checked = c.disabled = true;
          row?.setAttribute("aria-disabled", "true");
        }
        if (row) markRow(row, c);
      }
      locks?.takeRecords();
    };
    // The app may disable the whole field and enable it again (while saving): lock the included boxes again.
    const locks = nodeMode ? new MutationObserver(() => cover()) : null;
    const markPicked = () => boxes().forEach((c) => rowOf(c)?.setAttribute("aria-selected", String(c.checked)));
    const refresh = (reset = false) => (nodeMode ? cover(reset) : radioMode ? markPicked() : rollUp());
    const checkedValues = () => (nodeMode ? boxes().filter((c) => c.checked && !isCovered(c)).map((c) => c.value) : leafValues());
    const leafValues = () => [...root.querySelectorAll<HTMLInputElement>(".at-tree__leaf > .at-tree__check:checked")].map((c) => c.value);
    const onCheck = (e: Event) => {
      const c = e.target as HTMLInputElement;
      if (!checkMode || !c.matches?.(".at-tree__check")) return;
      if (nodeMode || radioMode) {
        refresh();
        emit(root, "at:change", { value: radioMode ? c.value : checkedValues() });
        return;
      }
      const group = c.parentElement?.matches(".at-tree__item") ? c.parentElement.querySelector(":scope > .at-tree__group") : null;
      if (group) {
        group.querySelectorAll<HTMLInputElement>(":scope > .at-tree__children .at-tree__check").forEach((x) => {
          if (x.disabled) return;
          x.checked = c.checked;
          x.indeterminate = false;
        });
      }
      c.indeterminate = false;
      rollUp();
      emit(root, "at:change", { value: checkedValues() });
    };
    const select = (row: HTMLElement) => {
      if (!row.hasAttribute("data-value")) return;
      root.querySelectorAll<HTMLElement>(".at-tree__label[data-value], .at-tree__leaf[data-value]").forEach((r) => {
        r.setAttribute("aria-selected", String(r === row));
        r.toggleAttribute("data-selected", r === row);
      });
      emit(root, "at:change", { value: row.getAttribute("data-value") });
    };
    const onClick = (e: MouseEvent) => {
      if (!selectMode) return;
      const t = e.target as Element;
      // Checkboxes and action buttons keep their own click.
      if (t.closest(".at-tree__check, .at-tree__actions")) return;
      const row = t.closest<HTMLElement>(ROW);
      if (!row || !root.contains(row)) return;
      if (row.matches("a.at-tree__leaf")) e.preventDefault();
      select(row);
    };
    if (checkMode) {
      // The row (treeitem) carries aria-checked: the boxes are for the mouse only, out of the tab order and the a11y tree.
      root.querySelectorAll<HTMLInputElement>(".at-tree__check").forEach((c) => {
        c.tabIndex = -1;
        c.setAttribute("aria-hidden", "true");
      });
      if (radioMode) root.setAttribute("aria-multiselectable", "false");
      refresh();
      locks?.observe(root, { subtree: true, attributes: true, attributeFilter: ["disabled"] });
    }
    if (selectMode) {
      root.setAttribute("aria-multiselectable", "false");
      root.querySelectorAll<HTMLElement>(ROW).forEach((r) => {
        // The server marks the first choice with data-selected (aria-selected is only valid once the row is a treeitem).
        if (r.hasAttribute("data-value")) r.setAttribute("aria-selected", String(r.hasAttribute("data-selected")));
      });
    }
    sync();
    const all = items();
    all.forEach((it, i) => (it.tabIndex = i === 0 ? 0 : -1));
    const move = (to: HTMLElement | undefined) => {
      if (!to) return;
      items().forEach((it) => (it.tabIndex = it === to ? 0 : -1));
      to.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      const cur = document.activeElement as HTMLElement;
      if (!cur || !root.contains(cur) || cur.getAttribute("role") !== "treeitem") return;
      const vis = visible();
      const i = vis.indexOf(cur);
      const d = detailsOf(cur);
      // One pick: Enter on a leaf picks it too; on a group it still opens / closes the branch.
      if ((e.key === " " || (e.key === "Enter" && radioMode && !d)) && checkMode && checkOf(cur)) checkOf(cur)!.click();
      else if ((e.key === "Enter" || e.key === " ") && selectMode && cur.hasAttribute("data-value")) {
        select(cur);
        // Enter on a group row still opens / closes it.
        if (e.key === "Enter" && d) return;
      } else if (e.key === "ArrowDown") move(vis[i + 1]);
      else if (e.key === "ArrowUp") move(vis[i - 1]);
      else if (e.key === "Home") move(vis[0]);
      else if (e.key === "End") move(vis[vis.length - 1]);
      else if (e.key === "ArrowRight") {
        if (d && !d.open) d.open = true;
        else if (d) move(d.querySelector<HTMLElement>(":scope > .at-tree__children .at-tree__label, :scope > .at-tree__children .at-tree__leaf") ?? undefined);
      } else if (e.key === "ArrowLeft") {
        if (d && d.open) d.open = false;
        else move(cur.closest(".at-tree__children")?.closest(".at-tree__group")?.querySelector<HTMLElement>(":scope > .at-tree__label") ?? undefined);
      } else return;
      e.preventDefault();
    };
    // A form reset puts the boxes back after the event: update the rows once it is done.
    const form = root.closest("form");
    const onReset = () => setTimeout(() => checkMode && refresh(true));
    root.addEventListener("keydown", onKey);
    root.addEventListener("toggle", sync, true);
    root.addEventListener("change", onCheck);
    root.addEventListener("click", onClick);
    form?.addEventListener("reset", onReset);
    return () => {
      root.removeEventListener("keydown", onKey);
      root.removeEventListener("toggle", sync, true);
      root.removeEventListener("change", onCheck);
      root.removeEventListener("click", onClick);
      form?.removeEventListener("reset", onReset);
      locks?.disconnect();
      if (nodeMode) uncover();
      // Give the markup back as the server wrote it (data-selected stays: it is the server's own mark).
      root.removeAttribute("aria-multiselectable");
      if (ownRole === null) root.removeAttribute("role");
      else root.setAttribute("role", ownRole);
      root.querySelectorAll(".at-tree__item, .at-tree__children, .at-tree__group").forEach((e) => e.removeAttribute("role"));
      root.querySelectorAll<HTMLElement>(ROW).forEach((r) => {
        for (const a of ["role", "aria-level", "aria-expanded", "aria-checked", "aria-selected", "tabindex"]) r.removeAttribute(a);
      });
      if (checkMode)
        root.querySelectorAll<HTMLInputElement>(".at-tree__check").forEach((c) => {
          c.removeAttribute("tabindex");
          c.removeAttribute("aria-hidden");
        });
    };
  },
};
