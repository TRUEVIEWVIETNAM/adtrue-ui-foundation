import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { cx } from "../utils/cx";
import { mods } from "../utils/part";
import { Slot } from "../utils/slot";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  /** Full width. */
  block?: boolean;
  /** Working: aria-busy + spinner, clicks ignored; the label stays and is announced politely. */
  loading?: boolean;
  /** Leading icon (e.g. <Icon name="add" size={16} />); the label is wrapped in at-btn__label. */
  icon?: ReactNode;
  /** Render on your own element (e.g. a link) instead of <button>. */
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** Buttons in primary, secondary, ghost and danger variants, three sizes. One primary per view. */
export function Button({ variant, size, block, loading, icon, asChild, className, children, type = "button", onClick, ...rest }: ButtonProps) {
  const props = {
    className: cx("at-btn", mods("at-btn", { [variant ?? ""]: variant, [size ?? ""]: size && size !== "md", block }), className),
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
