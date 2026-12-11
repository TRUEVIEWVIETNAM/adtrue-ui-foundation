import { emit, type Behavior } from "../core";

type SortDir = "ascending" | "descending";
const collator = new Intl.Collator("vi", { numeric: true, sensitivity: "base" });

/** Data table: client-side sort, row selection with bulk bar, column toggles. */
export const table: Behavior = {
  name: "table",
  selector: "[data-at-table]",
  attach(wrap) {
    const tableEl = wrap.querySelector<HTMLTableElement>(".at-table");
    const tbody = tableEl?.tBodies[0];
    if (!tableEl || !tbody) return;
    const all = wrap.querySelector<HTMLInputElement>("[data-at-select-all]");
    const bulk = wrap.querySelector<HTMLElement>(".at-table__bulk");
    const count = wrap.querySelector<HTMLElement>(".at-table__bulk-count");
    const rowBoxes = () => [...tbody.querySelectorAll<HTMLInputElement>("[data-at-select-row]")];

    const sortBy = (th: HTMLTableCellElement) => {
      const col = th.getAttribute("data-col");
      if (!col) return;
      const dir: SortDir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
      tableEl.querySelectorAll("th[aria-sort]").forEach((h) => h.setAttribute("aria-sort", "none"));
      th.setAttribute("aria-sort", dir);
      // External sort (a framework owns the rows): report the request, let the owner reorder.
      if (wrap.getAttribute("data-at-sort") === "external") {
        emit(wrap, "at:sort", { column: col, direction: dir });
        return;
      }
      const value = (tr: HTMLTableRowElement) => {
        const td = tr.querySelector<HTMLElement>(`[data-col="${col}"]`);
        return td?.getAttribute("data-sort-value") ?? td?.textContent?.trim() ?? "";
      };
      const rows = [...tbody.rows].sort((a, b) => collator.compare(value(a), value(b)) * (dir === "ascending" ? 1 : -1));
      tbody.append(...rows);
    };

    // data-at-js-only controls that need this behavior: the column chooser (and a toolbar holding it).
    wrap.querySelectorAll<HTMLElement>(".at-table__toolbar[data-at-js-only], .at-table__columns[data-at-js-only]").forEach((el) => (el.hidden = false));

    let initial = true;
    const syncSelection = () => {
      const boxes = rowBoxes();
      const checked = boxes.filter((b) => b.checked).length;
      for (const b of boxes) {
        const tr = b.closest("tr");
        if (b.checked) tr?.setAttribute("aria-selected", "true");
        else tr?.removeAttribute("aria-selected");
      }
      if (all) {
        all.checked = checked > 0 && checked === boxes.length;
        all.indeterminate = checked > 0 && checked < boxes.length;
      }
      if (bulk) bulk.hidden = checked === 0;
      if (count) count.textContent = String(checked);
      wrap.dispatchEvent(new CustomEvent("at:selectionchange", { bubbles: true, detail: { count: checked } }));
      if (!initial) {
        const ids = boxes.filter((b) => b.checked).map((b) => { const tr = b.closest("tr"); return tr?.id || tr?.dataset.id || ""; });
        emit(wrap, "at:change", { value: ids });
      }
    };

    const toggleColumn = (input: HTMLInputElement) => {
      const col = input.getAttribute("data-at-col-toggle");
      tableEl.querySelectorAll<HTMLElement>(`[data-col="${col}"]`).forEach((c) => (c.hidden = !input.checked));
    };

    // Sort headers are links the server handles (?sort=…) unless the page opts in: data-at-sort="client" sorts the rows
    // on the page (every row is there, no pagination), "external" reports at:sort to the framework that owns them.
    const onClick = (e: Event) => {
      const sort = (e.target as Element).closest<HTMLElement>(".at-table__sort");
      if (!sort || !wrap.contains(sort)) return;
      const mode = wrap.getAttribute("data-at-sort");
      const th = sort.closest("th");
      if ((mode !== "client" && mode !== "external") || !th?.hasAttribute("data-col")) return;
      e.preventDefault();
      sortBy(th);
    };
    const onChange = (e: Event) => {
      const t = e.target as HTMLInputElement;
      if (t.matches("[data-at-select-all]")) {
        for (const b of rowBoxes()) b.checked = t.checked;
        syncSelection();
      } else if (t.matches("[data-at-select-row]")) syncSelection();
      else if (t.matches("[data-at-col-toggle]")) toggleColumn(t);
    };
    wrap.addEventListener("click", onClick);
    wrap.addEventListener("change", onChange);
    syncSelection();
    initial = false;
    return () => {
      wrap.removeEventListener("click", onClick);
      wrap.removeEventListener("change", onChange);
    };
  },
};
