"use client";
import { Children, cloneElement, isValidElement, useId, type CSSProperties, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface SplitterProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** First pane size in percent on first render (default 50). */
  defaultSize?: number;
  /** Controlled first pane size in percent. */
  size?: number;
  onSizeChange?: (size: number) => void;
  /** Minimum of each pane in px (default 240; 120 tall when vertical). */
  min?: number;
  /** Panes on top of each other (give the splitter a height). */
  vertical?: boolean;
  /** Height of a vertical splitter (CSS length). */
  height?: string;
  /** Remember the size in localStorage under this key. */
  persist?: string;
  disabled?: boolean;
  /** Name of the handle, e.g. "Đổi độ rộng danh sách playlist". */
  handleLabel: string;
  /** Two SplitterPane. */
  children: ReactNode;
}

/** Two panes, the first one resizable (spec 2026-12-17-components-3c-design.md §1). */
export function Splitter({ defaultSize, size, onSizeChange, min, vertical, height, persist, disabled, handleLabel, className, style, children, ...rest }: SplitterProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onSizeChange?.(v as number) });
  useControlledValue(node, size, rev);
  const autoId = useId();
  const [a, b] = Children.toArray(children).filter(isValidElement) as ReactElement<SplitterPaneProps>[];
  const firstId = a?.props.id ?? autoId;
  const vars: Record<string, string> = { "--at-splitter-start": `${defaultSize ?? size ?? 50}%` };
  if (min != null) vars["--at-splitter-min"] = `${min}px`;
  if (height) vars["--at-splitter-height"] = height;
  return (
    <div ref={ref} className={cx("at-splitter", vertical && "at-splitter--vertical", className)} data-at-splitter="" data-at-persist={persist} style={{ ...vars, ...style } as CSSProperties} {...rest}>
      {a && cloneElement(a, { id: firstId })}
      <div
        className="at-splitter__handle"
        role="separator"
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-controls={firstId}
        aria-label={handleLabel}
        tabIndex={0}
        aria-disabled={disabled ? true : undefined}
        data-at-js-only=""
        hidden
      />
      {b}
    </div>
  );
}

export interface SplitterPaneProps extends HTMLAttributes<HTMLElement> {
  /** Names the pane (aria-label). */
  label: string;
}
export function SplitterPane({ label, className, ...rest }: SplitterPaneProps) {
  return <section className={cx("at-splitter__pane", className)} aria-label={label} {...rest} />;
}
