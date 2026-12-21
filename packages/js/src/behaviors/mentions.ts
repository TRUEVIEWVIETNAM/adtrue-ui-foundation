import { controllers, emit, generated, setInputValue, type Behavior } from "../core";
import { listbox } from "../listbox";
import { fold } from "../text";

const MAX_QUERY = 30;

/**
 * Mentions (spec 2026-12-18-components-3e-design.md §2): "@" in a textarea opens a list of people from a <datalist>;
 * a pick inserts "@Name " and keeps the person's id in a hidden input while the name is still in the text.
 */
export const mentions: Behavior = {
  name: "mentions",
  selector: "[data-at-mentions]",
  attach(el) {
    const area = el.querySelector<HTMLTextAreaElement>("textarea.at-mentions__input");
    const people = el.querySelector<HTMLDataListElement>("datalist.at-mentions__people");
    if (!area || !people) return;
    const field = el.getAttribute("data-at-mentions") || "mentions[]";
    const all = () => [...people.options].map((o) => ({ id: o.dataset.id ?? o.value, name: o.value, description: o.label !== o.value ? o.label : "" }));
    /** Picked people still mentioned: id → name. Ids only come from picks, never from text typed by hand. */
    const picked = new Map<string, string>();
    let sent = "";

    /** "@" at the start or after a space / new line, then the text up to the caret. */
    const at = (): { start: number; query: string } | null => {
      const caret = area.selectionStart ?? area.value.length;
      if (area.selectionEnd !== caret) return null;
      const before = area.value.slice(0, caret);
      const i = before.lastIndexOf("@");
      if (i < 0 || (i > 0 && !/\s/.test(before[i - 1]))) return null;
      const query = before.slice(i + 1);
      if (query.length > MAX_QUERY || /\n/.test(query)) return null;
      return { start: i, query };
    };
    const matches = (q: string) => all().filter((p) => fold(p.name).includes(fold(q.trim())));
    let lastQuery: string | null = null;
    const lb = listbox({
      root: "at-mentions",
      input: area,
      container: el,
      highlight: true,
      matchWidth: false,
      tabPicks: true,
      empty: "Không tìm thấy người nào",
      query: () => {
        const m = at();
        // A query with a space that no longer matches anyone is plain text again.
        if (!m || (/\s/.test(m.query) && !matches(m.query).length)) return null;
        if (m.query !== lastQuery) {
          lastQuery = m.query;
          emit(el, "at:search", { query: m.query });
        }
        return m.query;
      },
      items: (q) => matches(q).map((p) => ({ value: p.id, label: p.name })),
      describe: (id) => all().find((p) => p.id === id)?.description || undefined,
      onPick: (id) => {
        const m = at();
        const person = all().find((p) => p.id === id);
        if (!m || !person) return;
        picked.set(person.id, person.name);
        const caret = m.start + person.name.length + 2;
        area.setRangeText(`@${person.name} `, m.start, area.selectionStart ?? m.start, "end");
        area.setSelectionRange(caret, caret);
        lastQuery = null;
        area.dispatchEvent(new Event("input", { bubbles: true }));
      },
    });

    /** "@Name" not followed by a letter or digit, so "@Nguyễn Minh An" is not found inside "@Nguyễn Minh Anh". */
    const mentioned = (name: string) => {
      const text = area.value;
      for (let i = text.indexOf(`@${name}`); i >= 0; i = text.indexOf(`@${name}`, i + 1)) {
        if (!/[\p{L}\p{N}]/u.test(text.charAt(i + name.length + 1))) return true;
      }
      return false;
    };
    /** Drop people whose "@Name" left the text; rebuild the hidden inputs; report when the set changes. */
    const sync = () => {
      for (const [id, name] of picked) if (!mentioned(name)) picked.delete(id);
      const ids = [...picked.keys()];
      const key = ids.join("\n");
      if (key === sent) return;
      sent = key;
      el.querySelectorAll(":scope > input[type=hidden][data-at-generated]").forEach((x) => x.remove());
      let after: Element = area;
      for (const id of ids) {
        const h = generated(document.createElement("input"));
        h.type = "hidden";
        h.name = field;
        h.value = id;
        after.after(h);
        after = h;
      }
      emit(el, "at:change", { value: ids });
    };
    const onInput = () => sync();
    area.addEventListener("input", onInput);
    // form.reset() changes the text without an input event: sync once the reset is done.
    const form = area.form;
    const onReset = () => requestAnimationFrame(sync);
    form?.addEventListener("reset", onReset);
    // Esc closes the list first: the dialog around it stays open until the next Esc.
    // The list has already closed by the time the dialog hears "cancel": remember the Esc that closed it (capture
    // phase, before the list's own handler).
    const dialog = el.closest("dialog");
    let swallow = false;
    const onKey = (e: KeyboardEvent) => {
      swallow = e.key === "Escape" && area.getAttribute("aria-expanded") === "true";
    };
    const onCancel = (e: Event) => {
      if (swallow) e.preventDefault();
      swallow = false;
    };
    dialog?.addEventListener("cancel", onCancel);
    area.addEventListener("keydown", onKey, true);
    controllers.set(el, {
      setValue: (v) => {
        setInputValue(area, String(v ?? ""));
        sync();
      },
    });
    return () => {
      controllers.delete(el);
      lb.destroy();
      area.removeEventListener("input", onInput);
      form?.removeEventListener("reset", onReset);
      area.removeEventListener("keydown", onKey, true);
      dialog?.removeEventListener("cancel", onCancel);
      el.querySelectorAll(":scope > input[type=hidden][data-at-generated]").forEach((x) => x.remove());
      ["role", "aria-autocomplete", "aria-controls", "aria-expanded", "aria-activedescendant"].forEach((a) => area.removeAttribute(a));
    };
  },
};
