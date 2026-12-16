import { emit, generated, isLocked, setInputValue, type Behavior } from "../core";
import { spriteUrl } from "../overlay";

const icon = (n: string) => `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-${n}"/></svg>`;
const decimals = (n: string) => (n.includes(".") ? n.split(".")[1].length : 0);

/** Number input: increment / decrement buttons clamped to min / max, stepping by step. */
export const numberInput: Behavior = {
  name: "number-input",
  selector: "[data-at-number-input]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-number-input__control");
    if (!input) return;
    const vi = (el.closest("[lang]")?.getAttribute("lang") ?? "vi").startsWith("vi");
    const steps = generated(document.createElement("div"));
    steps.className = "at-number-input__steps";
    const make = (dir: 1 | -1) => {
      const b = document.createElement("button");
      b.type = "button";
      b.tabIndex = -1;
      b.className = `at-number-input__step at-number-input__step--${dir > 0 ? "up" : "down"}`;
      b.setAttribute("aria-label", dir > 0 ? (vi ? "Tăng" : "Increment") : vi ? "Giảm" : "Decrement");
      b.innerHTML = icon(dir > 0 ? "chevron-up" : "chevron-down");
      return b;
    };
    const up = make(1);
    const down = make(-1);
    steps.append(up, down);
    el.append(steps);
    el.setAttribute("data-state", "ready");
    const num = (a: string) => (input.getAttribute(a) === null || input.getAttribute(a) === "" ? null : Number(input.getAttribute(a)));
    const sync = () => {
      const v = input.value === "" ? null : Number(input.value);
      const min = num("min");
      const max = num("max");
      up.disabled = input.disabled || (v !== null && max !== null && v >= max);
      down.disabled = input.disabled || (v !== null && min !== null && v <= min);
    };
    const stepBy = (dir: 1 | -1) => {
      const stepAttr = input.getAttribute("step");
      const step = stepAttr && stepAttr !== "any" ? Number(stepAttr) : 1;
      const min = num("min");
      const max = num("max");
      const current = input.value === "" ? (min ?? 0) - (dir > 0 ? step : -step) : Number(input.value);
      let next = current + dir * step;
      if (max !== null) next = Math.min(next, max);
      if (min !== null) next = Math.max(next, min);
      const places = Math.max(decimals(stepAttr ?? ""), decimals(input.value));
      setInputValue(input, next.toFixed(places));
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      emit(el, "at:change", { value: input.value === "" ? null : Number(input.value) });
      sync();
    };
    const onUp = () => !isLocked(input) && stepBy(1);
    const onDown = () => !isLocked(input) && stepBy(-1);
    // Keep focus in the input when a step button is pressed with the mouse.
    const keep = (e: Event) => e.preventDefault();
    up.addEventListener("click", onUp);
    down.addEventListener("click", onDown);
    steps.addEventListener("mousedown", keep);
    input.addEventListener("input", sync);
    sync();
    return () => {
      input.removeEventListener("input", sync);
      steps.remove();
      el.removeAttribute("data-state");
    };
  },
};
