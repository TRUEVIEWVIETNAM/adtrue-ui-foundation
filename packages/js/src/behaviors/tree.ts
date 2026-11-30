import type { Behavior } from "../core";

/** Tree: ARIA tree semantics and arrow-key navigation over a <details>-based hierarchy. */
export const tree: Behavior = {
  name: "tree",
  selector: "[data-at-tree]",
  attach(root) {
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
      if (e.key === "ArrowDown") move(vis[i + 1]);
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
    root.addEventListener("keydown", onKey);
    root.addEventListener("toggle", sync, true);
    return () => {
      root.removeEventListener("keydown", onKey);
      root.removeEventListener("toggle", sync, true);
    };
  },
};
