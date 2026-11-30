import { Children, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

const TONE = { running: "info", done: "success", error: "danger" } as const;
const TEXT = { running: "Đang chạy", done: "Xong", error: "Lỗi" } as const;

export interface ToolCallProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "name"> {
  /** Tool name (monospace). */
  name: string;
  status: "running" | "done" | "error";
  /** Duration ("0,4 giây"). */
  time?: ReactNode;
  /** Input/output shown when expanded (plain text, monospace). Use children for richer content. */
  io?: string;
  /** Visually hidden lead-in so the step reads as a sentence. */
  label?: string;
  statusLabels?: Partial<Record<"running" | "done" | "error", string>>;
  nameProps?: HTMLAttributes<HTMLSpanElement>;
}
/** One step where the assistant calls a tool; expands (native <details>) to show input and output. */
export function ToolCall({ name, status, time, io, label = "Công cụ", statusLabels, nameProps, className, children, ...rest }: ToolCallProps) {
  return (
    <details className={cx("at-tool-call", className)} data-state={status} {...rest}>
      <summary className="at-tool-call__summary">
        <Icon name="build" size={16} />
        <span className="at-sr-only">{label}: </span>
        <span className="at-tool-call__name" {...nameProps}>{name}</span>
        <span className={`at-tool-call__status at-status at-status--${TONE[status]}`}>
          <span className="at-status__dot" aria-hidden="true" />
          <span className="at-status__text">{statusLabels?.[status] ?? TEXT[status]}</span>
        </span>
        {time != null && <span className="at-tool-call__time">{time}</span>}
      </summary>
      <div className="at-tool-call__detail">
        {io != null && <pre className="at-tool-call__io">{io}</pre>}
        {children}
      </div>
    </details>
  );
}

/** List of tool steps; each child is wrapped in <li>. Give it aria-label. */
export function ToolCallGroup({ className, children, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return (
    <ul className={cx("at-tool-call__group", className)} {...rest}>
      {Children.map(children, (c) => c != null && <li>{c}</li>)}
    </ul>
  );
}
