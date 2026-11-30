import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface ConversationListProps extends HTMLAttributes<HTMLElement> {
  label?: string;
}
/** Past assistant conversations (a nav landmark). */
export function ConversationList({ label = "Lịch sử hội thoại", className, children, ...rest }: ConversationListProps) {
  return (
    <nav className={cx("at-conversations", className)} aria-label={label} {...rest}>
      <ul className="at-conversations__list">{children}</ul>
    </nav>
  );
}

export interface ConversationItemProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "title"> {
  title: string;
  time: ReactNode;
  current?: boolean;
  deleteLabel?: string;
  /** Rendered on the delete button (e.g. formAction, onClick). */
  deleteProps?: HTMLAttributes<HTMLButtonElement>;
  titleProps?: HTMLAttributes<HTMLSpanElement>;
}
export function ConversationItem({ title, time, current, deleteLabel, deleteProps, titleProps, className, ...rest }: ConversationItemProps) {
  return (
    <li className="at-conversations__item">
      <a className={cx("at-conversations__link", className)} aria-current={current ? "page" : undefined} {...rest}>
        <span className="at-conversations__title" {...titleProps}>{title}</span>
        <span className="at-conversations__time">{time}</span>
      </a>
      <button className="at-icon-btn at-icon-btn--sm at-conversations__delete" type="button" aria-label={deleteLabel ?? `Xoá hội thoại ${title}`} {...deleteProps}>
        <Icon name="delete" size={16} />
      </button>
    </li>
  );
}
