import { controllers, emit, type Behavior } from "../core";

type Vote = "up" | "down" | null;

/** Thumbs up / down for an answer: one can be pressed at a time; pressing it again clears the vote. */
export const feedback: Behavior = {
  name: "feedback",
  selector: "[data-at-feedback]",
  attach(el) {
    const up = el.querySelector<HTMLButtonElement>(".at-feedback__up");
    const down = el.querySelector<HTMLButtonElement>(".at-feedback__down");
    if (!up || !down) return;
    let value: Vote = up.getAttribute("aria-pressed") === "true" ? "up" : down.getAttribute("aria-pressed") === "true" ? "down" : null;
    const render = () => {
      up.setAttribute("aria-pressed", String(value === "up"));
      down.setAttribute("aria-pressed", String(value === "down"));
    };
    const pick = (v: "up" | "down") => () => {
      value = value === v ? null : v;
      render();
      emit(el, "at:change", { value });
    };
    const onUp = pick("up");
    const onDown = pick("down");
    up.addEventListener("click", onUp);
    down.addEventListener("click", onDown);
    controllers.set(el, {
      setValue(v) {
        value = v === "up" || v === "down" ? v : null;
        render();
      },
    });
    return () => {
      controllers.delete(el);
      up.removeEventListener("click", onUp);
      down.removeEventListener("click", onDown);
    };
  },
};
