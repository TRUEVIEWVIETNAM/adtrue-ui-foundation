"use client";
import type { AnchorHTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface BackToTopProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Id of the element to go back to (the page's first heading, with tabIndex={-1}). */
  target?: string;
  /** Accessible name (default "Lên đầu trang"). */
  label?: string;
  /** Always show it (no scroll threshold, no JS needed). */
  visible?: boolean;
}

/** Back to top: shows past two screens of scrolling (spec 2026-12-18-components-3d-design.md §6). */
export function BackToTop({ target = "top", label = "Lên đầu trang", visible, className, ...rest }: BackToTopProps) {
  const ref = useBehavior<HTMLAnchorElement>();
  return (
    <a
      ref={visible ? undefined : ref}
      className={cx("at-back-to-top", className)}
      href={`#${target}`}
      aria-label={label}
      data-at-back-to-top={visible ? undefined : ""}
      data-at-js-only={visible ? undefined : ""}
      hidden={visible ? undefined : true}
      data-state={visible ? "visible" : undefined}
      {...rest}
    >
      <Icon name="arrow-up" size={20} />
    </a>
  );
}
