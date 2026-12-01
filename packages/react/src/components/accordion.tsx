"use client";
import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

const OpenItems = createContext<string[]>([]);

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  /** Let several items stay open. Default: one at a time. */
  multiple?: boolean;
  /** Value(s) of the item(s) open at first. */
  defaultValue?: string | string[];
}

/** Collapsible sections over native <details> (Mantine Accordion). One open at a time unless `multiple`. */
export function Accordion({ multiple, defaultValue, className, children, ...rest }: AccordionProps) {
  const ref = useBehavior<HTMLDivElement>();
  const open = defaultValue === undefined ? [] : Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  return (
    <div ref={ref} className={cx("at-accordion", className)} data-at-accordion={multiple ? undefined : "single"} {...rest}>
      <OpenItems.Provider value={open}>{children}</OpenItems.Provider>
    </div>
  );
}

export interface AccordionItemProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "title"> {
  value: string;
  title: ReactNode;
}

export function AccordionItem({ value, title, className, children, ...rest }: AccordionItemProps) {
  const open = useContext(OpenItems).includes(value);
  return (
    <details className={cx("at-accordion__item", className)} open={open || undefined} {...rest}>
      <summary className="at-accordion__control">
        {title}
        <Icon name="chevron-down" size={16} />
      </summary>
      <div className="at-accordion__panel">{children}</div>
    </details>
  );
}
