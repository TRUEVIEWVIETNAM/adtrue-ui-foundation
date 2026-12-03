"use client";
import { renderIcon, type IconSource } from "../utils/icon";
import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import type { ToneColor } from "./button";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";
import { Spinner } from "./spinner";
import { ThemeIcon } from "./theme-icon";

export interface NotificationProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  color?: ToneColor;
  /** Icon in a light round square; without icon (and not loading) an accent bar shows. */
  /** Sprite name, or an icon element. */
  icon?: IconSource;
  /** Spinner instead of the icon. */
  loading?: boolean;
  withCloseButton?: boolean;
  closeLabel?: string;
  onClose?: () => void;
}

/** Notice card with icon, title, text and an optional close button (Mantine Notification). Danger uses role="alert". */
export function Notification({ title, color, icon, loading, withCloseButton, closeLabel = "Đóng", onClose, className, children, ...rest }: NotificationProps) {
  const ref = useBehavior<HTMLDivElement>({ onOpenChange: (open) => !open && onClose?.() });
  return (
    <div ref={ref} className={cx("at-notification", color && `at-notification--${color}`, className)} role={color === "danger" ? "alert" : "status"} data-at-notification={withCloseButton ? "" : undefined} {...rest}>
      {loading ? <Spinner /> : icon && <ThemeIcon icon={icon} variant="light" color={color ?? "primary"} radius="full" />}
      <div className="at-notification__body">
        <p className="at-notification__title">{title}</p>
        {children != null && <p className="at-notification__text">{children}</p>}
      </div>
      {withCloseButton && (
        <button className="at-notification__close" type="button" aria-label={closeLabel} data-at-js-only="" hidden>
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
}
