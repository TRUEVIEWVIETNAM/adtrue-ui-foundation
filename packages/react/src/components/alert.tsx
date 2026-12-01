import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

type AlertColor = "info" | "primary" | "success" | "warning" | "danger" | "gray";
const ICON = { success: "circle-check", warning: "alert-triangle", danger: "alert-circle", info: "info-circle", primary: "info-circle", gray: "info-circle" } as const;

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Default info. warning / danger are announced at once (role="alert"). */
  color?: AlertColor;
  /** light (default), filled (rare: must stand out), outline. */
  variant?: "light" | "filled" | "outline";
  title?: ReactNode;
  /** Full-width banner under the top bar. */
  banner?: boolean;
  /** Close works without JS: a POST form to this URL. */
  dismissAction?: string;
  dismissLabel?: string;
}
/** In-page message. role="status" for info/success, role="alert" for warning/danger. */
export function Alert({ color = "info", variant, title, banner, dismissAction, dismissLabel = "Đóng thông báo", className, children, ...rest }: AlertProps) {
  return (
    <div className={cx("at-alert", variant && variant !== "light" && `at-alert--${variant}`, `at-alert--${color}`, banner && "at-alert--banner", className)} role={color === "warning" || color === "danger" ? "alert" : "status"} {...rest}>
      <Icon name={ICON[color]} size={20} />
      <div className="at-alert__body">
        {title != null && <p className="at-alert__title">{title}</p>}
        {children != null && <p className="at-alert__text">{children}</p>}
      </div>
      {dismissAction != null && (
        <form className="at-alert__dismiss" method="post" action={dismissAction}>
          <button className="at-icon-btn at-icon-btn--sm" type="submit" aria-label={dismissLabel}>
            <Icon name="x" size={16} />
          </button>
        </form>
      )}
    </div>
  );
}
export const AlertBody = part("at-alert__body", "div", "AlertBody");
