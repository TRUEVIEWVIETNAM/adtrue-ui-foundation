import type { Behavior } from "../core";
import { listbox } from "../listbox";
import { fold } from "../text";

/** Combobox: replaces the native <datalist> with a filtered, keyboard-driven listbox. */
export const combobox: Behavior = {
  name: "combobox",
  selector: "[data-at-combobox]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-combobox__input");
    const datalist = input?.list ?? null;
    if (!input || !datalist) return;
    const values = [...datalist.options].map((o) => o.value);
    const listAttr = input.getAttribute("list")!;
    input.removeAttribute("list");
    const lb = listbox({
      root: "at-combobox",
      input,
      container: el,
      highlight: true,
      items: (q) => values.filter((v) => fold(v).includes(fold(q.trim()))),
      isSelected: (v) => v === input.value,
      onPick: (v) => {
        input.value = v;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      },
    });
    const onFocus = () => lb.open(input.value);
    input.addEventListener("click", onFocus);
    return () => {
      lb.destroy();
      input.removeEventListener("click", onFocus);
      input.setAttribute("list", listAttr);
      ["role", "aria-autocomplete", "aria-controls", "aria-expanded"].forEach((a) => input.removeAttribute(a));
    };
  },
};
