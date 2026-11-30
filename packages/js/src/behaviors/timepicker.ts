import type { Behavior } from "../core";
import { listbox } from "../listbox";

const pad = (n: number) => String(n).padStart(2, "0");

/** Time picker: HH:mm text input with a stepped list (data-step minutes, default 15). */
export const timepicker: Behavior = {
  name: "timepicker",
  selector: "[data-at-timepicker]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-timepicker__input");
    if (!input) return;
    const step = Number(el.getAttribute("data-step") || 15);
    const times: string[] = [];
    for (let m = 0; m < 24 * 60; m += step) times.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
    input.type = "text";
    input.inputMode = "numeric";
    input.placeholder ||= "HH:mm";
    const lb = listbox({
      root: "at-timepicker",
      input,
      container: el,
      items: (q) => (q && !times.includes(q) ? times.filter((t) => t.startsWith(q)) : times),
      isSelected: (v) => v === input.value,
      onPick: (v) => {
        input.value = v;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      },
    });
    const onClick = () => lb.open(input.value);
    input.addEventListener("click", onClick);
    return () => {
      lb.destroy();
      input.removeEventListener("click", onClick);
      input.type = "time";
    };
  },
};
