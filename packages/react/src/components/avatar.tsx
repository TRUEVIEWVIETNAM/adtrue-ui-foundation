import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { mods, part } from "../utils/part";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Person's name: the accessible name of an initials avatar. */
  name?: string;
  src?: string;
  /** Alt text of the image (defaults to name). */
  alt?: string;
  size?: "sm" | "md" | "lg";
}
/** A user's photo or initials (children). */
export function Avatar({ name, src, alt, size, className, children, ...rest }: AvatarProps) {
  const cls = cx("at-avatar", mods("at-avatar", { [size ?? ""]: size && size !== "md" }), className);
  if (src) {
    return (
      <span className={cls} {...rest}>
        <img className="at-avatar__image" src={src} alt={alt ?? name ?? ""} />
      </span>
    );
  }
  const hidden = rest["aria-hidden"] === true || rest["aria-hidden"] === "true";
  return (
    <span className={cls} role={hidden ? undefined : "img"} aria-label={name} {...rest}>
      {children}
    </span>
  );
}
export const AvatarGroup = part("at-avatar-group", "span", "AvatarGroup");
