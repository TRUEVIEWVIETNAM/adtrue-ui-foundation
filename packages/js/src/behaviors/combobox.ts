import { controllers, emit, setInputValue, type Behavior } from "../core";
import { listbox } from "../listbox";
import { fold } from "../text";

/** Combobox: replaces the native <datalist> with a filtered, keyboard-driven listbox. */
export const combobox: Behavior = {
  name: "combobox",
  selector: "[data-at-combobox]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-combobox__input");
    // Native path: <input list> + <datalist>. Adopt path (React): a <datalist> without the list attribute.
    const datalist = input?.list ?? el.querySelector("datalist");
    if (!input || !datalist) return;
    // Read options at query time so a framework can update the <datalist> after attach.
    const values = () => [...datalist.options].map((o) => o.value);
    const listAttr = input.getAttribute("list");
    input.removeAttribute("list");
    const lb = listbox({
      root: "at-combobox",
      input,
      container: el,
      highlight: true,
      items: (q) => values().filter((v) => fold(v).includes(fold(q.trim()))),
      isSelected: (v) => v === input.value,
      onPick: (v) => {
        setInputValue(input, v);
        // "change" (not "input", which would reopen the list); React's onChange also listens to it.
        input.dispatchEvent(new Event("change", { bubbles: true }));
      },
    });
    const onFocus = () => lb.open(input.value);
    // One path for picks and free text (datalist semantics): every committed change is reported.
    const onChange = () => emit(el, "at:change", { value: input.value });
    input.addEventListener("click", onFocus);
    input.addEventListener("change", onChange);
    controllers.set(el, { setValue: (v) => (input.value = String(v ?? "")) });
    return () => {
      controllers.delete(el);
      lb.destroy();
      input.removeEventListener("click", onFocus);
      input.removeEventListener("change", onChange);
      if (listAttr) {
        input.setAttribute("list", listAttr);
        ["role", "aria-autocomplete", "aria-controls", "aria-expanded"].forEach((a) => input.removeAttribute(a));
      }
    };
  },
};
