import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface MessageProps extends HTMLAttributes<HTMLDivElement> {
  role: "user" | "assistant" | "system";
  /** Shown in the meta line ("Bạn", "Trợ lý"). */
  author?: ReactNode;
  /** Display time ("09:12") and its machine value (ISO). */
  time?: string;
  dateTime?: string;
  /** Replaces the whole meta line. */
  meta?: ReactNode;
  /** Assistant avatar; defaults to the smart_toy icon. Pass null for none. */
  avatar?: ReactNode | null;
  /** Row under the message (copy, feedback). */
  actions?: ReactNode;
  /** The answer is still arriving (blinking caret). */
  streaming?: boolean;
  /** The answer failed; say so in `meta`. */
  error?: boolean;
}
/** One message in an assistant conversation. System messages render a single centred line. */
export function Message({ role, author, time, dateTime, meta, avatar, actions, streaming, error, className, children, ...rest }: MessageProps) {
  const state = streaming ? "streaming" : error ? "error" : undefined;
  const cls = cx("at-message", `at-message--${role}`, className);
  if (role === "system") {
    return (
      <div className={cls} data-state={state} {...rest}>
        <p className="at-message__body">{children}</p>
      </div>
    );
  }
  const metaLine =
    meta ??
    (author != null || time != null ? (
      <>
        {author != null && <span className="at-message__author">{author}</span>}
        {author != null && time != null && " · "}
        {time != null && <time dateTime={dateTime}>{time}</time>}
      </>
    ) : null);
  return (
    <div className={cls} data-state={state} {...rest}>
      {role === "assistant" && avatar !== null && (
        <span className="at-message__avatar" aria-hidden="true">{avatar ?? <Icon name="smart_toy" size={20} />}</span>
      )}
      <div className="at-message__body">{children}</div>
      {metaLine != null && <p className="at-message__meta">{metaLine}</p>}
      {actions != null && <div className="at-message__actions">{actions}</div>}
    </div>
  );
}
