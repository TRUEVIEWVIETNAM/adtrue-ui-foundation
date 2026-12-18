import type { HTMLAttributes, ReactNode } from "react";
import type { IconSource } from "../utils/icon";
import { renderIcon } from "../utils/icon";
import { cx } from "../utils/cx";

export interface ResultProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  color?: "success" | "danger" | "warning" | "info";
  /** Shows a spinner in the icon slot and role="status"; no colour. */
  processing?: boolean;
  icon?: IconSource;
  /** HTTP error code (403, 404, 500): shown big instead of the icon; the result becomes the error page. */
  code?: string | number;
  title: ReactNode;
  /** h1 when the result is the whole page (default), h2 / h3 inside a card. */
  titleAs?: "h1" | "h2" | "h3";
  /** Id of the title, e.g. for aria-labelledby on the section. */
  titleId?: string;
  /** Links or buttons: the next step. */
  actions?: ReactNode;
  /** Extra content under the actions, e.g. the list of skipped rows. */
  extra?: ReactNode;
  /** Root element (default section). */
  as?: "section" | "div";
}

/** The end of a flow (spec 2026-12-17-missing-components-design.md §4.6). Children are the text under the title. */
export function Result({ color, processing, icon, code, title, titleAs: H = "h1", titleId, actions, extra, as: Tag = "section", className, children, ...rest }: ResultProps) {
  return (
    <Tag className={cx("at-result", !processing && color && `at-result--${color}`, className)} role={processing ? "status" : undefined} {...rest}>
      {code != null ? (
        <p className="at-result__code">{code}</p>
      ) : processing ? (
        <span className="at-result__icon" aria-hidden="true"><span className="at-spinner at-spinner--lg" aria-hidden="true" /></span>
      ) : icon != null && (
        <span className="at-result__icon" aria-hidden="true">{renderIcon(icon, 40)}</span>
      )}
      <H className="at-result__title" id={titleId}>{title}</H>
      {children != null && <p className="at-result__text">{children}</p>}
      {actions != null && <div className="at-result__actions">{actions}</div>}
      {extra != null && <div className="at-result__extra">{extra}</div>}
    </Tag>
  );
}
