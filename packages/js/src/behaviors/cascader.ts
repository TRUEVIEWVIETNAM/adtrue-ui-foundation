import { controllers, emit, generated, type Behavior } from "../core";
import { float, onOutside, spriteUrl } from "../overlay";
import { restoreFocus } from "../focus";
import { fold } from "../text";

let seq = 0;

type Node = { value: string; label: string; parent: string | null; children: Node[] };

/**
 * Cascader (spec 2026-12-17-components-3b-design.md §2). The server renders one <select> per level; options of a
 * deeper level carry data-parent. With JS the selects and "Nạp tầng tiếp" hide behind one combobox control whose popup
 * shows a listbox per level; picking writes the values back into the selects, so the form submits as without JS.
 */
export const cascader: Behavior = {
  name: "cascader",
  selector: "[data-at-cascader]",
  attach(el) {
    const selects = [...el.querySelectorAll<HTMLSelectElement>("select")];
    if (!selects.length) return;
    const n = ++seq;
    // Ids keep the at-<name>-N form (frameworks compare generated markup with it normalised).
    const idOf = (part: string) => `at-cascader-${part}-${n}`;
    const sprite = spriteUrl();
    const icon = (n: string) => `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${sprite}#at-icon-${n}"/></svg>`;
    const fs = el as HTMLFieldSetElement;
    const legend = el.querySelector<HTMLElement>(":scope > legend");
    const legendHadId = !!legend?.id;
    if (legend && !legend.id) legend.id = idOf("legend");

    /* ---- data: the options of every level ---- */
    const levels = (): Node[][] =>
      selects.map((s) =>
        [...s.options].filter((o) => o.value !== "").map((o) => ({ value: o.value, label: (o.textContent ?? "").trim(), parent: o.getAttribute("data-parent"), children: [] })),
      );
    let data = levels();
    const link = () => {
      data = levels();
      data.forEach((level, k) => {
        if (k === 0) return;
        for (const n of level) data[k - 1].find((p) => p.value === n.parent)?.children.push(n);
      });
    };
    link();
    const column = (k: number, parent: string | null) => (k === 0 ? data[0] : data[k]?.filter((n) => n.parent === parent) ?? []);
    const current = () => {
      const path: string[] = [];
      for (const s of selects) {
        if (!s.value) break;
        path.push(s.value);
      }
      return path;
    };
    // A value may repeat in a level under different parents ("other" under two industries): match the parent too.
    const labelOf = (k: number, v: string, parent: string | undefined) => data[k]?.find((n) => n.value === v && (k === 0 || n.parent === parent))?.label ?? v;
    /** Select `v` in level `i`'s <select>: the option under `parent`, not the first with that value. */
    const write = (i: number, v: string, parent: string | undefined) => {
      const s = selects[i];
      const o = [...s.options].find((x) => x.value === v && (i === 0 || !v || x.getAttribute("data-parent") === parent));
      if (o) o.selected = true;
      else s.value = v;
    };

    /* ---- the control ---- */
    const hidden = [...selects.map((s) => (s.closest(".at-select") as HTMLElement) ?? s), ...el.querySelectorAll<HTMLElement>(".at-cascader__next")];
    const wasHidden = hidden.map((h) => h.hidden);
    hidden.forEach((h) => (h.hidden = true));
    const control = generated(document.createElement("button"));
    control.type = "button";
    control.className = "at-cascader__control";
    control.setAttribute("role", "combobox");
    control.setAttribute("aria-haspopup", "listbox");
    control.setAttribute("aria-expanded", "false");
    control.setAttribute("aria-controls", idOf("content"));
    const path = document.createElement("span");
    path.className = "at-cascader__path";
    path.id = idOf("path");
    control.append(path);
    control.insertAdjacentHTML("beforeend", icon("chevron-down"));
    control.setAttribute("aria-labelledby", [legend?.id, path.id].filter(Boolean).join(" "));
    const content = generated(document.createElement("div"));
    content.className = "at-cascader__content";
    content.id = idOf("content");
    content.hidden = true;
    const anchor = selects[0].closest(".at-select") ?? selects[0];
    anchor.before(control);
    el.append(content);

    const readonly = () => selects.some((s) => s.getAttribute("aria-readonly") === "true");
    const syncState = () => {
      control.disabled = fs.disabled || selects[0].disabled;
      if (readonly()) control.setAttribute("aria-readonly", "true");
      else control.removeAttribute("aria-readonly");
      for (const a of ["aria-invalid", "aria-describedby"]) {
        const v = el.getAttribute(a);
        if (v) control.setAttribute(a, v);
        else control.removeAttribute(a);
      }
    };
    const showPath = () => {
      const p = current();
      path.replaceChildren();
      if (p.length) {
        const bdi = document.createElement("bdi");
        bdi.textContent = p.map((v, k) => labelOf(k, v, p[k - 1])).join(" / ");
        path.append(bdi);
        path.classList.remove("at-cascader__placeholder");
      } else {
        path.textContent = (selects[0].querySelector('option[value=""]')?.textContent ?? "Chọn").trim();
        path.classList.add("at-cascader__placeholder");
      }
    };

    /* ---- the popup ---- */
    /** The highlighted path while the popup is open; a column shows for each level it reaches. */
    let active: string[] = [];
    const render = () => {
      const picked = current();
      const cols: HTMLElement[] = [];
      let i = 0;
      for (let k = 0; k < selects.length; k++) {
        const items = column(k, k === 0 ? null : active[k - 1]);
        if (k > 0 && (!active[k - 1] || !items.length)) break;
        const ul = document.createElement("ul");
        ul.className = "at-cascader__column";
        ul.setAttribute("role", "listbox");
        ul.setAttribute("aria-label", selects[k].getAttribute("aria-label") ?? `${k + 1}`);
        ul.dataset.level = String(k);
        for (const n of items) {
          const li = document.createElement("li");
          li.className = "at-cascader__option";
          li.id = `${idOf("option")}-${++i}`;
          li.setAttribute("role", "option");
          li.tabIndex = -1;
          li.dataset.value = n.value;
          li.setAttribute("aria-selected", String(picked[k] === n.value && picked.slice(0, k).every((v, i) => v === active[i])));
          li.toggleAttribute("data-active", active[k] === n.value);
          li.textContent = n.label;
          if (n.children.length) {
            const sr = document.createElement("span");
            sr.className = "at-sr-only";
            sr.textContent = ", có mục con";
            li.append(sr);
            li.insertAdjacentHTML("beforeend", icon("chevron-right"));
          }
          ul.append(li);
        }
        cols.push(ul);
      }
      content.replaceChildren(...cols);
    };
    const optionAt = (k: number, v: string | undefined) => (v === undefined ? null : content.querySelector<HTMLElement>(`.at-cascader__column[data-level="${k}"] > [data-value="${CSS.escape(v)}"]`));
    const focusAt = (k: number, v: string | undefined) => optionAt(k, v)?.focus();
    const nodeOf = (k: number, v: string) => data[k]?.find((n) => n.value === v && (k === 0 || n.parent === active[k - 1]));
    const highlight = (k: number, v: string) => {
      active = [...active.slice(0, k), v];
      render();
      focusAt(k, v);
    };
    const pick = (k: number) => {
      const chosen = active.slice(0, k + 1);
      selects.forEach((s, i) => {
        const v = chosen[i] ?? "";
        const before = s.selectedOptions[0];
        write(i, v, chosen[i - 1]);
        if (s.selectedOptions[0] === before) return;
        s.dispatchEvent(new Event("change", { bubbles: true }));
      });
      showPath();
      setOpen(false, true);
      emit(el, "at:change", { value: chosen });
    };

    let stopFloat: (() => void) | null = null;
    let stopOutside: (() => void) | null = null;
    const isOpen = () => !content.hidden;
    const setOpen = (open: boolean, focusBack = false) => {
      if (open === isOpen() || (open && (control.disabled || readonly()))) return;
      content.hidden = !open;
      control.setAttribute("aria-expanded", String(open));
      if (open) {
        link();
        active = current();
        if (!active.length && data[0][0]) active = [data[0][0].value];
        render();
        stopFloat = float(control, content, "bottom-start");
        stopOutside = onOutside([control, content], () => setOpen(false));
        focusAt(active.length - 1, active[active.length - 1]);
      } else {
        stopFloat?.();
        stopOutside?.();
        stopFloat = stopOutside = null;
        if (focusBack) restoreFocus(control);
      }
      emit(el, "at:openchange", { open });
    };

    /* ---- input ---- */
    let typed = "";
    let typedAt = 0;
    const onControlClick = () => setOpen(!isOpen());
    const onControlKey = (e: KeyboardEvent) => {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !isOpen()) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const levelOf = (li: HTMLElement) => Number(li.closest<HTMLElement>(".at-cascader__column")?.dataset.level ?? 0);
    const onContentClick = (e: MouseEvent) => {
      const li = (e.target as Element).closest<HTMLElement>(".at-cascader__option");
      if (!li) return;
      const k = levelOf(li);
      const v = li.dataset.value!;
      if (nodeOf(k, v)?.children.length) highlight(k, v);
      else {
        active = [...active.slice(0, k), v];
        pick(k);
      }
    };
    const onContentKey = (e: KeyboardEvent) => {
      const li = (e.target as Element).closest<HTMLElement>(".at-cascader__option");
      if (!li) return;
      const k = levelOf(li);
      const v = li.dataset.value!;
      const items = column(k, k === 0 ? null : active[k - 1]);
      const i = items.findIndex((n) => n.value === v);
      const node = items[i];
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const to = items[Math.min(items.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)))];
        if (to) highlight(k, to.value);
      } else if (e.key === "Home" || e.key === "End") {
        const to = e.key === "Home" ? items[0] : items[items.length - 1];
        if (to) highlight(k, to.value);
      } else if ((e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") && node?.children.length) {
        active = [...active.slice(0, k), v, node.children[0].value];
        render();
        focusAt(k + 1, node.children[0].value);
      } else if (e.key === "Enter" || e.key === " ") {
        active = [...active.slice(0, k), v];
        pick(k);
      } else if (e.key === "ArrowLeft" && k > 0) {
        active = active.slice(0, k);
        render();
        focusAt(k - 1, active[k - 1]);
      } else if (e.key === "Escape") {
        setOpen(false, true);
      } else if (e.key === "Tab") {
        setOpen(false);
        return;
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const now = Date.now();
        typed = now - typedAt > 700 ? e.key : typed + e.key;
        typedAt = now;
        const q = fold(typed);
        const start = typed.length > 1 ? i : i + 1;
        const order = [...items.slice(start), ...items.slice(0, start)];
        const hit = order.find((n) => fold(n.label).startsWith(q));
        if (hit) highlight(k, hit.value);
      } else return;
      e.preventDefault();
      e.stopPropagation();
    };
    control.addEventListener("click", onControlClick);
    control.addEventListener("keydown", onControlKey);
    content.addEventListener("click", onContentClick);
    content.addEventListener("keydown", onContentKey);
    // The app may change the selects (or React re-render them): follow along.
    const observer = new MutationObserver(() => {
      link();
      syncState();
      showPath();
    });
    // Only the fieldset's own attributes and the selects: the control and popup are ours and change all the time.
    observer.observe(el, { attributes: true, attributeFilter: ["disabled", "aria-invalid", "aria-describedby"] });
    for (const s of selects) observer.observe(s, { attributes: true, attributeFilter: ["disabled", "aria-readonly"], childList: true, subtree: true });
    const onSelectChange = () => showPath();
    el.addEventListener("change", onSelectChange);
    const form = el.closest("form");
    const onReset = () => setTimeout(showPath);
    form?.addEventListener("reset", onReset);
    syncState();
    showPath();

    controllers.set(el, {
      setOpen: (o) => setOpen(o),
      setValue(v) {
        const want = Array.isArray(v) ? v.map(String) : [];
        selects.forEach((_, i) => write(i, want[i] ?? "", want[i - 1]));
        showPath();
        if (isOpen()) {
          active = current();
          render();
        }
      },
    });
    return () => {
      controllers.delete(el);
      observer.disconnect();
      setOpen(false);
      el.removeEventListener("change", onSelectChange);
      form?.removeEventListener("reset", onReset);
      control.remove();
      content.remove();
      hidden.forEach((h, i) => (h.hidden = wasHidden[i]));
      if (legend && !legendHadId) legend.removeAttribute("id");
    };
  },
};
