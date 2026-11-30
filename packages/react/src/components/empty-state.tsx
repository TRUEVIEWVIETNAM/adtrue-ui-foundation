import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}
/** Shown when there is no data yet, with the next action. */
export function EmptyState({ icon, title, description, actions, className, ...rest }: EmptyStateProps) {
  return (
    <div className={cx("at-empty", className)} {...rest}>
      {icon}
      <p className="at-empty__title">{title}</p>
      {description != null && <p className="at-empty__text">{description}</p>}
      {actions != null && <div className="at-empty__actions">{actions}</div>}
    </div>
  );
}
