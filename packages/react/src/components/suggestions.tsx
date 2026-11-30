import type { ButtonHTMLAttributes, HTMLAttributes } from "react";
import { cx } from "../utils/cx";

/** Row of quick prompts. Give it aria-label ("Gợi ý câu hỏi"). */
export function Suggestions({ className, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cx("at-suggestions", className)} {...rest} />;
}
/** One prompt chip (a button inside an <li>). */
export function Suggestion({ className, type = "button", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <li>
      <button className={cx("at-suggestions__item", className)} type={type} {...rest} />
    </li>
  );
}
