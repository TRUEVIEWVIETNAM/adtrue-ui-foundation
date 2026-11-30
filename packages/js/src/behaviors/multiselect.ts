import type { Behavior } from "../core";
import { listbox } from "../listbox";
import { spriteUrl } from "../overlay";
import { fold } from "../text";

/** Multi-select: tags + searchable listbox driving a hidden native <select multiple>. */
export const multiselect: Behavior = {
  name: "multiselect",
  selector: "[data-at-multiselect]",
  attach(el) {
    const native = el.querySelector<HTMLSelectElement>(".at-multiselect__native");
    if (!native) return;
    const label = native.id ? document.querySelector(`label[for="${native.id}"]`)?.textContent?.trim() : native.getAttribute("aria-label");
    const control = document.createElement("div");
    control.className = "at-multiselect__control";
    const input = document.createElement("input");
    input.className = "at-multiselect__input";
    input.type = "text";
    input.autocomplete = "off";
    if (label) input.setAttribute("aria-label", label);
    control.append(input);
    el.append(control);
    native.hidden = true;
    const removeLabel = document.documentElement.lang.startsWith("vi") ? "Bỏ" : "Remove";
    const options = () => [...native.options];
    const renderTags = () => {
      control.querySelectorAll(".at-tag").forEach((t) => t.remove());
      for (const o of options().filter((x) => x.selected)) {
        const tag = document.createElement("span");
        tag.className = "at-tag";
        tag.innerHTML = `<span class="at-tag__label"></span><button class="at-tag__remove" type="button"><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-close"/></svg></button>`;
        tag.querySelector(".at-tag__label")!.textContent = o.text;
        const btn = tag.querySelector("button")!;
        btn.setAttribute("aria-label", `${removeLabel} ${o.text}`);
        btn.addEventListener("click", () => toggle(o.text));
        control.insertBefore(tag, input);
      }
    };
    const toggle = (text: string) => {
      const o = options().find((x) => x.text === text);
      if (!o) return;
      o.selected = !o.selected;
      native.dispatchEvent(new Event("change", { bubbles: true }));
      renderTags();
    };
    const lb = listbox({
      root: "at-multiselect",
      input,
      container: el,
      multiselectable: true,
      stayOpen: true,
      items: (q) => options().map((o) => o.text).filter((t) => fold(t).includes(fold(q.trim()))),
      isSelected: (t) => options().some((o) => o.text === t && o.selected),
      onPick: toggle,
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Backspace" && input.value === "") {
        const last = options().filter((o) => o.selected).pop();
        if (last) toggle(last.text);
      }
    };
    const onClick = () => {
      input.focus();
      lb.open(input.value);
    };
    input.addEventListener("keydown", onKey);
    control.addEventListener("click", onClick);
    renderTags();
    return () => {
      lb.destroy();
      control.remove();
      native.hidden = false;
    };
  },
};
