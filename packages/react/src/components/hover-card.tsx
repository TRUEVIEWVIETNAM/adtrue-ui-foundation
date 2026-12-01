"use client";
import { cloneElement, isValidElement, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface HoverCardProps extends HTMLAttributes<HTMLSpanElement> {
  /** The link that opens the card (gets the at-hover-card__target class). */
  target: ReactElement<{ className?: string }>;
  /** Accessible name of the card. */
  label: string;
  /** ms before opening (default 150). */
  openDelay?: number;
  /** ms before closing (default 150). */
  closeDelay?: number;
  children: ReactNode;
}

/** Extra details shown on hover or keyboard focus of a link (Mantine HoverCard). Without JS only the link remains. */
export function HoverCard({ target, label, openDelay, closeDelay, className, children, ...rest }: HoverCardProps) {
  const ref = useBehavior<HTMLSpanElement>();
  const trigger = isValidElement(target) ? cloneElement(target, { className: cx("at-hover-card__target", target.props.className) }) : target;
  return (
    <span ref={ref} className={cx("at-hover-card", className)} data-at-hover-card="" data-open-delay={openDelay} data-close-delay={closeDelay} {...rest}>
      {trigger}
      <div className="at-hover-card__dropdown" role="dialog" aria-label={label} hidden>
        {children}
      </div>
    </span>
  );
}
