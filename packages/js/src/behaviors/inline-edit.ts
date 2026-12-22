import { controllers, generated, setInputValue, type Behavior } from "../core";
import { isVi, langOf } from "../lang";

/**
 * Inline edit (spec 2026-12-17-components-3b-design.md §4): the pencil (a link to the edit page without JS) opens a small
 * form in place. Enter submits it: a cancelable `at:submit` { value } goes first; if the app cancels it, the app saves and
 * calls setValue(root, value) (or sets aria-invalid on the input); otherwise the form posts as usual.
 * Esc or [data-at-close] restores the old value and returns focus to the pencil.
 */
export const inlineEdit: Behavior = {
  name: "inline-edit",
  selector: "[data-at-inline-edit]",
  attach(el) {
    const value = el.querySelector<HTMLElement>(":scope > .at-inline-edit__value");
    const edit = el.querySelector<HTMLElement>(":scope > .at-inline-edit__edit");
    const form = el.querySelector<HTMLFormElement>(":scope > .at-inline-edit__form");
    const input = form?.querySelector<HTMLInputElement>("input:not([type=hidden])");
    if (!edit || !form || !input) return;
    const isLink = edit.matches("a");
    const ownRole = edit.getAttribute("role");
    if (isLink) edit.setAttribute("role", "button");
    const live = generated(document.createElement("span"));
    live.className = "at-sr-only";
    live.setAttribute("aria-live", "polite");
    el.append(live);
    // The server may render the form open (an error after a post): keep it open.
    const startOpen = el.getAttribute("data-state") === "editing" && !form.hidden;
    let before = input.value;

    const open = () => {
      if ((edit as HTMLButtonElement).disabled || edit.getAttribute("aria-disabled") === "true") return;
      before = input.value;
      el.setAttribute("data-state", "editing");
      form.hidden = false;
      live.textContent = "";
      input.focus();
      input.select();
    };
    const close = (restore: boolean) => {
      if (restore) {
        setInputValue(input, before);
        input.removeAttribute("aria-invalid");
      }
      el.removeAttribute("data-state");
      form.hidden = true;
      edit.focus();
    };
    const onEditClick = (e: MouseEvent) => {
      // Ctrl / Cmd / Shift / middle click keep the link's own behaviour (open the edit page in a new tab).
      if (isLink && (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0)) return;
      e.preventDefault();
      open();
    };
    const onEditKey = (e: KeyboardEvent) => {
      if (isLink && e.key === " ") {
        e.preventDefault();
        open();
      }
    };
    const onFormKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close(true);
    };
    const onFormClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("[data-at-close]")) close(true);
    };
    const onSubmit = (e: SubmitEvent) => {
      const handled = !el.dispatchEvent(new CustomEvent("at:submit", { bubbles: true, cancelable: true, detail: { value: input.value } }));
      if (handled) e.preventDefault();
    };
    edit.addEventListener("click", onEditClick);
    edit.addEventListener("keydown", onEditKey);
    form.addEventListener("keydown", onFormKey);
    form.addEventListener("click", onFormClick);
    form.addEventListener("submit", onSubmit);
    if (!startOpen) form.hidden = true;

    controllers.set(el, {
      setValue(v) {
        const next = String(v ?? "");
        const old = value?.textContent ?? before;
        if (value) value.textContent = next;
        const label = edit.getAttribute("aria-label");
        if (label && old && label.endsWith(old)) edit.setAttribute("aria-label", label.slice(0, -old.length) + next);
        setInputValue(input, next);
        before = next;
        input.removeAttribute("aria-invalid");
        if (el.getAttribute("data-state") === "editing") {
          close(false);
          const vi = isVi(langOf(el));
          live.textContent = el.getAttribute("data-at-saved-text") || (vi ? "Đã lưu" : "Saved");
        }
      },
    });
    return () => {
      controllers.delete(el);
      edit.removeEventListener("click", onEditClick);
      edit.removeEventListener("keydown", onEditKey);
      form.removeEventListener("keydown", onFormKey);
      form.removeEventListener("click", onFormClick);
      form.removeEventListener("submit", onSubmit);
      if (isLink) {
        if (ownRole === null) edit.removeAttribute("role");
        else edit.setAttribute("role", ownRole);
      }
      // Give the markup back as it was attached (React StrictMode attaches twice).
      if (startOpen) el.setAttribute("data-state", "editing");
      else el.removeAttribute("data-state");
      form.hidden = !startOpen;
      live.remove();
    };
  },
};
