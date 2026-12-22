import { controllers, destroy, emit, generated, init, type Behavior } from "../core";
import { emptyNote } from "../filter";
import { float, onOutside, spriteUrl } from "../overlay";
import { restoreFocus } from "../focus";
import { fold } from "../text";
import { isCovered, UNDER_PICK, underTicked } from "./tree";

let seq = 0;
const MORE_AFTER = 3;
const PATH = " › ";

/**
 * Tree select (spec 2026-12-17-components-3b-design.md §1). The server renders a checkbox tree (data-at-tree-check)
 * inside .at-tree-select__content and a hidden control (data-at-js-only). With JS the content becomes a popup under the
 * control, the ticked rows show as tags, and the search filters the tree. The tree behavior keeps its own keys and
 * roll-up; this one never changes tree.ts and re-attaches it when the tree's rows are replaced (remote search).
 * With data-at-tree-check="node" on the tree each ticked node is one pick; data-at-tree-select="single" holds a radio
 * tree and one pick, shown as its path in the trigger (spec 2026-12-21-cloud-feedback-batch4-design.md, 94 and 95).
 */
export const treeSelect: Behavior = {
  name: "tree-select",
  selector: "[data-at-tree-select]",
  attach(el) {
    const control = el.querySelector<HTMLElement>(":scope > .at-tree-select__control");
    const trigger = control?.querySelector<HTMLButtonElement>(".at-tree-select__trigger");
    const content = el.querySelector<HTMLElement>(":scope > .at-tree-select__content");
    const tree = content?.querySelector<HTMLElement>(".at-tree");
    if (!control || !trigger || !content || !tree) return;
    const single = el.getAttribute("data-at-tree-select") === "single";
    const nodeMode = tree.getAttribute("data-at-tree-check") === "node";
    const tags = control.querySelector<HTMLElement>(".at-tree-select__tags") ?? generated(document.createElement("span"));
    tags.classList.add("at-tree-select__tags");
    if (!single && !tags.isConnected) control.insertBefore(tags, trigger);
    const placeholder = trigger.querySelector<HTMLElement>(".at-tree-select__placeholder");
    // One pick: its path is text in the trigger.
    const shown = single ? (trigger.querySelector<HTMLElement>(".at-tree-select__value") ?? generated(document.createElement("span"))) : null;
    if (shown && !shown.isConnected) {
      shown.className = "at-tree-select__value";
      trigger.insertBefore(shown, placeholder?.nextSibling ?? trigger.firstChild);
    }
    const search = content.querySelector<HTMLInputElement>(".at-tree-select__search");
    const jsOnly = [...el.querySelectorAll<HTMLElement>("[data-at-js-only][hidden]")].filter((n) => !tree.contains(n));
    jsOnly.forEach((n) => (n.hidden = false));
    el.setAttribute("data-at-enhanced", "");
    const hadId = content.hasAttribute("id");
    const n = ++seq;
    if (!hadId) content.id = `at-tree-select-${n}`;
    trigger.setAttribute("aria-controls", content.id);
    content.hidden = true;
    const empty = emptyNote(content, "Không tìm thấy", "at-tree-select__empty");
    empty(1);
    const locked = () => trigger.disabled || trigger.getAttribute("aria-readonly") === "true";
    // The tags sit outside the trigger: its name is the label plus a hidden summary of what is picked (like cascader).
    const label = trigger.labels?.[0] ?? null;
    const labelHadId = !!label?.id;
    if (label && !labelHadId) label.id = `at-tree-select-label-${n}`;
    const summary = generated(document.createElement("span"));
    summary.className = "at-sr-only";
    summary.id = `at-tree-select-value-${n}`;
    control.append(summary);
    const hadLabelledBy = trigger.getAttribute("aria-labelledby");
    if (label && hadLabelledBy === null) trigger.setAttribute("aria-labelledby", `${label.id} ${summary.id}`);

    /* ---- selection: the tree's ticked rows, plus picks the current tree no longer holds (remote search) ---- */
    const textOf = (row: Element | null) => {
      if (!row) return "";
      const c = row.cloneNode(true) as Element;
      c.querySelectorAll(".at-tree__count, .at-tree__actions, .at-tree__check").forEach((n) => n.remove());
      return (c.textContent ?? "").replace(/\s+/g, " ").trim();
    };
    /** Every box that stands for a value: the leaves, or every node when a node is a pick of its own. */
    const valueBoxes = () => [...tree.querySelectorAll<HTMLInputElement>(single || nodeMode ? ".at-tree__check" : ".at-tree__leaf > .at-tree__check")];
    /** Those that can count now: not the ones an ancestor's tick already includes. */
    const pickBoxes = () => (nodeMode ? valueBoxes().filter((c) => !isCovered(c)) : valueBoxes());
    const rowText = (li: Element) => textOf(li.querySelector(":scope > .at-tree__leaf, :scope > .at-tree__group > .at-tree__label"));
    /** The node's own label; for one pick its path, "Media › 2026 › Tết". */
    const labelOf = (c: HTMLInputElement) => {
      const path: string[] = [];
      for (let li = c.closest(".at-tree__item"); li && tree.contains(li); li = single ? (li.parentElement?.closest(".at-tree__item") ?? null) : null) path.unshift(rowText(li));
      return path.join(PATH);
    };
    let fieldName = valueBoxes().find((c) => c.name)?.name ?? "";
    /** value → label of every pick, in the order picked; survives the tree being replaced. */
    const picked = new Map<string, string>();
    /**
     * Node mode: value → the values of its ancestors, learnt from every tree shown so far. Search results may come
     * without their ancestors; a pick and its descendant must still never be sent together.
     */
    const above = new Map<string, string[]>();
    const learn = () => {
      if (!nodeMode) return;
      for (const c of valueBoxes()) {
        const list: string[] = [];
        for (let li = c.closest(".at-tree__item")?.parentElement?.closest(".at-tree__item"); li && tree.contains(li); li = li.parentElement?.closest(".at-tree__item")) {
          const own = li.querySelector<HTMLInputElement>(":scope > .at-tree__check");
          if (own) list.push(own.value);
        }
        if (list.length >= (above.get(c.value)?.length ?? 0)) above.set(c.value, list);
      }
    };
    const underPick = (value: string) => !!above.get(value)?.some((a) => picked.has(a));
    const dropCovered = () => [...picked.keys()].filter(underPick).forEach((v) => picked.delete(v));
    /** Mark results whose picked ancestor is not above them in the rows; true when a mark changed. */
    const markUnderPick = () => {
      let changed = false;
      if (nodeMode)
        for (const c of valueBoxes()) {
          const on = underPick(c.value) && !underTicked(c);
          if (on === c.hasAttribute(UNDER_PICK)) continue;
          c.toggleAttribute(UNDER_PICK, on);
          changed = true;
        }
      return changed;
    };
    const readTree = () => {
      learn();
      const boxes = pickBoxes();
      fieldName ||= boxes.find((c) => c.name)?.name ?? "";
      if (single) {
        // Nothing ticked: the pick may be a node the tree does not hold now (remote search).
        const c = boxes.find((x) => x.checked);
        if (c) picked.clear();
        else for (const x of boxes) picked.delete(x.value);
        if (c) picked.set(c.value, labelOf(c));
        return;
      }
      const can = new Set(boxes);
      for (const c of valueBoxes()) {
        if (c.checked && can.has(c)) picked.set(c.value, labelOf(c));
        else picked.delete(c.value);
      }
      dropCovered();
    };
    readTree();
    const initial = new Map(picked);
    const kept = generated(document.createElement("span"));
    kept.hidden = true;
    control.append(kept);

    type Tag = { label: string; drop: () => void };
    /** Top-down: a fully ticked branch is one tag and its children are not listed. */
    const collect = (): Tag[] => {
      const out: Tag[] = [];
      const inTree = new Set<string>();
      if (nodeMode) {
        for (const c of valueBoxes()) inTree.add(c.value);
        for (const c of pickBoxes()) if (c.checked) out.push({ label: labelOf(c), drop: () => c.click() });
      }
      const walk = (list: Element) => {
        for (const li of list.querySelectorAll<HTMLElement>(":scope > .at-tree__item")) {
          const leafBox = li.querySelector<HTMLInputElement>(":scope > .at-tree__leaf > .at-tree__check");
          if (leafBox) {
            inTree.add(leafBox.value);
            if (leafBox.checked) out.push({ label: textOf(leafBox.parentElement), drop: () => leafBox.click() });
            continue;
          }
          const box = li.querySelector<HTMLInputElement>(":scope > .at-tree__check");
          const group = li.querySelector<HTMLElement>(":scope > .at-tree__group");
          const kids = group?.querySelector<HTMLElement>(":scope > .at-tree__children");
          if (box?.checked && !box.indeterminate && group) {
            group.querySelectorAll<HTMLInputElement>(".at-tree__leaf > .at-tree__check").forEach((c) => inTree.add(c.value));
            const n = group.querySelectorAll(".at-tree__leaf > .at-tree__check").length;
            out.push({ label: `${textOf(group.querySelector(":scope > .at-tree__label"))} (${n})`, drop: () => box.click() });
          } else if (kids) walk(kids);
        }
      };
      if (!nodeMode) walk(tree);
      for (const [value, label] of picked)
        if (!inTree.has(value))
          out.push({
            label,
            drop: () => {
              picked.delete(value);
              if (markUnderPick()) resync();
              else render();
              changed();
            },
          });
      return out;
    };
    let current: Tag[] = [];
    const render = () => {
      if (shown) {
        const label = [...picked.values()][0] ?? "";
        // The ancestors are cut first when the path is too long: the picked node's own name matters most.
        const cut = label.lastIndexOf(PATH);
        const part = (cls: string, text: string) => {
          const s = document.createElement("span");
          s.className = `at-tree-select__${cls}`;
          s.textContent = text;
          return s;
        };
        shown.replaceChildren(...(cut < 0 ? [] : [part("path", label.slice(0, cut + PATH.length))]), part("name", label.slice(cut < 0 ? 0 : cut + PATH.length)));
        shown.title = label;
        shown.hidden = picked.size === 0;
        summary.textContent = label;
        if (placeholder) placeholder.hidden = picked.size > 0;
        keepOutside();
        return;
      }
      current = collect();
      const sprite = spriteUrl();
      const ro = locked();
      tags.replaceChildren(
        ...current.slice(0, MORE_AFTER).map((t, i) => {
          const tag = document.createElement("span");
          tag.className = "at-tag";
          const label = document.createElement("span");
          label.className = "at-tag__label";
          label.textContent = t.label;
          tag.append(label);
          if (!ro) {
            const x = document.createElement("button");
            x.className = "at-tag__remove";
            x.type = "button";
            x.dataset.index = String(i);
            x.setAttribute("aria-label", `Bỏ ${t.label}`);
            x.innerHTML = `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${sprite}#at-icon-x"/></svg>`;
            tag.append(x);
          }
          return tag;
        }),
      );
      if (current.length > MORE_AFTER) {
        const more = document.createElement("span");
        more.className = "at-tree-select__more";
        more.textContent = `+${current.length - MORE_AFTER}`;
        more.title = current.slice(MORE_AFTER).map((t) => t.label).join(", ");
        tags.append(more);
      }
      if (placeholder) placeholder.hidden = current.length > 0;
      summary.textContent = current.map((t) => t.label).join(", ");
      keepOutside();
    };
    /** Picks the tree no longer shows still submit with the form. */
    const keepOutside = () => {
      const inTree = new Set(valueBoxes().map((c) => c.value));
      kept.replaceChildren(
        ...[...picked.keys()]
          .filter((v) => !inTree.has(v) && fieldName)
          .map((v) => {
            const input = document.createElement("input");
            input.type = "hidden";
            input.name = fieldName;
            input.value = v;
            return input;
          }),
      );
    };
    const changed = () => emit(el, "at:change", { value: single ? ([...picked.keys()][0] ?? "") : [...picked.keys()] });

    /* ---- the tree behavior's own at:change becomes ours, with picks outside the tree included ---- */
    const onTreeChange = (e: Event) => {
      if (e.target === el) return;
      e.stopPropagation();
      readTree();
      if (markUnderPick()) resync();
      else render();
      changed();
    };
    el.addEventListener("at:change", onTreeChange, true);

    /* ---- search ---- */
    let openBefore: Map<HTMLDetailsElement, boolean> | null = null;
    const filter = (q: string) => {
      const query = fold(q.trim());
      const details = [...tree.querySelectorAll<HTMLDetailsElement>("details.at-tree__group")];
      if (!query) {
        tree.querySelectorAll<HTMLElement>(".at-tree__item").forEach((li) => (li.hidden = false));
        if (openBefore) for (const d of details) if (openBefore.has(d)) d.open = openBefore.get(d)!;
        openBefore = null;
        empty(1);
        return;
      }
      openBefore ??= new Map(details.map((d) => [d, d.open]));
      let shown = 0;
      const showAll = (li: HTMLElement) => li.querySelectorAll<HTMLElement>(".at-tree__item").forEach((x) => (x.hidden = false));
      const visit = (li: HTMLElement): boolean => {
        const group = li.querySelector<HTMLDetailsElement>(":scope > .at-tree__group");
        const row = group ? group.querySelector(":scope > .at-tree__label") : li.querySelector(":scope > .at-tree__leaf");
        const own = fold(textOf(row)).includes(query);
        let any = own;
        if (group) {
          if (own) showAll(li);
          else {
            const kids = [...group.querySelectorAll<HTMLElement>(":scope > .at-tree__children > .at-tree__item")].map(visit);
            any = kids.some(Boolean);
          }
          if (any && !own) group.open = true;
        }
        li.hidden = !any;
        if (any) shown++;
        return any;
      };
      tree.querySelectorAll<HTMLElement>(":scope > .at-tree__item").forEach(visit);
      empty(shown);
    };
    const remote = () => el.hasAttribute("data-at-remote");
    const onSearch = () => {
      if (!search) return;
      if (remote()) emit(el, "at:search", { query: search.value });
      else filter(search.value);
    };

    /* ---- popup ---- */
    let stopFloat: (() => void) | null = null;
    let stopOutside: (() => void) | null = null;
    const isOpen = () => !content.hidden;
    const setOpen = (open: boolean, focusBack = false) => {
      if (open === isOpen() || (open && locked())) return;
      content.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      if (open) {
        stopFloat = float(control, content, "bottom-start", true);
        // The tags sit outside the popup: pressing one (to remove it) closes the popup like any other press outside.
        stopOutside = onOutside([trigger, content], () => setOpen(false));
        (search ?? firstRow())?.focus();
      } else {
        stopFloat?.();
        stopOutside?.();
        stopFloat = stopOutside = null;
        if (focusBack) restoreFocus(trigger);
      }
      emit(el, "at:openchange", { open });
    };
    // Focus leaving the trigger and the popup (Tab past the tree) closes the popup. The popup takes focus itself
    // (tabindex=-1, not a Tab stop), so a press on a blank part of it keeps focus inside instead of dropping it.
    const hadTabindex = content.hasAttribute("tabindex");
    if (!hadTabindex) content.tabIndex = -1;
    const onFocusOut = (e: FocusEvent) => {
      const to = e.relatedTarget as Node | null;
      if (isOpen() && (!to || (!trigger.contains(to) && !content.contains(to)))) setOpen(false);
    };
    el.addEventListener("focusout", onFocusOut);
    const firstRow = () =>
      [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')].find((r) => r.tabIndex === 0 && r.getClientRects().length) ??
      [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')].find((r) => r.getClientRects().length);

    const onTriggerClick = () => setOpen(!isOpen());
    const onTriggerKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" && !isOpen()) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onControlClick = (e: MouseEvent) => {
      const t = e.target as Element;
      // A press on the control's padding opens like the trigger.
      if (!t.closest(".at-tree-select__trigger, .at-tag")) {
        setOpen(true);
        return;
      }
      const x = t.closest<HTMLElement>(".at-tag__remove");
      if (!x) return;
      current[Number(x.dataset.index)]?.drop();
      trigger.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen()) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false, true);
      } else if (e.target === search && e.key === "ArrowDown") {
        e.preventDefault();
        firstRow()?.focus();
      } else if (e.target === search && e.key === "Backspace" && search!.value === "" && current.length) {
        e.preventDefault();
        current[current.length - 1].drop();
      }
    };
    // A pick by the person closes the popup (also the node already picked, which changes nothing); setValue does not come here.
    const onPick = (e: Event) => {
      if (single && (e.target as Element).matches(".at-tree__check")) setOpen(false, true);
    };
    // A form reset puts the boxes back after the event: show the first picks again.
    const form = el.closest("form");
    const onReset = () =>
      setTimeout(() => {
        picked.clear();
        initial.forEach((label, value) => picked.set(value, label));
        // Not the boxes' own defaults: replaced rows (remote search) carry none.
        resync();
      });
    tree.addEventListener("click", onPick);
    form?.addEventListener("reset", onReset);
    trigger.addEventListener("click", onTriggerClick);
    trigger.addEventListener("keydown", onTriggerKey);
    control.addEventListener("click", onControlClick);
    el.addEventListener("keydown", onKey);
    search?.addEventListener("input", onSearch);

    /* ---- the app (React, a remote search) replaces the tree's rows: tick what was picked and attach the tree again ---- */
    let syncing = false;
    const resync = () => {
      syncing = true;
      // Detach first: a node tree unlocks (and unticks) the boxes it had included.
      destroy(tree);
      learn();
      dropCovered();
      for (const c of valueBoxes()) c.checked = picked.has(c.value);
      markUnderPick();
      init(tree);
      if (search?.value && !remote()) filter(search.value);
      render();
      observer.takeRecords();
      syncing = false;
    };
    const observer = new MutationObserver(() => {
      if (!syncing) resync();
    });
    observer.observe(tree, { childList: true, subtree: true });
    render();

    controllers.set(el, {
      setOpen: (o) => setOpen(o),
      setValue(v) {
        const boxes = new Map(valueBoxes().map((c) => [c.value, c]));
        // One pick: "" is a node of its own ("Mọi thư mục") when the tree has it, else no pick.
        const one = v == null || (v === "" && !boxes.has("")) ? [] : [String(v)];
        const want = single ? one : Array.isArray(v) ? v.map(String) : [];
        const labels = new Map(picked);
        picked.clear();
        for (const value of want) picked.set(value, boxes.has(value) ? labelOf(boxes.get(value)!) : (labels.get(value) ?? value));
        resync();
      },
    });
    return () => {
      controllers.delete(el);
      observer.disconnect();
      setOpen(false);
      el.removeEventListener("at:change", onTreeChange, true);
      tree.removeEventListener("click", onPick);
      form?.removeEventListener("reset", onReset);
      trigger.removeEventListener("click", onTriggerClick);
      trigger.removeEventListener("keydown", onTriggerKey);
      control.removeEventListener("click", onControlClick);
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("focusout", onFocusOut);
      if (!hadTabindex) content.removeAttribute("tabindex");
      search?.removeEventListener("input", onSearch);
      tags.replaceChildren();
      valueBoxes().forEach((c) => c.removeAttribute(UNDER_PICK));
      if (shown?.hasAttribute("data-at-generated")) shown.remove();
      else if (shown) {
        shown.textContent = "";
        shown.hidden = false;
        shown.removeAttribute("title");
      }
      kept.remove();
      summary.remove();
      if (label && hadLabelledBy === null) trigger.removeAttribute("aria-labelledby");
      if (label && !labelHadId) label.removeAttribute("id");
      content.querySelector(".at-tree-select__empty")?.remove();
      if (placeholder) placeholder.hidden = false;
      jsOnly.forEach((n) => (n.hidden = true));
      tree.querySelectorAll<HTMLElement>(".at-tree__item").forEach((li) => (li.hidden = false));
      content.hidden = false;
      trigger.removeAttribute("aria-controls");
      if (!hadId) content.removeAttribute("id");
      el.removeAttribute("data-at-enhanced");
    };
  },
};
