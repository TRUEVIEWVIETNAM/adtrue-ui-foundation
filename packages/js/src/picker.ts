import { generated, isLocked } from "./core";
import { iconButton } from "./behaviors/datepicker";
import { restoreFocus } from "./focus";
import { float, onOutside } from "./overlay";

/**
 * Toggle button + floating dialog popover for a picker root (adopted when a framework rendered them).
 * `onOpen(moveFocus)` renders the content and, when asked, moves focus into it. A click in the field opens it without
 * moving focus (people can still type); ArrowDown in the field moves focus in.
 */
export function pickerPopover(el: HTMLElement, input: HTMLInputElement, root: string, labels: { pick: string; dialog: string }, icon: string, onOpen: (moveFocus: boolean) => void) {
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
  const open = (moveFocus = true) => {
    if (isLocked(input)) return;
    const was = !pop.hidden;
    pop.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (!was) stopFloat = float(input, pop);
    onOpen(moveFocus);
  };
  const onFieldClick = () => pop.hidden && open(false);
  const onFieldKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" || e.altKey) return;
    e.preventDefault();
    open(true);
  };
  input.addEventListener("click", onFieldClick);
  input.addEventListener("keydown", onFieldKey);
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
      input.removeEventListener("click", onFieldClick);
      input.removeEventListener("keydown", onFieldKey);
      pop.removeEventListener("keydown", onKey);
      if (toggle.hasAttribute("data-at-generated")) toggle.remove();
      if (pop.hasAttribute("data-at-generated")) pop.remove();
      else pop.innerHTML = "";
    },
  };
}
