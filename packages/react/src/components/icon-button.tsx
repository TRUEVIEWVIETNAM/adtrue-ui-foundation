import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { toneClasses } from "../utils/tone";
import type { ControlSize, ToneColor } from "./button";

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  /** Accessible name (aria-label), required. */
  label: string;
  icon: IconName;
  /** None: transparent with a muted icon. */
  variant?: "default" | "filled" | "light" | "outline" | "subtle";
  /** A color without a variant renders filled. */
  color?: ToneColor;
  size?: ControlSize;
}

const ICON_SIZE = { xs: 16, sm: 16, md: 20, lg: 24, xl: 24 } as const;

/** A square, icon-only button, transparent by default. */
export function IconButton({ label, icon, variant, color, size = "md", className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} className={cx("at-icon-btn", toneClasses("at-icon-btn", variant ?? (color ? "filled" : undefined), color && color !== "primary" ? color : undefined, size), className)} {...rest}>
      <Icon name={icon} size={ICON_SIZE[size]} />
    </button>
  );
}
