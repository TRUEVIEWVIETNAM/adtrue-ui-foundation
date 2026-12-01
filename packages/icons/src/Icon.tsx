import type { IconName } from "./names";

export type { IconName } from "./names";
export { iconNames } from "./names";

/**
 * Where @adtrue/css dist is served. Defaults to /adtrue-ui; set the build-time env ADTRUE_UI_BASE
 * (e.g. Next.js `env` in next.config, Vite `define`) when it lives elsewhere, such as under a basePath.
 */
export const ADTRUE_UI_BASE: string = readBase() || "/adtrue-ui";

function readBase(): string | undefined {
  // A bare `process.env.ADTRUE_UI_BASE` is what bundlers replace; without a define and without `process` it throws.
  try {
    return process.env.ADTRUE_UI_BASE;
  } catch {
    return undefined;
  }
}

/** Default location of the sprite. */
export const DEFAULT_SPRITE_URL = `${ADTRUE_UI_BASE}/icons/sprite.svg`;

export interface IconProps {
  name: IconName;
  /** 16–24 inline; 40 for empty states. */
  size?: 16 | 20 | 24 | 40;
  /** Accessible name. Omit for decorative icons (they are hidden from assistive tech). */
  label?: string;
  className?: string;
  /** Sprite URL; override when the dist is served elsewhere. */
  sprite?: string;
}

/** Tabler Icons outline glyph from the AdTRUE sprite. Server-component safe (no hooks, no context). */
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
