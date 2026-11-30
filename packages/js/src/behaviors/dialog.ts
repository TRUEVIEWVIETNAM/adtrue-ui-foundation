import type { Behavior } from "../core";
import { restoreFocus, trapFocus } from "../focus";

const lastTrigger = new WeakMap<HTMLDialogElement, HTMLElement>();
const prepared = new WeakSet<HTMLDialogElement>();

function prepare(dialog: HTMLDialogElement): void {
  if (prepared.has(dialog)) return;
  prepared.add(dialog);
  let release: (() => void) | undefined;
  dialog.addEventListener("click", (e) => {
    if ((e.target as Element).closest("[data-at-dialog-close]")) {
      dialog.close();
      return;
    }
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dialog.close();
    }
  });
  dialog.addEventListener("at:open", () => {
    release = trapFocus(dialog);
  });
  dialog.addEventListener("close", () => {
    release?.();
    restoreFocus(lastTrigger.get(dialog) ?? null);
  });
}

/** Opens the <dialog id> named by data-at-dialog-open as a modal (dialog, confirm, drawer). */
export const dialog: Behavior = {
  name: "dialog",
  selector: "[data-at-dialog-open]",
  attach(trigger) {
    const onClick = (e: Event) => {
      const target = document.getElementById(trigger.getAttribute("data-at-dialog-open") ?? "");
      if (!(target instanceof HTMLDialogElement)) return;
      e.preventDefault();
      prepare(target);
      lastTrigger.set(target, trigger);
      if (target.open) target.close();
      target.showModal();
      target.dispatchEvent(new Event("at:open"));
    };
    trigger.addEventListener("click", onClick);
    return () => trigger.removeEventListener("click", onClick);
  },
};
