import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

type Status = "success" | "warning" | "danger" | "info";
const ICON = { success: "check_circle", warning: "warning", danger: "error", info: "info" } as const;

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  status: Status;
  title?: ReactNode;
  /** Full-width banner under the top bar. */
  banner?: boolean;
  /** Close works without JS: a POST form to this URL. */
  dismissAction?: string;
  dismissLabel?: string;
}
/** In-page message. role="status" for info/success, role="alert" for warning/danger. */
export function Alert({ status, title, banner, dismissAction, dismissLabel = "Đóng thông báo", className, children, ...rest }: AlertProps) {
  return (
    <div className={cx("at-alert", `at-alert--${status}`, banner && "at-alert--banner", className)} role={status === "warning" || status === "danger" ? "alert" : "status"} {...rest}>
      <Icon name={ICON[status]} size={20} />
      <div className="at-alert__body">
        {title != null && <p className="at-alert__title">{title}</p>}
        {children != null && <p className="at-alert__text">{children}</p>}
      </div>
      {dismissAction != null && (
        <form className="at-alert__dismiss" method="post" action={dismissAction}>
          <button className="at-icon-btn at-icon-btn--sm" type="submit" aria-label={dismissLabel}>
            <Icon name="close" size={16} />
          </button>
        </form>
      )}
    </div>
  );
}
export const AlertBody = part("at-alert__body", "div", "AlertBody");
