import type { AnchorHTMLAttributes } from "react";
import { renderIcon, type IconSource } from "../utils/icon";
import { Icon } from "@adtrue/icons";
import { part } from "../utils/part";

/** 56px bar above the content. */
export const Topbar = part("at-topbar", "header", "Topbar");
export const TopbarTitle = part("at-topbar__title", "span", "TopbarTitle");
export const TopbarCrumb = part("at-topbar__crumb", "span", "TopbarCrumb");
export const TopbarSep = part("at-topbar__sep", "span", "TopbarSep");
export const TopbarCurrent = part("at-topbar__current", "span", "TopbarCurrent");
export const TopbarSpacer = part("at-topbar__spacer", "span", "TopbarSpacer");
const Menu = part("at-topbar__menu", "a", "TopbarMenu");
const Action = part("at-topbar__action", "a", "TopbarAction");
const Search = part("at-topbar__search", "a", "TopbarSearch");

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

export interface TopbarSearchProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  label?: string;
  shortcut?: string;
  target?: string;
}
/** Compact quick-search trigger in the topbar; opens the command palette when JS runs or navigates to href without JS. */
export function TopbarSearch({ label = "Tìm nhanh", shortcut = "⌘K", target, ...rest }: TopbarSearchProps) {
  return (
    <Search aria-label={label} data-at-command-open={target} {...rest}>
      <Icon name="search" size={16} />
      <span className="at-topbar__search-label">{label}</span>
      {shortcut != null && <kbd className="at-kbd">{shortcut}</kbd>}
    </Search>
  );
}

export interface TopbarPanelToggleProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Id of the AppShellPanel it opens. */
  panel: string;
  label: string;
  icon: IconSource;
}
/** Topbar button that opens and closes the app shell right panel (no JS: a link to #panel, opened by :target). */
export function TopbarPanelToggle({ panel, label, icon, ...rest }: TopbarPanelToggleProps) {
  return (
    <Action href={`#${panel}`} aria-controls={panel} aria-label={label} data-at-panel-toggle="" {...rest}>
      {renderIcon(icon, 20)}
    </Action>
  );
}
