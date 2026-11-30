"use client";
import type { HTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface CodeBlockProps extends HTMLAttributes<HTMLDivElement> {
  /** Base id: the <code> gets `<id>-src` (the copy button points at it). */
  id: string;
  code: string;
  /** Label shown in the header ("SQL", "JSON"). */
  lang: string;
  copyLabel?: string;
  codeProps?: HTMLAttributes<HTMLElement>;
}
/** Code in an answer: language label, copy button, horizontal scrolling. */
export function CodeBlock({ id, code, lang, copyLabel = "Chép code", codeProps, className, ...rest }: CodeBlockProps) {
  const ref = useBehavior<HTMLDivElement>();
  return (
    <div ref={ref} className={cx("at-code", className)} {...rest}>
      <div className="at-code__head">
        <span className="at-code__lang">{lang}</span>
        <button className="at-icon-btn at-icon-btn--sm at-code__copy" type="button" aria-label={copyLabel} data-at-copy={`${id}-src`} data-at-js-only="" hidden>
          <Icon name="content_copy" size={16} />
        </button>
      </div>
      <pre className="at-code__body" tabIndex={0} aria-label={`Code ${lang}`}>
        <code id={`${id}-src`} {...codeProps}>{code}</code>
      </pre>
    </div>
  );
}
