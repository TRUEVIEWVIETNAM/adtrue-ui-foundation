"use client";
import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";
import { useBehavior } from "../utils/use-behavior";

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Phone drawer open at first render. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Fill the viewport: the page does not scroll, the last child of AppShellMain takes the remaining height (chat pages). */
  fit?: boolean;
  /** The page has a BottomNav (phones): keeps the end of the page above the bar. */
  bottomNav?: boolean;
}
/** Page frame: AppShellSidebar, AppShellTopbar, AppShellMain. Rail on tablets, drawer on phones. */
export function AppShell({ defaultOpen, onOpenChange, fit, bottomNav, className, ...rest }: AppShellProps) {
  const ref = useBehavior<HTMLDivElement>({ onOpenChange });
  return <div ref={ref} className={cx("at-shell", fit && "at-shell--fit", bottomNav && "at-shell--bottom-nav", className)} data-at-shell="" data-state={defaultOpen ? "open" : undefined} {...rest} />;
}
export const AppShellSidebar = part("at-shell__sidebar", "div", "AppShellSidebar");
export const AppShellTopbar = part("at-shell__topbar", "div", "AppShellTopbar");
export const AppShellMain = part("at-shell__main", "div", "AppShellMain");
