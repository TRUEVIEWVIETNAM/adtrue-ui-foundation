import { controllers, emit, generated, isLocked, type Behavior } from "../core";
import { listbox } from "../listbox";
import { spriteUrl } from "../overlay";
import { fold } from "../text";
import { isVi } from "../lang";

/** Multi-select: tags + searchable listbox driving a hidden native <select multiple>. */
export const multiselect: Behavior = {
  name: "multiselect",
  selector: "[data-at-multiselect]",
  attach(el) {
    const native = el.querySelector<HTMLSelectElement>(".at-multiselect__native");
    if (!native) return;
    const label = native.id ? document.querySelector(`label[for="${native.id}"]`)?.textContent?.trim() : native.getAttribute("aria-label");
    // Adopt a control rendered by a framework (React) or build one.
    const adopted = el.querySelector<HTMLElement>(":scope > .at-multiselect__control");
    const control = adopted ?? generated(document.createElement("div"));
    control.className = "at-multiselect__control";
    const input = control.querySelector<HTMLInputElement>(".at-multiselect__input") ?? document.createElement("input");
    if (!adopted) {
      input.className = "at-multiselect__input";
      input.type = "text";
      input.autocomplete = "off";
      if (label) input.setAttribute("aria-label", label);
      control.append(input);
      el.append(control);
    }
    native.hidden = true;
    // A hidden select cannot show the browser's "please select" message, and the text input stays empty when tags
    // are chosen: the input carries the select's validity instead (setCustomValidity), plus its error / hint links.
    const wasRequired = native.required;
    native.required = false;
    if (wasRequired) input.setAttribute("aria-required", "true");
    const mirrored = (["aria-describedby", "aria-invalid"] as const).filter((a) => native.hasAttribute(a) && !input.hasAttribute(a));
    for (const a of mirrored) input.setAttribute(a, native.getAttribute(a)!);
    // A <select> has no readonly: aria-readonly on it locks the control (state-debt §7); disabled locks it too.
    const readOnly = native.getAttribute("aria-readonly") === "true";
    const lockedInput = { readOnly: input.readOnly, disabled: input.disabled };
    if (readOnly) input.readOnly = true;
    if (native.disabled) input.disabled = true;
    const validate = () => {
      if (!wasRequired) return;
      native.required = true;
      const message = native.validationMessage;
      native.required = false;
      input.setCustomValidity(message);
    };
    const removeLabel = isVi(document.documentElement.lang) ? "Bỏ" : "Remove";
    const options = () => [...native.options];
    const renderTags = () => {
      control.querySelectorAll(".at-tag").forEach((t) => t.remove());
      for (const o of options().filter((x) => x.selected)) {
        const tag = document.createElement("span");
        tag.className = "at-tag";
        tag.innerHTML = `<span class="at-tag__label"></span><button class="at-tag__remove" type="button"><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-x"/></svg></button>`;
        tag.querySelector(".at-tag__label")!.textContent = o.text;
        const btn = tag.querySelector("button")!;
        btn.setAttribute("aria-label", `${removeLabel} ${o.text}`);
        btn.hidden = readOnly;
        btn.disabled = native.disabled;
        btn.addEventListener("click", () => toggle(o.text));
        control.insertBefore(tag, input);
      }
      validate();
    };
    const toggle = (text: string) => {
      const o = options().find((x) => x.text === text);
      if (!o || isLocked(native)) return;
      o.selected = !o.selected;
      native.dispatchEvent(new Event("change", { bubbles: true }));
      renderTags();
      emit(el, "at:change", { value: options().filter((x) => x.selected).map((x) => x.value) });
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
      if (native.disabled) return;
      input.focus();
      lb.open(input.value);
    };
    input.addEventListener("keydown", onKey);
    control.addEventListener("click", onClick);
    renderTags();
    controllers.set(el, {
      setValue(v) {
        const want = new Set(Array.isArray(v) ? v.map(String) : []);
        options().forEach((o) => (o.selected = want.has(o.value)));
        renderTags();
      },
    });
    return () => {
      controllers.delete(el);
      lb.destroy();
      native.required = wasRequired;
      input.setCustomValidity("");
      if (wasRequired) input.removeAttribute("aria-required");
      for (const a of mirrored) input.removeAttribute(a);
      input.readOnly = lockedInput.readOnly;
      input.disabled = lockedInput.disabled;
      input.removeEventListener("keydown", onKey);
      control.removeEventListener("click", onClick);
      control.querySelectorAll(".at-tag").forEach((t) => t.remove());
      if (!adopted) {
        control.remove();
        native.hidden = false;
      }
    };
  },
};
