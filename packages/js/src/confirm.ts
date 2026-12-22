import { generated } from "./core";
import { restoreFocus, trapFocus } from "./focus";
import { nextId } from "./listbox";
import { spriteUrl } from "./overlay";
import { isVi } from "./lang";

export interface ConfirmOptions {
  title: string;
  text?: string;
  /** Destructive action: OK is a danger button and Cancel takes the first focus. */
  danger?: boolean;
  /** OK label. Default "Đồng ý" ("OK" when <html lang> is not Vietnamese). */
  ok?: string;
  /** Cancel label. Default "Huỷ" ("Cancel"). */
  cancel?: string;
}

export interface AlertOptions {
  title: string;
  text?: string;
  /** An error or warning: the warning icon shows and OK is a danger button. */
  danger?: boolean;
  /** OK label. Default "Đồng ý" ("OK" when <html lang> is not Vietnamese). */
  ok?: string;
}

/**
 * Ask a yes / no question in a modal at-confirm dialog (the markup of the confirm component).
 * Resolves true for OK, false for Cancel or Esc, once the dialog has closed; focus goes back to where it was.
 */
export function confirm(opts: ConfirmOptions): Promise<boolean> {
  return openDialog(opts, true);
}

/**
 * Tell something in a modal at-confirm dialog with one OK button (replaces window.alert()).
 * Resolves on OK or Esc, once the dialog has closed; focus goes back to where it was.
 */
export function alert(opts: AlertOptions): Promise<void> {
  return openDialog(opts, false).then(() => undefined);
}

function openDialog(opts: ConfirmOptions, withCancel: boolean): Promise<boolean> {
  const vi = isVi(document.documentElement.lang);
  const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const id = nextId("at-confirm");
  const dialog = generated(document.createElement("dialog"));
  dialog.className = `at-dialog at-dialog--sm at-confirm`;
  dialog.setAttribute("role", "alertdialog");
  dialog.setAttribute("aria-labelledby", `${id}-t`);
  if (opts.text) dialog.setAttribute("aria-describedby", `${id}-d`);
  if (opts.danger) {
    const icon = document.createElement("div");
    icon.className = "at-confirm__icon";
    icon.innerHTML = `<svg class="at-icon" width="24" height="24" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-alert-triangle"/></svg>`;
    dialog.append(icon);
  }
  const title = document.createElement("h2");
  title.className = "at-confirm__title";
  title.id = `${id}-t`;
  title.textContent = opts.title;
  dialog.append(title);
  if (opts.text) {
    const text = document.createElement("p");
    text.className = "at-confirm__text";
    text.id = `${id}-d`;
    text.textContent = opts.text;
    dialog.append(text);
  }
  const actions = document.createElement("div");
  actions.className = "at-confirm__actions";
  const cancel = withCancel ? document.createElement("button") : null;
  if (cancel) {
    cancel.type = "button";
    cancel.className = "at-btn";
    cancel.textContent = opts.cancel ?? (vi ? "Huỷ" : "Cancel");
  }
  const ok = document.createElement("button");
  ok.type = "button";
  ok.className = opts.danger ? "at-btn at-btn--filled at-btn--danger" : "at-btn at-btn--filled";
  ok.textContent = opts.ok ?? (vi ? "Đồng ý" : "OK");
  if (cancel) actions.append(cancel);
  actions.append(ok);
  dialog.append(actions);
  document.body.append(dialog);

  return new Promise<boolean>((resolve) => {
    const release = trapFocus(dialog);
    let answer = false;
    const finish = (value: boolean) => {
      answer = value;
      dialog.close();
    };
    ok.addEventListener("click", () => finish(true));
    cancel?.addEventListener("click", () => finish(false));
    // Esc closes the dialog natively ("cancel" then "close"): the answer stays false.
    dialog.addEventListener(
      "close",
      () => {
        release();
        dialog.remove();
        restoreFocus(trigger);
        resolve(answer);
      },
      { once: true },
    );
    dialog.showModal();
    (opts.danger && cancel ? cancel : ok).focus();
  });
}
