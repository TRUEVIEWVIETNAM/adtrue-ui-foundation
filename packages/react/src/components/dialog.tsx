"use client";
import { useCallback, type DialogHTMLAttributes, type ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehavior, useBehaviorNode, useControlledOpen } from "../utils/use-behavior";
import { Button, type ButtonProps } from "./button";

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "title" | "open"> {
  /** Header title. Omit (with closeLabel) for a headerless panel that labels itself (e.g. a Chat); then pass aria-labelledby. */
  title?: ReactNode;
  /** Id of the title (default `<id>-t`). */
  titleId?: string;
  /** Accessible name of the header close button; omit to hide it. */
  closeLabel?: string;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  /** Controlled modal state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Render as an open, non-modal dialog in the page flow (the no-JS route view). */
  inline?: boolean;
  /** Drawer only: slide from the left. */
  side?: "end" | "start";
}

/** Shared implementation of Dialog and Drawer (same markup, different root class). */
export function createDialogComponent(root: "at-dialog" | "at-drawer", displayName: string) {
  function D({ title, titleId, closeLabel, footer, size, side, open, onOpenChange, inline, id, className, children, ...rest }: DialogProps) {
    const { ref, node, rev } = useBehaviorNode<HTMLDialogElement>({ onOpenChange });
    useControlledOpen(node, inline ? undefined : open, rev);
    const headless = title == null && !closeLabel;
    const tid = headless ? undefined : (titleId ?? (id ? `${id}-t` : undefined));
    const extraClass = root === "at-dialog" ? size && `at-dialog--${size}` : side === "start" ? "at-drawer--start" : undefined;
    return (
      <dialog ref={ref} id={id} className={cx(root, extraClass, className)} aria-labelledby={tid} open={inline || undefined} {...rest}>
        {!headless && (
        <header className={`${root}__header`}>
          <h2 className={`${root}__title`} id={tid}>
            {title}
          </h2>
          {closeLabel && (
            <button className="at-icon-btn" type="button" aria-label={closeLabel} data-at-dialog-close="">
              <Icon name="close" size={20} />
            </button>
          )}
        </header>
        )}
        <div className={`${root}__body`}>{children}</div>
        {footer != null && <footer className={`${root}__footer`}>{footer}</footer>}
      </dialog>
    );
  }
  D.displayName = displayName;
  return D;
}

/** Modal built on native <dialog>: traps focus, closes on Esc, returns focus to the trigger. */
export const Dialog = createDialogComponent("at-dialog", "Dialog");

export interface DialogTriggerProps extends ButtonProps {
  /** Id of the dialog / drawer / confirm to open. */
  target: string;
}
/** A button that opens the dialog with id `target` (works with Dialog, Drawer, Confirm). */
export function DialogTrigger({ target, ...rest }: DialogTriggerProps) {
  const ref = useBehavior<HTMLButtonElement>();
  const setRef = useCallback((el: HTMLButtonElement | null) => ref(el), [ref]);
  return <Button ref={setRef} data-at-dialog-open={target} aria-haspopup="dialog" {...rest} />;
}

/** A button that closes its dialog. */
export function DialogClose(props: ButtonProps) {
  return <Button data-at-dialog-close="" {...props} />;
}
