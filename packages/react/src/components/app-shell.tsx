"use client";
import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Phone drawer open at first render. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Desktop sidebar collapsed state (controlled). */
  collapsed?: boolean;
  /** Desktop sidebar collapsed at first render (uncontrolled; overrides localStorage for SSR). */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Persist collapsed state in localStorage ("at-sidebar-collapsed" by default, false to disable, or a custom key). */
  persist?: boolean | string;
  /** Fill the viewport: the page does not scroll, the last child of AppShellMain takes the remaining height (chat pages). */
  fit?: boolean;
  /** The page has a BottomNav (phones): keeps the end of the page above the bar. */
  bottomNav?: boolean;
}
/** Page frame: AppShellSidebar, AppShellTopbar, AppShellMain. Rail on tablets, drawer on phones, collapsible on desktop. */
export function AppShell({
  defaultOpen,
  onOpenChange,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  persist,
  fit,
  bottomNav,
  className,
  ...rest
}: AppShellProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({
    onOpenChange,
    onChange: (value) => onCollapsedChange?.(Boolean(value)),
  });
  useControlledValue(node, collapsed, rev);
  const initialCollapsed = collapsed ?? defaultCollapsed;
  const persistAttr = persist === false ? "false" : typeof persist === "string" ? persist : undefined;
  return (
    <div
      ref={ref}
      className={cx("at-shell", fit && "at-shell--fit", bottomNav && "at-shell--bottom-nav", className)}
      data-at-shell=""
      data-state={defaultOpen ? "open" : undefined}
      data-collapsed={initialCollapsed === undefined ? undefined : String(initialCollapsed)}
      data-at-persist={persistAttr}
      {...rest}
    />
  );
}
export const AppShellSidebar = part("at-shell__sidebar", "div", "AppShellSidebar");
export const AppShellTopbar = part("at-shell__topbar", "div", "AppShellTopbar");
export const AppShellMain = part("at-shell__main", "div", "AppShellMain");
