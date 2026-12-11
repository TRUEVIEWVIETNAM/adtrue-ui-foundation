import type { AnchorHTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface SkipLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Id of the main area, with "#". */
  href?: string;
}
/** First link of the page, shown on keyboard focus: jumps to the main content. AppShell prints one already. */
export function SkipLink({ href = "#content", className, children = "Bỏ qua tới nội dung", ...rest }: SkipLinkProps) {
  return (
    <a className={cx("at-skip-link", className)} href={href} {...rest}>
      {children}
    </a>
  );
}
