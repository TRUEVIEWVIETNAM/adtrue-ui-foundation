import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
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
export const SidebarLogoMark = part("at-sidebar__logo-mark", "img", "SidebarLogoMark");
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

export interface SidebarToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  /** Id of the sidebar this toggle controls. Default "at-nav". */
  controls?: string;
  /** Accessible label when expanded. Default "Thu gọn menu". */
  collapseLabel?: string;
  /** Accessible label when collapsed. Default "Mở rộng menu". */
  expandLabel?: string;
}
/** Desktop collapse / expand button placed inside SidebarFooter. Hidden without JS and below 1200px. */
export function SidebarToggle({
  controls = "at-nav",
  collapseLabel = "Thu gọn menu",
  expandLabel = "Mở rộng menu",
  children = "Thu gọn",
  className,
  ...rest
}: SidebarToggleProps) {
  return (
    <button
      className={cx("at-sidebar__toggle", className)}
      type="button"
      aria-controls={controls}
      aria-expanded="true"
      aria-label={collapseLabel}
      data-at-label-collapse={collapseLabel}
      data-at-label-expand={expandLabel}
      data-at-js-only=""
      hidden
      {...rest}
    >
      <Icon name="layout-sidebar-left-collapse" size={20} />
      {typeof children === "string" ? <SidebarLabel>{children}</SidebarLabel> : children}
    </button>
  );
}
