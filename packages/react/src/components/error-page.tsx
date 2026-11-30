import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

export interface ErrorPageProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  code: 403 | 404 | 500 | number;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Id of the h1 (default `err-<code>`). */
  titleId?: string;
}
/** 403, 404 and 500 pages with a clear way out. The title is the page's h1. */
export function ErrorPage({ code, title, description, actions, titleId = `err-${code}`, className, ...rest }: ErrorPageProps) {
  return (
    <section className={cx("at-error-page", className)} aria-labelledby={titleId} {...rest}>
      <p className="at-error-page__code">{code}</p>
      <h1 className="at-error-page__title" id={titleId}>{title}</h1>
      {description != null && <p className="at-error-page__text">{description}</p>}
      {actions != null && <div className="at-error-page__actions">{actions}</div>}
    </section>
  );
}
