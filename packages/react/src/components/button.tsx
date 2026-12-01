import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { cx } from "../utils/cx";
import { toneClasses } from "../utils/tone";
import { Slot } from "../utils/slot";

/** Variant axis (Mantine-style). "default" = surface with an input border (no modifier). */
export type ButtonVariant = "default" | "filled" | "light" | "outline" | "subtle";
/** Color axis shared by Button, IconButton, Badge, Alert, ThemeIcon, Chip, Notification, Indicator. */
export type ToneColor = "primary" | "success" | "warning" | "danger" | "info" | "gray";
export type ControlSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  /** default (no modifier: surface + input border), filled, light, outline, subtle. */
  variant?: "default" | "filled" | "light" | "outline" | "subtle";
  /** Color of the filled / light / outline / subtle variants (default primary; ignored by "default"). A color without a variant renders filled. */
  color?: "primary" | "success" | "warning" | "danger" | "info" | "gray";
  /** xs–xl: 28 / 32 / 36 / 44 / 52px. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Full width. */
  block?: boolean;
  /** Working: aria-busy + spinner, clicks ignored; the label stays and is announced politely. */
  loading?: boolean;
  /** Leading icon (e.g. <Icon name="plus" size={16} />); the label is wrapped in at-btn__label. */
  icon?: ReactNode;
  /** Render on your own element (e.g. a link) instead of <button>. */
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** Buttons: variant (default, filled, light, outline, subtle) × color × five sizes. One filled primary per view. */
export function Button({ variant, color, size, block, loading, icon, asChild, className, children, type = "button", onClick, ...rest }: ButtonProps) {
  // A color alone means filled (a color modifier without a variant would render a plain button).
  const tone = variant ?? (color ? "filled" : undefined);
  const props = {
    className: cx("at-btn", toneClasses("at-btn", tone === "default" ? undefined : tone, color && color !== "primary" ? color : undefined, size), block && "at-btn--block", className),
    ...(loading ? { "aria-busy": true as const, "aria-live": "polite" as const } : {}),
    ...rest,
    // While loading, activation (mouse, Enter, Space) does nothing, including form submission.
    onClick: loading ? (e: MouseEvent<HTMLButtonElement>) => e.preventDefault() : onClick,
  };
  const body = (content: ReactNode) => (icon ? <>{icon}<span className="at-btn__label">{content}</span></> : content);
  if (asChild) return <Slot {...props} wrap={icon ? body : undefined}>{children}</Slot>;
  return (
    <button type={type} {...props}>
      {body(children)}
    </button>
  );
}
