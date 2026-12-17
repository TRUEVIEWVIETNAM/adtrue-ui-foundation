"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledOpen } from "../utils/use-behavior";

export interface ToggletipProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "onToggle"> {
  /** Name of the ⓘ trigger: what it explains, e.g. "Giải thích Lượt phát". */
  label: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end";
  children?: ReactNode;
}

/** A short explanation opened by clicking an ⓘ (spec 2026-12-17-missing-components-design.md §4.4). */
export function Toggletip({ label, open, defaultOpen, onOpenChange, align, className, children, ...rest }: ToggletipProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDetailsElement>({ onOpenChange });
  useControlledOpen(node, open, rev);
  return (
    <details ref={ref} className={cx("at-toggletip", align === "end" && "at-toggletip--end", className)} data-at-toggletip="" open={open ?? defaultOpen} {...rest}>
      <summary className="at-toggletip__trigger" aria-label={label}><Icon name="info-circle" size={16} /></summary>
      <div className="at-toggletip__content" role="note">{children}</div>
    </details>
  );
}
