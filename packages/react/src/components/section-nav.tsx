"use client";
import type { AnchorHTMLAttributes, HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface SectionNavProps extends HTMLAttributes<HTMLElement> {
  /** Accessible name ("Cài đặt màn hình"), so it is told apart from the main navigation. */
  label: string;
}
/** Table of contents of one long page or form: a sticky column from 1024px (put it in Grid layout="aside-main"), a row of links on phones. */
export function SectionNav({ label, className, children, ...rest }: SectionNavProps) {
  const ref = useBehavior<HTMLElement>();
  return (
    <nav ref={ref} className={cx("at-section-nav", className)} aria-label={label} data-at-section-nav="" {...rest}>
      {children}
    </nav>
  );
}

export interface SectionNavLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Section at the top of the view (set by @adtrue/js on scroll). */
  current?: boolean;
}
export function SectionNavLink({ current, className, ...rest }: SectionNavLinkProps) {
  return <a className={cx("at-section-nav__link", className)} aria-current={current ? "true" : undefined} {...rest} />;
}
