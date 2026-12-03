import type { AnchorHTMLAttributes } from "react";
import { renderIcon, type IconSource } from "../utils/icon";
import { Icon } from "@adtrue/icons";
import { part } from "../utils/part";

/** 56px bar above the content. */
export const Topbar = part("at-topbar", "header", "Topbar");
export const TopbarTitle = part("at-topbar__title", "span", "TopbarTitle");
export const TopbarSpacer = part("at-topbar__spacer", "span", "TopbarSpacer");
const Menu = part("at-topbar__menu", "a", "TopbarMenu");
const Action = part("at-topbar__action", "a", "TopbarAction");

export interface TopbarMenuProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** aria-label, e.g. "Mở menu". */
  label: string;
  /** Id of the sidebar it opens (no-JS :target). Default "at-nav". */
  target?: string;
}
/** Phone menu button; opens the sidebar drawer (JS) or targets #at-nav without JS. */
export function TopbarMenu({ label, target = "at-nav", ...rest }: TopbarMenuProps) {
  return (
    <Menu href={`#${target}`} aria-label={label} {...rest}>
      <Icon name="menu-2" size={20} />
    </Menu>
  );
}

export interface TopbarActionProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  label: string;
  /** Sprite name, or an icon element (e.g. from @tabler/icons-react with className="at-icon"). */
  icon: IconSource;
}
/** Icon-only topbar link (account, notifications). */
export function TopbarAction({ label, icon, ...rest }: TopbarActionProps) {
  return (
    <Action aria-label={label} {...rest}>
      {renderIcon(icon, 20)}
    </Action>
  );
}
