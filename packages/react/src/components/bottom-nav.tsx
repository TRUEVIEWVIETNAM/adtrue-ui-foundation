import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { renderIcon, type IconSource } from "../utils/icon";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export const BottomNavLabel = part("at-bottom-nav__label", "span", "BottomNavLabel");
export const BottomNavBadge = part("at-bottom-nav__badge", "span", "BottomNavBadge");

export interface BottomNavItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Marks the page the person is on (aria-current="page"). */
  current?: boolean;
  /** Sprite name, or an icon element (e.g. from @tabler/icons-react with className="at-icon"). */
  icon?: IconSource;
  /** Small count over the icon (unread, alerts). */
  badge?: ReactNode;
}
/** One link of the bar: icon, label (string children are wrapped in BottomNavLabel), optional badge. */
export function BottomNavItem({ current, icon, badge, children, className, ...rest }: BottomNavItemProps) {
  return (
    <a className={cx("at-bottom-nav__item", className)} aria-current={current ? "page" : undefined} {...rest}>
      {renderIcon(icon, 20)}
      {typeof children === "string" ? <BottomNavLabel>{children}</BottomNavLabel> : children}
      {badge != null && <BottomNavBadge>{badge}</BottomNavBadge>}
    </a>
  );
}

export interface BottomNavProps extends HTMLAttributes<HTMLElement> {
  /** Accessible name of the nav (required). */
  "aria-label": string;
  /** Shortcut for the items (at most five). Or compose BottomNavItem children. */
  items?: (Omit<BottomNavItemProps, "children"> & { label: string })[];
}
/** Main navigation on phones: up to five links fixed to the bottom edge; hidden from 768px, where the sidebar takes over. */
export function BottomNav({ items, children, className, ...rest }: BottomNavProps) {
  // A menu from data (CMS) must not crash the page: warn, render, and let review catch it.
  if (items && items.length > 5) console.error("BottomNav: at most five items; put the rest behind a \"Thêm\" item");
  return (
    <nav className={cx("at-bottom-nav", className)} {...rest}>
      {items ? items.map(({ label, ...it }, i) => <BottomNavItem key={i} {...it}>{label}</BottomNavItem>) : children}
    </nav>
  );
}
