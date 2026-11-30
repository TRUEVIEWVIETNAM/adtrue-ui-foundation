"use client";
import { useCallback, type DialogHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledOpen } from "../utils/use-behavior";

export interface ConfirmProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "title" | "open"> {
  id: string;
  title: ReactNode;
  description: ReactNode;
  confirmLabel: ReactNode;
  cancelLabel?: ReactNode;
  tone?: "danger" | "primary";
  /** Runs on the confirm button; the dialog then closes. Return false (or a Promise of false) to keep it open. */
  onConfirm?: () => void | boolean | Promise<void | boolean>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Render open in the page flow (no-JS route view). */
  inline?: boolean;
  /** Cancel becomes a link to this URL instead of closing the dialog (no-JS route view: back to the previous page). */
  cancelHref?: string;
  /** Extra attributes for the title (h2). */
  titleProps?: React.HTMLAttributes<HTMLHeadingElement>;
}
/** Asks before a hard-to-undo action (role="alertdialog"); focus starts on Cancel. Open it with DialogTrigger. */
export function Confirm({ id, title, description, confirmLabel, cancelLabel = "Huỷ", tone = "danger", onConfirm, open, onOpenChange, inline, cancelHref, titleProps, className, ...rest }: ConfirmProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDialogElement>({ onOpenChange });
  useControlledOpen(node, inline ? undefined : open, rev);
  // Native autofocus puts focus on Cancel when the modal opens (React does not emit the attribute itself).
  const confirm = async (e: MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    btn.disabled = true; // no second destructive call while it runs
    try {
      if ((await onConfirm?.()) !== false) node.current?.close();
    } finally {
      btn.disabled = false;
    }
  };
  const cancelRef = useCallback((el: HTMLButtonElement | null) => el?.setAttribute("autofocus", ""), []);
  return (
    <dialog ref={ref} id={id} className={cx("at-dialog", "at-dialog--sm", "at-confirm", className)} role="alertdialog" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} open={inline || undefined} {...rest}>
      <div className="at-confirm__icon"><Icon name="warning" size={24} /></div>
      <h2 className="at-confirm__title" id={`${id}-t`} {...titleProps}>{title}</h2>
      <p className="at-confirm__text" id={`${id}-d`}>{description}</p>
      <div className="at-confirm__actions">
        {cancelHref !== undefined ? (
          <a className="at-btn at-btn--secondary" href={cancelHref}>{cancelLabel}</a>
        ) : (
          <button ref={cancelRef} className="at-btn at-btn--secondary" type="button" data-at-dialog-close="">{cancelLabel}</button>
        )}
        <button className={`at-btn at-btn--${tone}`} type="button" onClick={confirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
