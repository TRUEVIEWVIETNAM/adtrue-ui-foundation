import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { mods } from "../utils/part";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** Max 720px, for forms. */
  narrow?: boolean;
}

/** Limits content width (max 1440px) and sets side padding. */
export function Container({ narrow, className, ...rest }: ContainerProps) {
  return <div className={cx("at-container", mods("at-container", { narrow }), className)} {...rest} />;
}
