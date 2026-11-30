import type { AnchorHTMLAttributes, HTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export const PaginationList = part("at-pagination__list", "ol", "PaginationList");
export const PaginationSummary = part("at-pagination__summary", "span", "PaginationSummary");

export function PaginationPage({ current, className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { current?: boolean }) {
  return (
    <li>
      <a className={cx("at-pagination__page", className)} aria-current={current ? "page" : undefined} {...rest} />
    </li>
  );
}
export function PaginationEllipsis() {
  return (
    <li>
      <span className="at-pagination__ellipsis" aria-hidden="true">…</span>
    </li>
  );
}
export function PaginationPrev({ label, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { label: string }) {
  return (
    <a className="at-pagination__prev" aria-label={label} {...rest}>
      <Icon name="chevron_left" size={16} />
    </a>
  );
}
export function PaginationNext({ label, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { label: string }) {
  return (
    <a className="at-pagination__next" aria-label={label} {...rest}>
      <Icon name="chevron_right" size={16} />
    </a>
  );
}

/** Pages shown for `page` of `count`: 1, …, page, page+1, …, last (no duplicates, ellipsis only for gaps). */
export function paginationItems(page: number, count: number): (number | "…")[] {
  const pages = [...new Set([1, page, Math.min(page + 1, count), count])].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - (pages[i - 1] as number) > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  "aria-label": string;
  /** Auto mode: current page and page count (or compose the parts yourself). */
  page?: number;
  count?: number;
  hrefFor?: (page: number) => string;
  labels?: { prev: string; next: string; summary: (page: number, count: number) => string };
}
/** Page through a server-paged list; on phones only “Trang 3 / 12” and two buttons. */
export function Pagination({ page, count, hrefFor = (p) => `?page=${p}`, labels, className, children, ...rest }: PaginationProps) {
  const auto = page != null && count != null;
  const l = labels ?? { prev: "Trang trước", next: "Trang sau", summary: (p: number, c: number) => `Trang ${p} / ${c}` };
  return (
    <nav className={cx("at-pagination", className)} {...rest}>
      {auto ? (
        <>
          <PaginationPrev href={hrefFor(Math.max(1, page - 1))} label={l.prev} />
          <PaginationList>
            {paginationItems(page, count).map((p, i) => (p === "…" ? <PaginationEllipsis key={`e${i}`} /> : <PaginationPage key={p} href={hrefFor(p)} current={p === page}>{p}</PaginationPage>))}
          </PaginationList>
          <PaginationSummary>{l.summary(page, count)}</PaginationSummary>
          <PaginationNext href={hrefFor(Math.min(count, page + 1))} label={l.next} />
        </>
      ) : (
        children
      )}
    </nav>
  );
}
