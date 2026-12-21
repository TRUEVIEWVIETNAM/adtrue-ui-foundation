"use client";
import { useEffect, useId, useRef, useState, type FormEvent, type HTMLAttributes, type ReactNode } from "react";
import { setOpen } from "@adtrue/js/lib";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledOpen } from "../utils/use-behavior";

export interface PopconfirmProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "title" | "onToggle"> {
  /** Trigger content: the action, e.g. "Gỡ". */
  trigger: ReactNode;
  /** Classes of the trigger button besides at-btn at-btn--sm (default at-btn--subtle). */
  triggerClassName?: string;
  title: ReactNode;
  /** Id of the title (default generated). */
  titleId?: string;
  text?: ReactNode;
  confirmLabel: ReactNode;
  cancelLabel?: ReactNode;
  /** danger (default): filled danger confirm button; primary: filled primary. */
  tone?: "danger" | "primary";
  /** Runs on confirm; while its promise is pending the confirm button is busy, then the popconfirm closes. If it rejects, the popconfirm stays open and shows the error's message (role="alert"). */
  onConfirm?: () => void | Promise<void>;
  /** Confirm button busy (aria-busy), e.g. while your own request runs. */
  loading?: boolean;
  /** Label of the confirm button while busy (default: confirmLabel), announced through aria-live. */
  loadingLabel?: ReactNode;
  /** Why the action failed, shown above the buttons (role="alert"); a rejected onConfirm sets it too. */
  error?: ReactNode;
  /** Without onConfirm: where the form posts (works without JavaScript). */
  formAction?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end";
}

/** Confirm a small, reversible action at its button (spec 2026-12-17-missing-components-design.md §4.5). */
export function Popconfirm({
  trigger, triggerClassName = "at-btn--subtle", title, titleId: titleIdProp, text, confirmLabel, cancelLabel = "Huỷ", tone = "danger", onConfirm, loading, loadingLabel, error: errorProp, formAction,
  open, defaultOpen, onOpenChange, align, className, ...rest
}: PopconfirmProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDetailsElement>({ onOpenChange });
  useControlledOpen(node, open, rev);
  const auto = useId();
  const titleId = titleIdProp ?? `${auto}-t`;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ReactNode>(errorProp);
  useEffect(() => setError(errorProp), [errorProp]);
  /** Guards a second submit (Enter) before the busy state re-renders or while onConfirm runs. */
  const running = useRef(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    if (!onConfirm) return;
    e.preventDefault();
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(undefined);
    let ok = false;
    try {
      await onConfirm();
      ok = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      running.current = false;
      setBusy(false);
    }
    // setOpen() is silent (no at:openchange), so tell the parent: a controlled `open` must follow.
    if (ok && node.current) {
      setOpen(node.current, false);
      onOpenChange?.(false);
    }
  };
  return (
    <details ref={ref} className={cx("at-popconfirm", align === "end" && "at-popconfirm--end", className)} data-at-popconfirm="" open={open ?? defaultOpen} {...rest}>
      <summary className={cx("at-popconfirm__trigger at-btn at-btn--sm", triggerClassName)}>{trigger}</summary>
      <div className="at-popconfirm__content" role="dialog" aria-labelledby={titleId}>
        <p className="at-popconfirm__title" id={titleId}>{title}</p>
        {text != null && <p className="at-popconfirm__text">{text}</p>}
        {error != null && error !== "" && <p className="at-popconfirm__error" role="alert">{error}</p>}
        <form className="at-popconfirm__actions" method="post" action={formAction} onSubmit={submit}>
          <button className="at-btn at-btn--sm" type="button" data-at-close="" data-at-js-only="" hidden>{cancelLabel}</button>
          <button className={cx("at-btn at-btn--sm at-btn--filled", tone === "danger" && "at-btn--danger")} type="submit" aria-busy={busy || loading || undefined} aria-live={busy || loading ? "polite" : undefined}>{busy || loading ? (loadingLabel ?? confirmLabel) : confirmLabel}</button>
        </form>
      </div>
    </details>
  );
}
