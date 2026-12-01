import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  size?: "sm" | "md" | "lg";
}

/** A keyboard key (Mantine Kbd). */
export function Kbd({ size, className, ...rest }: KbdProps) {
  return <kbd className={cx("at-kbd", size && size !== "md" && `at-kbd--${size}`, className)} {...rest} />;
}
