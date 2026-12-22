import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** No padding (for a table inside). */
  flush?: boolean;
  /** Stronger elevation (--at-shadow-sm). */
  shadow?: boolean;
  /** Disable the default resting contact shadow (--at-shadow-xs). */
  flat?: boolean;
  /** Danger border, for the danger zone of a settings page (actions that cannot be undone). */
  danger?: boolean;
  /** "a" makes the whole card a link (with href): not underlined, with a hover and focus ring. */
  as?: "section" | "div" | "article" | "a";
  href?: string;
}
/** A surface block with a 1px border, 8px radius and subtle contact shadow. Never filled with colour. */
export function Card({ flush, shadow, flat, danger, as = "section", className, ...rest }: CardProps) {
  const Tag = as as "section";
  return <Tag className={cx("at-card", flush && "at-card--flush", shadow && "at-card--shadow", flat && "at-card--flat", danger && "at-card--danger", className)} {...rest} />;
}
export const CardHeader = part("at-card__header", "header", "CardHeader");
export const CardTitle = part("at-card__title", "h2", "CardTitle");
export const CardActions = part("at-card__actions", "div", "CardActions");
export const CardLink = part("at-card__link", "a", "CardLink");
export const CardBody = part("at-card__body", "div", "CardBody");
export const CardFooter = part("at-card__footer", "footer", "CardFooter");
