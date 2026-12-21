"use client";
import { useId, type CSSProperties, type HTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /** Element to render (default span). */
  as?: "span" | "p" | "div" | "strong";
  /** One line, cut with "…"; the full text shows as a tooltip (title) while cut. */
  truncate?: boolean;
  /** Clamp to this many lines, cut with "…". */
  lines?: number;
  tone?: "dimmed" | "danger" | "success" | "warning";
  size?: "xs" | "sm" | "lg";
  /** Monospace with tabular figures, for codes and keys. */
  mono?: boolean;
  /** Adds a copy button after the text. */
  copyable?: boolean;
  /** Accessible name of the copy button, e.g. "Chép stream key". */
  copyLabel?: string;
}

/** Short text: cut, clamped, toned or copied (spec 2026-12-17-missing-components-design.md §4.2). */
export function Text({ as: Tag = "span", truncate, lines, tone, size, mono, copyable, copyLabel = "Chép", id, className, style, children, ...rest }: TextProps) {
  const ref = useBehavior<HTMLElement>();
  const auto = useId();
  const textId = id ?? (copyable ? `at-text-${auto.replace(/:/g, "")}` : undefined);
  const cut = truncate || lines != null;
  const text = (
    <Tag
      ref={copyable ? undefined : ref}
      className={cx("at-text", truncate && "at-text--truncate", lines != null && "at-text--clamp", mono && "at-text--mono", tone && `at-text--${tone}`, size && `at-text--${size}`, className)}
      id={textId}
      style={lines != null ? ({ ...style, "--at-lines": lines } as CSSProperties) : style}
      data-at-text={cut ? "" : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
  if (!copyable) return text;
  return (
    <span ref={ref} className="at-text__wrap">
      {text}
      <button className="at-icon-btn at-icon-btn--sm at-text__copy" type="button" aria-label={copyLabel} data-at-copy={textId} data-at-js-only="" hidden>
        <Icon name="copy" size={16} />
      </button>
    </span>
  );
}
