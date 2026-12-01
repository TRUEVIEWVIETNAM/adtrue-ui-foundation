import { generated } from "./core";
import { iconButton } from "./behaviors/datepicker";
import { restoreFocus } from "./focus";
import { float, onOutside } from "./overlay";

/**
 * Toggle button + floating dialog popover for a picker root (adopted when a framework rendered them).
 * `onOpen` renders the content and moves focus into it.
 */
export function pickerPopover(el: HTMLElement, input: HTMLInputElement, root: string, labels: { pick: string; dialog: string }, icon: string, onOpen: () => void) {
  const toggle = el.querySelector<HTMLButtonElement>(`:scope > .${root}__toggle`) ?? iconButton(`${root}__toggle`, labels.pick, icon);
  const pop = el.querySelector<HTMLElement>(`:scope > .${root}__popover`) ?? generated(document.createElement("div"));
  if (!pop.isConnected) {
    pop.className = `${root}__popover`;
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", labels.dialog);
    pop.hidden = true;
  }
  if (!toggle.isConnected) el.append(toggle);
  if (!pop.isConnected) el.append(pop);
  let stopFloat: (() => void) | undefined;
  const close = (focus: boolean) => {
    pop.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    stopFloat?.();
    stopFloat = undefined;
    pop.removeAttribute("style");
    if (focus) restoreFocus(toggle);
  };
  const open = () => {
    pop.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    stopFloat = float(input, pop);
    onOpen();
  };
  const onToggle = () => (pop.hidden ? open() : close(true));
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || pop.hidden) return;
    e.preventDefault();
    close(true);
  };
  toggle.addEventListener("click", onToggle);
  pop.addEventListener("keydown", onKey);
  const stopOutside = onOutside([el], () => !pop.hidden && close(false));
  return {
    toggle,
    pop,
    close,
    destroy() {
      stopOutside();
      close(false);
      toggle.removeEventListener("click", onToggle);
      pop.removeEventListener("keydown", onKey);
      if (toggle.hasAttribute("data-at-generated")) toggle.remove();
      if (pop.hasAttribute("data-at-generated")) pop.remove();
      else pop.innerHTML = "";
    },
  };
}
