"use client";
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface TreeProps extends HTMLAttributes<HTMLUListElement> {
  "aria-label": string;
}
/** Expandable hierarchy built on <details>; arrow keys with JS. */
export function Tree({ className, ...rest }: TreeProps) {
  const ref = useBehavior<HTMLUListElement>();
  return <ul ref={ref} className={cx("at-tree", className)} data-at-tree="" {...rest} />;
}

export interface TreeGroupProps extends HTMLAttributes<HTMLLIElement> {
  label: ReactNode;
  defaultOpen?: boolean;
}
export function TreeGroup({ label, defaultOpen, className, children, ...rest }: TreeGroupProps) {
  return (
    <li className={cx("at-tree__item", className)} {...rest}>
      <details className="at-tree__group" open={defaultOpen}>
        <summary className="at-tree__label">{label}</summary>
        <ul className="at-tree__children">{children}</ul>
      </details>
    </li>
  );
}

export interface TreeLeafProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  current?: boolean;
}
export function TreeLeaf({ current, className, ...rest }: TreeLeafProps) {
  return (
    <li className="at-tree__item">
      <a className={cx("at-tree__leaf", className)} aria-current={current ? "page" : undefined} {...rest} />
    </li>
  );
}
