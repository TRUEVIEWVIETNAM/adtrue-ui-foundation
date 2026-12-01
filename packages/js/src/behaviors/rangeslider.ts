import { emit, generated, setInputValue, type Behavior } from "../core";

/** Range slider: two native range inputs drawn as one track with two thumbs; keeps from ≤ to. */
export const rangeslider: Behavior = {
  name: "range-slider",
  selector: "[data-at-range-slider]",
  attach(el) {
    const [from, to] = el.querySelectorAll<HTMLInputElement>(".at-range-slider__input");
    if (!from || !to) return;
    const min = Number(from.min || 0);
    const max = Number(from.max || 100);
    const pct = (v: string) => `${((Number(v) - min) / (max - min || 1)) * 100}%`;
    // The chosen range as text (data-unit, e.g. " h" or " tr"), also given to each thumb as aria-valuetext.
    const unit = el.getAttribute("data-unit") ?? "";
    const out = generated(document.createElement("output"));
    out.className = "at-range-slider__value";
    out.setAttribute("aria-hidden", "true");
    const paint = () => {
      el.style.setProperty("--at-range-from", pct(from.value));
      el.style.setProperty("--at-range-to", pct(to.value));
      out.textContent = `${from.value}${unit} – ${to.value}${unit}`;
      for (const i of [from, to]) i.setAttribute("aria-valuetext", `${i.value}${unit}`);
    };
    const onInput = (e: Event) => {
      const moved = e.target as HTMLInputElement;
      if (Number(from.value) > Number(to.value)) setInputValue(moved, moved === from ? to.value : from.value);
      // The thumb last moved sits on top, so two thumbs at the same spot can still be pulled apart.
      from.toggleAttribute("data-top", moved === from);
      to.toggleAttribute("data-top", moved === to);
      paint();
    };
    const onChange = () => emit(el, "at:change", { value: [Number(from.value), Number(to.value)] });
    for (const i of [from, to]) {
      i.addEventListener("input", onInput);
      i.addEventListener("change", onChange);
    }
    el.setAttribute("data-state", "ready");
    (el.querySelector(".at-range-slider__legend") ?? from).after(out);
    paint();
    return () => {
      for (const i of [from, to]) {
        i.removeEventListener("input", onInput);
        i.removeEventListener("change", onChange);
        i.removeAttribute("data-top");
        i.removeAttribute("aria-valuetext");
      }
      out.remove();
      el.style.removeProperty("--at-range-from");
      el.style.removeProperty("--at-range-to");
      el.removeAttribute("data-state");
    };
  },
};
