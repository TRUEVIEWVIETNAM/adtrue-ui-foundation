import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export interface MediaThumbProps extends HTMLAttributes<HTMLElement> {
  shape?: "square" | "portrait";
}
/** Video or image preview (16:9 by default) in a <figure>. */
export function MediaThumb({ shape, className, ...rest }: MediaThumbProps) {
  return <figure className={cx("at-media", shape && `at-media--${shape}`, className)} {...rest} />;
}
export const MediaFrame = part("at-media__frame", "div", "MediaFrame");
export const MediaImage = part("at-media__image", "img", "MediaImage");
export const MediaBadge = part("at-media__badge", "span", "MediaBadge");
export const MediaTitle = part("at-media__title", "figcaption", "MediaTitle");
