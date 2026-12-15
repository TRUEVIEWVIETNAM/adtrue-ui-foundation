"use client";
import { renderIcon, type IconSource } from "../utils/icon";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { part } from "../utils/part";
import { useBehaviorNode, useControlledOpen } from "../utils/use-behavior";

export interface DropdownMenuProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "onToggle"> {
  /** Trigger text and the menu's accessible name. */
  label: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Align the menu to the trigger's right edge. */
  align?: "start" | "end";
  /** Icon-only trigger (an at-icon-btn named by `label`), e.g. "dots-vertical" for an overflow menu at the end of a toolbar. */
  icon?: IconSource;
}
/** A list of actions opened from a button; a <details> so it also works without JS. */
export function DropdownMenu({ label, open, defaultOpen, onOpenChange, align, icon, className, children, ...rest }: DropdownMenuProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDetailsElement>({ onOpenChange });
  useControlledOpen(node, open, rev);
  return (
    <details ref={ref} className={cx("at-menu", align === "end" && "at-menu--end", className)} data-at-menu="" open={open ?? defaultOpen} {...rest}>
      {icon ? (
        <summary className="at-menu__trigger at-icon-btn" aria-haspopup="menu" aria-label={label}>
          {renderIcon(icon, 20)}
        </summary>
      ) : (
        <summary className="at-menu__trigger at-btn" aria-haspopup="menu">
          {label}
          <Icon name="chevron-down" size={16} />
        </summary>
      )}
      <div className="at-menu__content" role="menu" aria-label={label}>
        {children}
      </div>
    </details>
  );
}
export const MenuLabel = part("at-menu__label", "p", "MenuLabel");
export const MenuSeparator = part("at-menu__separator", "hr", "MenuSeparator");

type ItemProps = { icon?: IconSource; danger?: boolean; onSelect?: () => void; children?: ReactNode };
export type MenuItemProps = ItemProps &
  ((Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "onSelect"> & { href: string }) | (Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onSelect"> & { href?: undefined }));
/** A menu item: a link when href is given, otherwise a button. */
export function MenuItem({ icon, danger, onSelect, className, children, ...rest }: MenuItemProps) {
  const cls = cx("at-menu__item", danger && "at-menu__item--danger", className);
  const body = (
    <>
      {renderIcon(icon, 16)}
      {children}
    </>
  );
  if ("href" in rest && rest.href !== undefined) {
    return (
      <a className={cls} role="menuitem" onClick={onSelect} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {body}
      </a>
    );
  }
  return (
    <button className={cls} role="menuitem" type="button" onClick={onSelect} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {body}
    </button>
  );
}
