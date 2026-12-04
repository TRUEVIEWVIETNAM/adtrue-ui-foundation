import { controllers, emit, type Behavior } from "../core";
import { restoreFocus, trapFocus } from "../focus";

const lastTrigger = new WeakMap<HTMLDialogElement, HTMLElement>();
const prepared = new WeakSet<HTMLDialogElement>();
/** Dialogs being opened/closed programmatically (setOpen): no at:openchange for that change. */
const silent = new WeakSet<HTMLDialogElement>();
const releases = new WeakMap<HTMLDialogElement, () => void>();

function prepare(dialog: HTMLDialogElement): void {
  if (prepared.has(dialog)) return;
  prepared.add(dialog);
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
  dialog.addEventListener("close", () => {
    releases.get(dialog)?.();
    releases.delete(dialog);
    restoreFocus(lastTrigger.get(dialog) ?? null);
    if (silent.has(dialog)) silent.delete(dialog);
    else emit(dialog, "at:openchange", { open: false });
  });
}

/** Open a dialog as a modal with focus trap; `quiet` skips at:openchange (programmatic control). */
export function openDialog(dialog: HTMLDialogElement, trigger?: HTMLElement | null, quiet = false): void {
  prepare(dialog);
  if (trigger) lastTrigger.set(dialog, trigger);
  else if (!lastTrigger.has(dialog) && document.activeElement instanceof HTMLElement) lastTrigger.set(dialog, document.activeElement);
  if (dialog.open) return;
  dialog.showModal();
  releases.set(dialog, trapFocus(dialog));
  // detail.trigger: the element that opened it (like Bootstrap's relatedTarget), null when opened from code.
  if (!quiet) emit(dialog, "at:openchange", { open: true, trigger: trigger ?? null });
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
      if (target.open) {
        silent.add(target);
        target.close();
      }
      openDialog(target, trigger);
    };
    trigger.addEventListener("click", onClick);
    return () => trigger.removeEventListener("click", onClick);
  },
};

/** Every AdTRUE dialog element: events and setOpen() even when it has no trigger (e.g. React-controlled). */
export const dialogElement: Behavior = {
  name: "dialog-element",
  selector: "dialog.at-dialog, dialog.at-drawer, dialog.at-command",
  attach(el) {
    const d = el as HTMLDialogElement;
    if (d.classList.contains("at-command")) return;
    prepare(d);
    controllers.set(d, {
      setOpen(open) {
        if (open === d.open) return;
        if (open) openDialog(d, null, true);
        else {
          silent.add(d);
          d.close();
        }
      },
    });
    return () => controllers.delete(d);
  },
};
