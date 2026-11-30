import type { IconName } from "./names";

export type { IconName } from "./names";
export { iconNames } from "./names";

/** Default location of the sprite when @adtrue/css dist is served at /adtrue-ui/. */
export const DEFAULT_SPRITE_URL = "/adtrue-ui/icons/sprite.svg";

export interface IconProps {
  name: IconName;
  size?: 16 | 20 | 24;
  /** Accessible name. Omit for decorative icons (they are hidden from assistive tech). */
  label?: string;
  className?: string;
  /** Sprite URL; override when the dist is served elsewhere. */
  sprite?: string;
}

/** Material Symbols icon from the AdTRUE sprite. Server-component safe (no hooks, no context). */
export function Icon({ name, size = 20, label, className, sprite = DEFAULT_SPRITE_URL }: IconProps) {
  return (
    <svg
      className={className ? `at-icon ${className}` : "at-icon"}
      width={size}
      height={size}
      aria-hidden={label ? undefined : "true"}
      role={label ? "img" : undefined}
      aria-label={label}
      focusable="false"
    >
      <use href={`${sprite}#at-icon-${name}`} />
    </svg>
  );
}
