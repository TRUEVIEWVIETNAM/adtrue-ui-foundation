import { emit, generated, type Behavior } from "../core";
import { drag, stepKeys } from "../resize";
import { storageGet, storageRemove, storageSet } from "../storage";

type SortDir = "ascending" | "descending";
const collator = new Intl.Collator("vi", { numeric: true, sensitivity: "base" });

/** Data table: client-side sort, row selection with bulk bar, column toggles, expandable rows, column resize and saved column settings. */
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
      // Detail rows (data-detail-for) travel with their row: sort the rows, then put each one's details back under it.
      // A detail belongs to the row it follows (it sits right after it), so a row without an id keeps its details too.
      const details = new Map<HTMLTableRowElement, HTMLTableRowElement[]>();
      const rows: HTMLTableRowElement[] = [];
      const lead: HTMLTableRowElement[] = [];
      for (const tr of tbody.rows) {
        if (tr.hasAttribute("data-detail-for")) {
          const owner = rows[rows.length - 1];
          if (owner) details.get(owner)!.push(tr);
          else lead.push(tr);
        } else {
          rows.push(tr);
          details.set(tr, []);
        }
      }
      rows.sort((a, b) => collator.compare(value(a), value(b)) * (dir === "ascending" ? 1 : -1));
      tbody.append(...lead, ...rows.flatMap((tr) => [tr, ...details.get(tr)!]));
    };

    // data-at-js-only controls that need this behavior: the column chooser (and a toolbar holding it).
    wrap.querySelectorAll<HTMLElement>(".at-table__toolbar[data-at-js-only], .at-table__columns[data-at-js-only]").forEach((el) => (el.hidden = false));

    // Expandable rows: the buttons need JS; a detail shows when its button says aria-expanded="true".
    // Rows can arrive after attach (data loaded later, pagination, React): a tbody observer sets up new buttons.
    const expanders = () => [...tbody.querySelectorAll<HTMLButtonElement>(".at-table__expand")];
    const ready = new WeakSet<HTMLElement>();
    const detailOf = (b: HTMLElement) => document.getElementById(b.getAttribute("aria-controls") ?? "");
    const showDetail = (b: HTMLElement) => {
      const d = detailOf(b);
      if (d) d.hidden = b.getAttribute("aria-expanded") !== "true";
    };
    const setUp = () => {
      for (const b of expanders()) {
        if (ready.has(b)) continue;
        ready.add(b);
        b.hidden = false;
        if (b.getAttribute("aria-expanded") !== "true") b.setAttribute("aria-expanded", "false");
        showDetail(b);
      }
    };
    setUp();
    const rowsObserver = new MutationObserver(setUp);
    rowsObserver.observe(tbody, { childList: true, subtree: true });
    const toggleDetail = (b: HTMLElement) => {
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      showDetail(b);
      emit(wrap, "at:expand", { row: b.closest("tr")?.id ?? "", expanded: open });
    };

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

    // Column settings (§3.3, §3.4): toggles hide columns, handles resize them; data-at-persist remembers both.
    const toggles = [...wrap.querySelectorAll<HTMLInputElement>("[data-at-col-toggle]")];
    const required = new Set(toggles.filter((t) => t.disabled).map((t) => t.getAttribute("data-at-col-toggle")));
    const persistKey = wrap.getAttribute("data-at-persist");
    const storeKey = persistKey ? `at-table:${persistKey}` : null;
    const widths: Record<string, number> = {};
    const headers = () => [...tableEl.querySelectorAll<HTMLTableCellElement>("thead th[data-col]")];
    const header = (col: string) => headers().find((h) => h.getAttribute("data-col") === col);
    const hidden = () => toggles.filter((t) => !t.checked).map((t) => t.getAttribute("data-at-col-toggle")!);
    const showColumn = (col: string, show: boolean) =>
      tableEl.querySelectorAll<HTMLElement>(`[data-col="${col}"]`).forEach((c) => (c.hidden = !show));
    // The last visible column cannot be hidden: its toggle is locked (data-at-locked marks the lock as ours).
    const lockLast = () => {
      const visible = headers().filter((h) => !h.hidden);
      for (const t of toggles) {
        if (t.hasAttribute("data-at-locked")) {
          t.disabled = false;
          t.removeAttribute("data-at-locked");
        }
      }
      if (visible.length !== 1) return;
      const last = toggles.find((t) => t.checked && t.getAttribute("data-at-col-toggle") === visible[0].getAttribute("data-col"));
      if (last && !last.disabled) {
        last.disabled = true;
        last.setAttribute("data-at-locked", "");
      }
    };
    const columnsChanged = () => {
      const detail = { hidden: hidden(), widths: { ...widths } };
      if (storeKey) storageSet(storeKey, JSON.stringify(detail));
      emit(wrap, "at:columnschange", detail);
    };
    const toggleColumn = (input: HTMLInputElement) => {
      showColumn(input.getAttribute("data-at-col-toggle")!, input.checked);
      lockLast();
      columnsChanged();
    };
    const STEP = 16;
    const floor = (h: HTMLElement) => (h.classList.contains("at-table__num") ? 80 : 64);
    const setWidth = (h: HTMLTableCellElement, w: number | null) => {
      const col = h.getAttribute("data-col")!;
      if (w === null) {
        h.style.removeProperty("width");
        delete widths[col];
      } else {
        const px = Math.max(floor(h), Math.round(w));
        h.style.width = `${px}px`;
        widths[col] = px;
      }
      h.querySelector(".at-table__resize")?.setAttribute("aria-valuenow", String(Math.round(h.getBoundingClientRect().width)));
    };
    const handles: HTMLElement[] = [];
    const stops: (() => void)[] = [];
    if (tableEl.classList.contains("at-table--resizable")) {
      for (const h of headers()) {
        const grip = generated(document.createElement("span"));
        grip.className = "at-table__resize";
        grip.setAttribute("role", "separator");
        grip.setAttribute("aria-orientation", "vertical");
        grip.setAttribute("aria-label", `Đổi độ rộng cột ${h.textContent?.trim() ?? ""}`);
        grip.setAttribute("aria-valuemin", String(floor(h)));
        grip.tabIndex = 0;
        h.append(grip);
        handles.push(grip);
        let from = 0;
        stops.push(
          drag(grip, {
            axis: "x",
            start: () => (from = h.getBoundingClientRect().width),
            apply: (delta) => setWidth(h, from + delta),
            end: columnsChanged,
          }),
        );
        grip.addEventListener("keydown", (e) => {
          const step = stepKeys(e, "x");
          if (step === null || step === "max") return;
          e.preventDefault();
          setWidth(h, step === "min" ? 0 : h.getBoundingClientRect().width + step * STEP);
          columnsChanged();
        });
        grip.addEventListener("dblclick", () => {
          setWidth(h, null);
          columnsChanged();
        });
        grip.addEventListener("click", (e) => e.preventDefault());
        grip.setAttribute("aria-valuenow", String(Math.round(h.getBoundingClientRect().width)));
      }
    }
    // Saved settings: anything that no longer matches a column (or is not JSON) is ignored.
    if (storeKey) {
      let saved: { hidden?: unknown; widths?: unknown } = {};
      try {
        saved = JSON.parse(storageGet(storeKey) ?? "{}") ?? {};
      } catch {
        saved = {};
      }
      const savedHidden = Array.isArray(saved.hidden) ? saved.hidden.filter((c): c is string => typeof c === "string") : [];
      for (const t of toggles) {
        const col = t.getAttribute("data-at-col-toggle")!;
        if (savedHidden.includes(col) && !required.has(col) && header(col)) {
          t.checked = false;
          showColumn(col, false);
        }
      }
      // Never leave nothing to read: if every column ended up hidden, show them again.
      if (headers().length && headers().every((h) => h.hidden)) {
        for (const t of toggles) {
          t.checked = true;
          showColumn(t.getAttribute("data-at-col-toggle")!, true);
        }
      }
      if (saved.widths && typeof saved.widths === "object") {
        for (const [col, w] of Object.entries(saved.widths as Record<string, unknown>)) {
          const h = header(col);
          if (h && typeof w === "number" && Number.isFinite(w) && tableEl.classList.contains("at-table--resizable")) setWidth(h, w);
        }
      }
    }
    lockLast();
    const reset = () => {
      for (const t of toggles) {
        if (required.has(t.getAttribute("data-at-col-toggle"))) continue;
        t.checked = true;
        showColumn(t.getAttribute("data-at-col-toggle")!, true);
      }
      for (const h of headers()) setWidth(h, null);
      lockLast();
      if (storeKey) storageRemove(storeKey);
      emit(wrap, "at:columnschange", { hidden: hidden(), widths: {} });
    };

    // Sort headers are links the server handles (?sort=…) unless the page opts in: data-at-sort="client" sorts the rows
    // on the page (every row is there, no pagination), "external" reports at:sort to the framework that owns them.
    const onClick = (e: Event) => {
      if ((e.target as Element).closest("[data-at-col-reset]")) {
        reset();
        return;
      }
      const expand = (e.target as Element).closest<HTMLElement>(".at-table__expand");
      if (expand && tbody.contains(expand)) {
        toggleDetail(expand);
        return;
      }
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
      for (const stop of stops) stop();
      for (const g of handles) g.remove();
      for (const t of toggles) {
        if (t.hasAttribute("data-at-locked")) {
          t.disabled = false;
          t.removeAttribute("data-at-locked");
        }
      }
      rowsObserver.disconnect();
      for (const b of expanders()) {
        b.hidden = true;
        const d = detailOf(b);
        if (d) d.hidden = false;
      }
      wrap.removeEventListener("click", onClick);
      wrap.removeEventListener("change", onChange);
    };
  },
};
