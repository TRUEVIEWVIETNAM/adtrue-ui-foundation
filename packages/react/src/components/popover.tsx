"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledOpen } from "../utils/use-behavior";

export interface PopoverProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "title" | "onToggle"> {
  /** Trigger content (icon + text). */
  trigger: ReactNode;
  /** Accessible name of the floating box. */
  label: string;
  title?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end";
}
/** A floating box with free content (filters, quick details); a <details> so it works without JS. */
export function Popover({ trigger, label, title, open, defaultOpen, onOpenChange, align, className, children, ...rest }: PopoverProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDetailsElement>({ onOpenChange });
  useControlledOpen(node, open, rev);
  return (
    <details ref={ref} className={cx("at-popover", align === "end" && "at-popover--end", className)} data-at-popover="" open={open ?? defaultOpen} {...rest}>
      <summary className="at-popover__trigger at-btn at-btn--secondary" aria-haspopup="dialog">{trigger}</summary>
      <div className="at-popover__content" role="dialog" aria-label={label}>
        {title != null && <p className="at-popover__title">{title}</p>}
        {children}
      </div>
    </details>
  );
}
