import { controllers, emit, setInputValue, type Behavior } from "../core";
import { listbox } from "../listbox";
import { clickFromLabel } from "../overlay";

const pad = (n: number) => String(n).padStart(2, "0");

/** "8:5" → "08:05" (or "08:05:00" with seconds); text that is not a time is left as typed. */
export function normalizeTime(text: string, seconds: boolean): string {
  const m = /^\s*(\d{1,2})[:.h](\d{1,2})(?:[:.](\d{1,2}))?\s*$/.exec(text);
  if (!m) return text;
  const [h, min, s] = [m[1], m[2], m[3] ?? "0"].map(Number);
  if (h > 23 || min > 59 || s > 59) return text;
  return `${pad(h)}:${pad(min)}${seconds ? `:${pad(s)}` : ""}`;
}

/**
 * Time picker: 24-hour text input (not <input type=time>, which follows the OS clock format) with a stepped list
 * (data-step minutes, default 15). data-seconds switches to HH:mm:ss: steps stay in minutes, seconds are typed.
 */
export const timepicker: Behavior = {
  name: "timepicker",
  selector: "[data-at-timepicker]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-timepicker__input");
    if (!input) return;
    const step = Number(el.getAttribute("data-step") || 15);
    const seconds = el.hasAttribute("data-seconds");
    const times: string[] = [];
    for (let m = 0; m < 24 * 60; m += step) times.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}${seconds ? ":00" : ""}`);
    const wasTime = input.type === "time";
    input.type = "text";
    input.inputMode = "numeric";
    input.placeholder ||= seconds ? "HH:mm:ss" : "HH:mm";
    const lb = listbox({
      root: "at-timepicker",
      input,
      container: el,
      items: (q) => (q && !times.includes(q) ? times.filter((t) => t.startsWith(q)) : times),
      isSelected: (v) => v === input.value,
      onPick: (v) => {
        setInputValue(input, v);
        // "change" (not "input", which would reopen the list); React's onChange also listens to it.
        input.dispatchEvent(new Event("change", { bubbles: true }));
        emit(el, "at:change", { value: v });
      },
    });
    const onClick = () => !clickFromLabel(input) && lb.open(input.value);
    // Typed time: padded on commit ("change" fires on blur / Enter), then reported once.
    const onChange = (e: Event) => {
      if (!e.isTrusted) return;
      const v = normalizeTime(input.value, seconds);
      if (v !== input.value) setInputValue(input, v);
      emit(el, "at:change", { value: v });
    };
    input.addEventListener("click", onClick);
    input.addEventListener("change", onChange);
    controllers.set(el, { setValue: (v) => (input.value = String(v ?? "")) });
    return () => {
      controllers.delete(el);
      lb.destroy();
      input.removeEventListener("click", onClick);
      input.removeEventListener("change", onChange);
      if (wasTime) input.type = "time";
    };
  },
};
