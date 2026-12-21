"use client";
import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { part, type PartProps } from "../utils/part";
import { SkipLink } from "./skip-link";
import { useBehaviorNode, useControlledOpen, useControlledValue } from "../utils/use-behavior";
import { renderIcon } from "../utils/icon";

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
  /** Render the right panel (AppShellPanel) open on the server, e.g. from a cookie (sets data-panel="open"). */
  defaultPanelOpen?: boolean;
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
  defaultPanelOpen,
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
      data-panel={defaultPanelOpen ? "open" : undefined}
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

export interface AppShellPanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Id the topbar toggle (TopbarPanelToggle panel=…) points at. */
  id: string;
  /** Panel title; it names the panel and takes focus when the panel opens. Leave it out when a Chat is the whole panel:
   * then pass aria-labelledby (the chat's titleId) and give the chat a close button with data-at-panel-close. */
  title?: ReactNode;
  /** Label of the close button ("Đóng"). */
  closeLabel?: string;
  /** 480px instead of 360px on wide screens. */
  wide?: boolean;
  /** Remember open/closed in localStorage under "at-panel:<key>". */
  persist?: string;
  /** Controlled open state. To render it open on the server, use AppShell defaultPanelOpen. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}
/** Right panel of the app shell (assistant, details, help): pushes main ≥1280px, floats 768–1279px, covers the screen below. */
export function AppShellPanel({ id, title, closeLabel = "Đóng", wide, persist, open, onOpenChange, className, children, ...rest }: AppShellPanelProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLElement>({ onOpenChange });
  useControlledOpen(node, open, rev);
  const titleId = `${id}-title`;
  const cls = cx("at-shell__panel", wide && "at-shell__panel--wide", className);
  if (title == null) {
    return (
      <aside ref={ref} id={id} className={cls} data-at-persist={persist} {...rest}>
        {children}
      </aside>
    );
  }
  return (
    <aside ref={ref} id={id} className={cls} aria-labelledby={titleId} data-at-persist={persist} {...rest}>
      <div className="at-shell__panel-head">
        <h2 className="at-shell__panel-title" id={titleId}>{title}</h2>
        <a className="at-icon-btn at-icon-btn--sm" href="#" aria-label={closeLabel} data-at-panel-close="">{renderIcon("x", 16)}</a>
      </div>
      <div className="at-shell__panel-body">{children}</div>
    </aside>
  );
}
