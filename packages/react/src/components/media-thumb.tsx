import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export interface MediaThumbProps extends HTMLAttributes<HTMLElement> {
  /** Frame shape. "audio" drops the ratio for an <audio> player. */
  shape?: "square" | "portrait" | "audio";
  /** Processing (transcode) or error: pair it with MediaStatus inside the frame. */
  status?: "processing" | "error";
}
/** Video or image preview (16:9 by default) in a <figure>. */
export function MediaThumb({ shape, status, className, ...rest }: MediaThumbProps) {
  // data-state since 1.22.0; at-media--processing / --error are deprecated (spec 2026-12-16-state-debt-design.md §9).
  return <figure className={cx("at-media", shape && `at-media--${shape}`, className)} data-state={status} {...rest} />;
}
export interface MediaFrameProps extends HTMLAttributes<HTMLElement> {
  /** The original file: the frame becomes a plain link to it. To open Image preview use MediaPreviewFrame. */
  href?: string;
}
/** The 16:9 frame; with href a link to the original. Server-safe. */
export function MediaFrame({ href, className, ...rest }: MediaFrameProps) {
  if (href) return <a className={cx("at-media__frame", className)} href={href} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} />;
  return <div className={cx("at-media__frame", className)} {...rest} />;
}
export const MediaImage = part("at-media__image", "img", "MediaImage");
/** A <video> preview: give it aria-label (alt does not apply). */
export const MediaVideo = part("at-media__image", "video", "MediaVideo");
/** An <audio> player: use it with shape="audio" and give it aria-label. */
export const MediaAudio = part("at-media__image", "audio", "MediaAudio");
export const MediaBadge = part("at-media__badge", "span", "MediaBadge");
export const MediaTitle = part("at-media__title", "figcaption", "MediaTitle");

export interface MediaStatusProps extends HTMLAttributes<HTMLSpanElement> {
  /** Spinner for processing, warning icon for error. Default "processing". */
  status?: "processing" | "error";
  /** Default "Đang transcode" / "Không transcode được". */
  children?: ReactNode;
}
/** The status layer over the frame (role="status"). */
export function MediaStatus({ status = "processing", children, className, ...rest }: MediaStatusProps) {
  return (
    <span className={cx("at-media__status", className)} role="status" {...rest}>
      {status === "error" ? <Icon name="alert-triangle" size={20} /> : <span className="at-spinner" aria-hidden="true" />}
      {children ?? (status === "error" ? "Không transcode được" : "Đang transcode")}
    </span>
  );
}
