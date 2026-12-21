import { emit, generated, isLocked, setInputValue, type Behavior } from "../core";
import { spriteUrl } from "../overlay";

const split = (s: string) => s.split(",").map((t) => t.trim()).filter(Boolean);

/** Tags input: Enter or comma adds a tag; the source input keeps the comma-joined value for the form. */
export const tagsInput: Behavior = {
  name: "tags-input",
  selector: "[data-at-tags-input]",
  attach(el) {
    const source = el.querySelector<HTMLInputElement>(".at-tags-input__source");
    if (!source) return;
    const vi = (el.closest("[lang]")?.getAttribute("lang") ?? "vi").startsWith("vi");
    const control = generated(document.createElement("div"));
    control.className = "at-tags-input__control";
    const entry = document.createElement("input");
    entry.className = "at-tags-input__entry";
    entry.autocomplete = "off";
    entry.disabled = source.disabled;
    entry.readOnly = source.readOnly;
    entry.placeholder = source.placeholder;
    for (const a of ["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]) {
      const v = source.getAttribute(a);
      if (v) entry.setAttribute(a, v);
    }
    // The <label for> moves to the field people type in.
    if (source.id) {
      entry.id = source.id;
      source.removeAttribute("id");
    }
    let tags = split(source.value);
    // The source is hidden: "required" moves to the entry field while no tag exists yet.
    const required = source.required;
    source.required = false;
    const syncRequired = () => (entry.required = required && tags.length === 0 && entry.value.trim() === "");
    const render = () => {
      control.querySelectorAll(".at-tag").forEach((t) => t.remove());
      for (const t of tags) {
        const tag = document.createElement("span");
        tag.className = "at-tag";
        const label = document.createElement("span");
        label.className = "at-tag__label";
        label.textContent = t;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "at-tag__remove";
        remove.disabled = source.disabled;
        remove.hidden = source.readOnly;
        remove.dataset.value = t;
        remove.setAttribute("aria-label", vi ? `Bỏ ${t}` : `Remove ${t}`);
        remove.innerHTML = `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-x"/></svg>`;
        tag.append(label, remove);
        control.insertBefore(tag, entry);
      }
    };
    const commit = (next: string[]) => {
      tags = next;
      render();
      setInputValue(source, tags.join(", "));
      source.dispatchEvent(new Event("change", { bubbles: true }));
      emit(el, "at:change", { value: [...tags] });
      syncRequired();
    };
    const add = (text: string) => {
      const fresh = split(text).filter((t, i, all) => !tags.some((x) => x.toLowerCase() === t.toLowerCase()) && all.indexOf(t) === i);
      entry.value = "";
      if (fresh.length) commit([...tags, ...fresh]);
    };
    const onKey = (e: KeyboardEvent) => {
      // Vietnamese / CJK input methods: Enter or Backspace that belongs to the composition is not ours.
      if (e.isComposing || e.keyCode === 229) return;
      if (isLocked(source)) return;
      if (e.key === "Enter" && entry.value.trim()) add(entry.value);
      else if (e.key === "Backspace" && entry.value === "" && tags.length) commit(tags.slice(0, -1));
      else return;
      e.preventDefault();
    };
    const onInput = () => {
      syncRequired();
      if (entry.value.includes(",")) add(entry.value);
    };
    const onBlur = () => !isLocked(source) && entry.value.trim() && add(entry.value);
    const onClick = (e: Event) => {
      const remove = (e.target as Element).closest<HTMLButtonElement>(".at-tag__remove");
      if (remove) {
        if (isLocked(source)) return;
        commit(tags.filter((t) => t !== remove.dataset.value));
        entry.focus();
      } else if (e.target === control) entry.focus();
    };
    control.append(entry);
    render();
    syncRequired();
    source.hidden = true;
    source.after(control);
    entry.addEventListener("keydown", onKey);
    entry.addEventListener("input", onInput);
    entry.addEventListener("blur", onBlur);
    control.addEventListener("click", onClick);
    el.setAttribute("data-state", "ready");
    return () => {
      if (entry.id) source.id = entry.id;
      control.remove();
      source.hidden = false;
      source.required = required;
      el.removeAttribute("data-state");
    };
  },
};
