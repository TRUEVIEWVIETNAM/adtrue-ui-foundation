"use client";
import { createContext, useContext, useState, type AnchorHTMLAttributes, type HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

const TabsContext = createContext<string | undefined>(undefined);

export interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  /** Id of the selected panel (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** default: underline. pills is deprecated since 1.18: use SegmentedControl, QuickFilter or Preset. */
  variant?: "default" | "pills";
  /** No gap under the list: tabs or filter pills in a toolbar row, without a panel. */
  flush?: boolean;
}
/** Sibling sections of one page; tabs are links without JS (server picks the panel). */
export function Tabs({ value, defaultValue, onValueChange, variant, flush, className, ...rest }: TabsProps) {
  const [initial] = useState(value ?? defaultValue);
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string) });
  useControlledValue(node, value, rev);
  return (
    <TabsContext.Provider value={initial}>
      <div ref={ref} className={cx("at-tabs", variant === "pills" && "at-tabs--pills", flush && "at-tabs--flush", className)} data-at-tabs="" {...rest} />
    </TabsContext.Provider>
  );
}

export interface TabListProps extends HTMLAttributes<HTMLElement> {
  "aria-label": string;
}
export function TabList({ className, ...rest }: TabListProps) {
  return <nav className={cx("at-tabs__list", className)} {...rest} />;
}

export interface TabProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Id of the panel this tab shows. */
  value: string;
  /** Server URL for this tab (no-JS). */
  href: string;
}
export function Tab({ value, className, ...rest }: TabProps) {
  const selected = useContext(TabsContext) === value;
  return <a className={cx("at-tabs__tab", className)} data-at-tab={value} aria-current={selected ? "page" : undefined} {...rest} />;
}

export interface TabPanelProps extends HTMLAttributes<HTMLElement> {
  /** Panel id (matches Tab value). */
  value: string;
}
export function TabPanel({ value, className, ...rest }: TabPanelProps) {
  const selected = useContext(TabsContext) === value;
  return <section className={cx("at-tabs__panel", className)} id={value} hidden={!selected} {...rest} />;
}
