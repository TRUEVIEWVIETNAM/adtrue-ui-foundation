import { emit, type Behavior } from "../core";

/** Notification: the close button (hidden without JS) hides the block and emits at:openchange { open: false }. */
export const notification: Behavior = {
  name: "notification",
  selector: "[data-at-notification]",
  attach(el) {
    const close = el.querySelector<HTMLButtonElement>(".at-notification__close");
    if (!close) return;
    const wasHidden = close.hidden;
    close.hidden = false;
    const onClick = () => {
      el.hidden = true;
      emit(el, "at:openchange", { open: false });
    };
    close.addEventListener("click", onClick);
    return () => {
      close.removeEventListener("click", onClick);
      close.hidden = wasHidden;
    };
  },
};
