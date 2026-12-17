import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Opens a new tab: adds target, rel, the external-link icon and a visually hidden "(mở tab mới)". */
  external?: boolean;
  /** Not available: renders without href and with aria-disabled="true". */
  disabled?: boolean;
  /** Muted text colour, for meta lines. */
  dimmed?: boolean;
  /** Always underlined, for a link inside a sentence. */
  inline?: boolean;
  /** Tabler icon before the text. */
  icon?: IconName;
  children?: ReactNode;
}

/** A standalone link (spec 2026-12-17-missing-components-design.md §4.1). */
export function Link({ external, disabled, dimmed, inline, icon, href, className, children, ...rest }: LinkProps) {
  const ext = external && !disabled ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <a
      className={cx("at-link", inline && "at-link--inline", dimmed && "at-link--dimmed", className)}
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      {...ext}
      {...rest}
    >
      {icon && <Icon name={icon} size={16} className="at-link__icon" />}
      {children}
      {external && <Icon name="external-link" size={16} className="at-link__icon" />}
      {external && <span className="at-sr-only">(mở tab mới)</span>}
    </a>
  );
}
