"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledOpen } from "../utils/use-behavior";

export interface AILabelProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "onToggle"> {
  /** What the AI did, when, and a reminder to check it. */
  children: ReactNode;
  /** 16px pill for field labels and table cells. */
  size?: "sm";
  /** Name of the pill (must start with "Nội dung do AI" or "AI-generated"). */
  label?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** "AI" pill that explains AI-made content (spec 2026-12-18-components-3d-design.md §5). */
export function AILabel({ children, size, label = "Nội dung do AI tạo: xem giải thích", open, defaultOpen, onOpenChange, className, ...rest }: AILabelProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDetailsElement>({ onOpenChange });
  useControlledOpen(node, open, rev);
  return (
    <details ref={ref} className={cx("at-toggletip", "at-ai-label", size === "sm" && "at-ai-label--sm", className)} data-at-toggletip="" open={open ?? defaultOpen} {...rest}>
      <summary className="at-toggletip__trigger at-ai-label__trigger" aria-label={label}>AI</summary>
      <div className="at-toggletip__content" role="note">{children}</div>
    </details>
  );
}
