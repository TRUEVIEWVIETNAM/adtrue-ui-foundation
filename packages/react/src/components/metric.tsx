import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

export interface MetricProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: ReactNode;
  value: ReactNode;
  /** Printed after the value, muted ("/ 43"). */
  total?: ReactNode;
  /** Change line under the value ("+8% so với hôm qua"); say the direction in words or a sign, not only in colour. */
  delta?: ReactNode;
  /** A neutral note under the value ("0% · 1.472 mất kết nối"): no direction, no colour. */
  hint?: ReactNode;
  /** Colours the delta: up = success, down = danger. */
  trend?: "up" | "down";
  /** 40px value (--at-font-size-display) instead of 24px. */
  display?: boolean;
}

/** One large figure with its label, inside a card body. Draws no frame of its own; a row of figures is StatStrip. */
export function Metric({ label, value, total, delta, hint, trend, display, className, ...rest }: MetricProps) {
  return (
    <div className={cx("at-metric", display && "at-metric--display", className)} {...rest}>
      <p className="at-metric__label">{label}</p>
      <p className="at-metric__value">
        {value}
        {total != null && (
          <>
            {" "}
            <span className="at-metric__total">{total}</span>
          </>
        )}
      </p>
      {delta != null && <p className={cx("at-metric__delta", trend && `at-metric__delta--${trend}`)}>{delta}</p>}
      {hint != null && <p className="at-metric__hint">{hint}</p>}
    </div>
  );
}
