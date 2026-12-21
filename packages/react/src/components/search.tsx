"use client";
import type { FormHTMLAttributes, InputHTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface SearchProps extends Omit<FormHTMLAttributes<HTMLFormElement>, "role"> {
  /** Name of the search landmark and the input. */
  label: string;
  /** Accessible name of the clear button. */
  clearLabel?: string;
  inputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, "type">;
  /** Busy: aria-busy="true" shows a spinner in place of the clear button while results load. */
  loading?: boolean;
}

/** Search field with an icon and a clear button (JS). */
export function Search({ label, clearLabel = "Xoá tìm kiếm", inputProps, loading, className, ...rest }: SearchProps) {
  const ref = useBehavior<HTMLFormElement>();
  return (
    <form ref={ref} className={cx("at-search", className)} role="search" aria-label={label} data-at-search="" aria-busy={loading ? true : undefined} {...rest}>
      <Icon name="search" size={16} />
      <input className="at-search__input" type="search" aria-label={label} {...inputProps} />
      <button className="at-search__clear" type="button" aria-label={clearLabel} data-at-js-only="" hidden>
        <Icon name="x" size={16} />
      </button>
    </form>
  );
}
