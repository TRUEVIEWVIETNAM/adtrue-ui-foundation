"use client";
import { createContext, useContext, type HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part, type PartProps } from "../utils/part";
import { SkipLink } from "./skip-link";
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
  /** Label of the skip link printed first ("Bỏ qua tới nội dung"), or false to leave it out. */
  skipLink?: string | false;
  /** Id of AppShellMain, the skip link target (default "content"). AppShellMain takes it unless it has its own id.
   * No other element of the page may use it: pass another mainId if the host page already has an id="content". */
  mainId?: string;
}
const MainIdContext = createContext("content");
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
  skipLink = "Bỏ qua tới nội dung",
  mainId = "content",
  className,
  children,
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
    >
      {skipLink !== false && <SkipLink href={`#${mainId}`}>{skipLink}</SkipLink>}
      <MainIdContext.Provider value={mainId}>{children}</MainIdContext.Provider>
    </div>
  );
}
export const AppShellSidebar = part("at-shell__sidebar", "div", "AppShellSidebar");
export const AppShellTopbar = part("at-shell__topbar", "div", "AppShellTopbar");
const MainPart = part("at-shell__main", "div", "AppShellMain");
/** The page content; its id is the skip link target (AppShell mainId, "content" by default). */
export function AppShellMain({ id, ...rest }: PartProps<"div">) {
  const mainId = useContext(MainIdContext);
  return <MainPart id={id ?? mainId} {...rest} />;
}
