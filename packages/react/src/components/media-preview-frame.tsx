"use client";
import type { AnchorHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface MediaPreviewFrameProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** The original file. */
  href: string;
  /** Frames of the same group are shown in turn in Image preview. */
  previewGroup: string;
}
/**
 * The frame of a MediaThumb as a link to the original that opens Image preview (spec 2026-12-18-components-3d-design.md §2).
 * A client component: MediaFrame stays server-safe and is a plain link with href.
 */
export function MediaPreviewFrame({ previewGroup, className, ...rest }: MediaPreviewFrameProps) {
  const ref = useBehavior<HTMLAnchorElement>();
  return <a ref={ref} className={cx("at-media__frame", className)} data-at-preview={previewGroup} {...rest} />;
}
