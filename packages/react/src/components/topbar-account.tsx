"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { Avatar } from "./avatar";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledOpen } from "../utils/use-behavior";

export interface TopbarAccountProps extends Omit<HTMLAttributes<HTMLDetailsElement>, "onToggle"> {
  /** Accessible label for the trigger and menu. Default "Tài khoản". */
  label?: string;
  /** Signed-in user's display name. */
  name?: string;
  /** Signed-in user's email address. */
  email?: string;
  /** Initials shown inside the small avatar when no photo src is given. */
  initials?: string;
  /** Photo URL for the avatar. */
  src?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/** End-aligned account menu in the topbar: avatar trigger + user label + actions / sign-out form. */
export function TopbarAccount({
  label = "Tài khoản",
  name,
  email,
  initials,
  src,
  open,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...rest
}: TopbarAccountProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDetailsElement>({ onOpenChange });
  useControlledOpen(node, open, rev);
  const hasHeader = Boolean(name || email);
  return (
    <details ref={ref} className={cx("at-menu at-menu--end", className)} data-at-menu="" open={open ?? defaultOpen} {...rest}>
      <summary className="at-menu__trigger at-topbar__action" aria-haspopup="menu" aria-label={label}>
        {src || initials ? (
          <Avatar size="sm" src={src} aria-hidden="true">
            {initials}
          </Avatar>
        ) : (
          <Icon name="user" size={20} />
        )}
      </summary>
      <div className="at-menu__content" role="menu" aria-label={label}>
        {hasHeader && (
          <p className="at-menu__label">
            {name}
            {name && email && <br />}
            {email}
          </p>
        )}
        {hasHeader && children != null && <hr className="at-menu__separator" />}
        {children}
      </div>
    </details>
  );
}
