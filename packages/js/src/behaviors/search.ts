import { isLocked, setInputValue, type Behavior } from "../core";

/** Search: show the clear button when there is a value; clearing refocuses the input. */
export const search: Behavior = {
  name: "search",
  selector: "[data-at-search]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-search__input");
    const clear = el.querySelector<HTMLButtonElement>(".at-search__clear");
    if (!input || !clear) return;
    el.setAttribute("data-state", "ready");
    const sync = () => {
      clear.hidden = input.value === "";
    };
    const onClear = () => {
      if (isLocked(input)) return;
      setInputValue(input, "");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      sync();
      input.focus();
    };
    input.addEventListener("input", sync);
    clear.addEventListener("click", onClear);
    sync();
    return () => {
      input.removeEventListener("input", sync);
      clear.removeEventListener("click", onClear);
      el.removeAttribute("data-state");
    };
  },
};
