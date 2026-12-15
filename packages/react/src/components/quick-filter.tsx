"use client";
import type { ButtonHTMLAttributes, AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { renderIcon, type IconSource } from "../utils/icon";
import { useBehavior } from "../utils/use-behavior";

export interface QuickFilterProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  /** Accessible name of the row ("Loại sự cố"). */
  label: string;
  /** nav: every item is a link (a query of the page). group: buttons that filter in place (aria-pressed). Default nav. */
  as?: "nav" | "group";
  /** 32px items instead of 36px. */
  size?: "sm";
  /** Below 768px: one swipeable row instead of wrapping; the selected item is scrolled into view. */
  scroll?: boolean;
  /** Button form: the newly pressed item's value (data-value), from @adtrue/js at:change. */
  onChange?: (value: string) => void;
}
/** One filter of a list at a time, each item with its count. Wraps; never a grey scrollbar. */
export function QuickFilter({ label, as = "nav", size, scroll, onChange, className, children, ...rest }: QuickFilterProps) {
  const ref = useBehavior<HTMLElement>({ onChange: onChange as ((v: unknown) => void) | undefined });
  const cls = cx("at-quick-filter", size && `at-quick-filter--${size}`, scroll && "at-quick-filter--scroll", className);
  const list = <div className="at-quick-filter__list">{children}</div>;
  return as === "group" ? (
    <div ref={ref} className={cls} role="group" aria-label={label} data-at-quick-filter="" {...rest}>
      {list}
    </div>
  ) : (
    <nav ref={ref} className={cls} aria-label={label} data-at-quick-filter="" {...rest}>
      {list}
    </nav>
  );
}

type ItemOwn = {
  /** Selected (links): aria-current="page". */
  current?: boolean;
  /** Selected (buttons): aria-pressed="true". */
  pressed?: boolean;
  /** Button form: the value at:change reports (data-value). */
  value?: string;
  count?: ReactNode;
  /** Unit read after the count by screen readers ("sự cố"). */
  countLabel?: string;
  /** Problem item with a count above 0: light red / amber count. */
  tone?: "danger" | "warning";
  /** Count is 0: dashed, quieter, still clickable. */
  empty?: boolean;
  icon?: IconSource;
  children?: ReactNode;
};
export type QuickFilterItemProps = ItemOwn &
  ((Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & { href: string }) | (Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "value"> & { href?: undefined }));

function Count({ count, countLabel }: { count: ReactNode; countLabel?: string }) {
  return (
    <span className="at-quick-filter__count">
      {count}
      {countLabel && <span className="at-sr-only"> {countLabel}</span>}
    </span>
  );
}

/** One item: a link when href is given, otherwise a toggle button. */
export function QuickFilterItem({ current, pressed, value, count, countLabel, tone, empty, icon, className, children, ...rest }: QuickFilterItemProps) {
  const cls = cx("at-quick-filter__item", tone && `at-quick-filter__item--${tone}`, empty && "at-quick-filter__item--empty", className);
  const body = (
    <>
      {renderIcon(icon, 16)}
      {children}
      {count != null && <Count count={count} countLabel={countLabel} />}
    </>
  );
  if ("href" in rest && rest.href !== undefined) {
    return (
      <a className={cls} aria-current={current ? "page" : undefined} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {body}
      </a>
    );
  }
  return (
    <button className={cls} type="button" aria-pressed={pressed ? "true" : "false"} data-value={value} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {body}
    </button>
  );
}

export interface QuickFilterMoreProps extends HTMLAttributes<HTMLDetailsElement> {
  /** Trigger text ("Thêm"). */
  label: ReactNode;
  /** Accessible name of the menu ("Loại sự cố khác"). */
  menuLabel: string;
  count?: ReactNode;
}
/** Rarely used or empty filters gathered in a menu; children are MenuItem links (current one with aria-current). */
export function QuickFilterMore({ label, menuLabel, count, className, children, ...rest }: QuickFilterMoreProps) {
  const ref = useBehavior<HTMLDetailsElement>();
  return (
    <details ref={ref} className={cx("at-menu at-quick-filter__more", className)} data-at-menu="" {...rest}>
      <summary className="at-menu__trigger at-quick-filter__item" aria-haspopup="menu">
        {label}
        {count != null && <Count count={count} />}
      </summary>
      <div className="at-menu__content" role="menu" aria-label={menuLabel}>
        {children}
      </div>
    </details>
  );
}
