import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { mods } from "../utils/part";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name (aria-label), required. */
  label: string;
  icon: IconName;
  variant?: "secondary";
  size?: "sm" | "md" | "lg";
}

const ICON_SIZE = { sm: 16, md: 20, lg: 24 } as const;

/** A square, icon-only button, transparent by default. */
export function IconButton({ label, icon, variant, size = "md", className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} className={cx("at-icon-btn", mods("at-icon-btn", { [variant ?? ""]: variant, [size]: size !== "md" }), className)} {...rest}>
      <Icon name={icon} size={ICON_SIZE[size]} />
    </button>
  );
}
