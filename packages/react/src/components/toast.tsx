"use client";
import type { HTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export { toast, type ToastOptions } from "@adtrue/js/lib";

export interface ToasterProps extends HTMLAttributes<HTMLElement> {
  /** Name of the notification region. */
  label?: string;
}
/** Region for toasts (bottom right). toast({ message, status }) adds to it; server-rendered Toast children auto-dismiss. */
export function Toaster({ label = "Thông báo", className, ...rest }: ToasterProps) {
  const ref = useBehavior<HTMLElement>();
  return <section ref={ref} className={cx("at-toaster", className)} role="region" aria-label={label} data-at-toaster="" {...rest} />;
}

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  status?: "success" | "warning" | "danger" | "info";
  closeLabel?: string;
  textProps?: HTMLAttributes<HTMLParagraphElement>;
}
/** One toast (server-rendered flash message). Errors use role="alert". */
export function Toast({ status = "info", closeLabel = "Đóng", textProps, className, children, ...rest }: ToastProps) {
  return (
    <div className={cx("at-toast", `at-toast--${status}`, className)} role={status === "danger" ? "alert" : "status"} {...rest}>
      <span className="at-toast__dot" aria-hidden="true" />
      <p className="at-toast__text" {...textProps}>{children}</p>
      <button className="at-icon-btn at-icon-btn--sm" type="button" aria-label={closeLabel} data-at-toast-close="">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
