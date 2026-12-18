"use client";
import { useCallback, useEffect, useId, useReducer, useRef } from "react";
import { destroy, init, setOpen, setValue } from "@adtrue/js/lib";

export { MediaPreviewFrame, type MediaPreviewFrameProps } from "./media-preview-frame";

export interface ImagePreviewImage {
  /** The original file. */
  src: string;
  alt: string;
  /** Shown under the image (default: alt). */
  caption?: string;
}
export interface ImagePreviewProps {
  images: ImagePreviewImage[];
  /** Controlled open. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Controlled image index (from 0). */
  index?: number;
  onIndexChange?: (index: number) => void;
}

/**
 * Opens the shared image preview dialog from code, on `images` (spec 2026-12-18-components-3d-design.md §2). For thumbnails
 * people click, use MediaPreviewFrame instead.
 */
export function ImagePreview({ images, open, onOpenChange, index, onIndexChange }: ImagePreviewProps) {
  const group = `ip${useId().replace(/:/g, "")}`;
  const box = useRef<HTMLDivElement | null>(null);
  const [rev, bump] = useReducer((x: number) => x + 1, 0);
  const latest = useRef({ onOpenChange, onIndexChange });
  latest.current = { onOpenChange, onIndexChange };
  const links = () => [...(box.current?.querySelectorAll<HTMLAnchorElement>("a[data-at-preview]") ?? [])];
  const ref = useCallback((el: HTMLDivElement | null) => {
    box.current = el;
    if (!el) return;
    const onOpen = (e: Event) => {
      latest.current.onOpenChange?.((e as CustomEvent<{ open: boolean }>).detail.open);
      bump();
    };
    const onChange = (e: Event) => {
      latest.current.onIndexChange?.((e as CustomEvent<{ index: number }>).detail.index);
      bump();
    };
    el.addEventListener("at:openchange", onOpen);
    el.addEventListener("at:change", onChange);
    init(el);
    return () => {
      el.removeEventListener("at:openchange", onOpen);
      el.removeEventListener("at:change", onChange);
      destroy(el);
    };
  }, []);
  useEffect(() => {
    const all = links();
    if (open === undefined || !all.length) return;
    setOpen(all[Math.min(index ?? 0, all.length - 1)], open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, rev]);
  useEffect(() => {
    const first = links()[0];
    if (index !== undefined && first) setValue(first, index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, rev]);
  return (
    <div ref={ref} hidden>
      {images.map((img) => (
        <a key={img.src} href={img.src} data-at-preview={group} aria-label={img.alt} data-at-caption={img.caption ?? img.alt} tabIndex={-1} />
      ))}
    </div>
  );
}
