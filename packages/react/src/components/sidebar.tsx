import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { renderIcon, type IconSource } from "../utils/icon";
import { cx } from "../utils/cx";
import { part } from "../utils/part";
import { Slot } from "../utils/slot";

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  "aria-label": string;
}
/** The navy main navigation. Give it id="at-nav" so the topbar menu can open it on phones. */
export function Sidebar({ className, ...rest }: SidebarProps) {
  return <aside className={cx("at-sidebar", className)} {...rest} />;
}
export const SidebarBrand = part("at-sidebar__brand", "div", "SidebarBrand");
export const SidebarLogo = part("at-sidebar__logo", "img", "SidebarLogo");
export const SidebarNav = part("at-sidebar__nav", "nav", "SidebarNav");
export const SidebarSection = part("at-sidebar__section", "p", "SidebarSection");
export const SidebarLabel = part("at-sidebar__label", "span", "SidebarLabel");
export const SidebarCount = part("at-sidebar__count", "span", "SidebarCount");
export const SidebarFooter = part("at-sidebar__footer", "div", "SidebarFooter");
export const SidebarClose = part("at-sidebar__close", "a", "SidebarClose");

export interface SidebarItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Marks the active page (aria-current="page"). */
  current?: boolean;
  /** Sprite name, or an icon element (e.g. from @tabler/icons-react with className="at-icon"). */
  icon?: IconSource;
  /** Badge count after the label. */
  count?: ReactNode;
  /** Render the item on your own link element (e.g. next/link). */
  asChild?: boolean;
}
/** A nav item: icon, label (string children are wrapped in SidebarLabel) and optional count. */
export function SidebarItem({ current, icon, count, asChild, children, className, ...rest }: SidebarItemProps) {
  const body = (content: ReactNode) => (
    <>
      {renderIcon(icon, 20)}
      {typeof content === "string" ? <SidebarLabel>{content}</SidebarLabel> : content}
      {count != null && <SidebarCount>{count}</SidebarCount>}
    </>
  );
  const props = { className: cx("at-sidebar__item", className), "aria-current": current ? ("page" as const) : undefined, ...rest };
  if (asChild) return <Slot {...props} wrap={body}>{children}</Slot>;
  return <a {...props}>{body(children)}</a>;
}
