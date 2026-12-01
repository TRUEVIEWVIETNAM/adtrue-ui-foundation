import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { Spinner } from "./spinner";

export interface LoadingOverlayProps extends HTMLAttributes<HTMLDivElement> {
  /** Shows the layer and sets aria-busy="true". */
  visible: boolean;
  /** Spinner label. */
  label?: string;
}

/** Dims its content and shows a spinner while `visible` (Mantine LoadingOverlay). */
export function LoadingOverlay({ visible, label = "Đang tải", className, children, ...rest }: LoadingOverlayProps) {
  return (
    <div className={cx("at-loading-overlay", className)} aria-busy={visible ? true : undefined} {...rest}>
      {children}
      <div className="at-loading-overlay__layer">
        <Spinner label={label} />
      </div>
    </div>
  );
}
