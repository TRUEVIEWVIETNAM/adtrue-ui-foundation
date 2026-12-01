import type { HTMLAttributes } from "react";
import { Icon, type IconName } from "@adtrue/icons";
import type { ToneColor } from "./button";
import { cx } from "../utils/cx";
import { toneClasses } from "../utils/tone";

export interface ThemeIconProps extends HTMLAttributes<HTMLSpanElement> {
  icon: IconName;
  /** filled (default), light, outline. */
  variant?: "filled" | "light" | "outline";
  color?: ToneColor;
  /** sm / md / lg: 28 / 36 / 44px. */
  size?: "sm" | "md" | "lg";
  radius?: "md" | "full";
}

const ICON = { sm: 16, md: 20, lg: 24 } as const;

/** Decorative icon in a tinted square (Mantine ThemeIcon); the text next to it carries the meaning. */
export function ThemeIcon({ icon, variant, color, size = "md", radius = "md", className, ...rest }: ThemeIconProps) {
  return (
    <span className={cx("at-theme-icon", toneClasses("at-theme-icon", variant === "filled" ? undefined : variant, color, size), radius === "full" && "at-theme-icon--round", className)} aria-hidden="true" {...rest}>
      <Icon name={icon} size={ICON[size]} />
    </span>
  );
}
