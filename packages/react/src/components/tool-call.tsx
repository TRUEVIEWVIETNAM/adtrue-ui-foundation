import { Children, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

const TEXT = { running: "Đang chạy", done: "Xong", error: "Lỗi" } as const;

export interface ToolCallProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "name" | "title"> {
  /** Tool name (monospace). */
  name: string;
  /** Readable step name ("Tìm màn hình"); the tool name then shows muted beside it. */
  title?: string;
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
export function ToolCall({ name, title, status, time, io, label = "Công cụ", statusLabels, nameProps, className, children, ...rest }: ToolCallProps) {
  return (
    <details className={cx("at-tool-call", className)} data-state={status} {...rest}>
      <summary className="at-tool-call__summary">
        <span className="at-tool-call__icon" aria-hidden="true">
          {status !== "running" && <Icon name={status === "done" ? "check" : "alert-circle"} size={16} />}
        </span>
        <span className="at-sr-only">{label}: </span>
        {title != null && <span className="at-tool-call__title">{title}</span>}
        <span className="at-tool-call__name" {...nameProps}>{name}</span>
        <span className="at-tool-call__status">{statusLabels?.[status] ?? TEXT[status]}</span>
        {time != null && <span className="at-tool-call__time">{time}</span>}
        <Icon name="chevron-right" size={16} className="at-tool-call__chevron" />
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
