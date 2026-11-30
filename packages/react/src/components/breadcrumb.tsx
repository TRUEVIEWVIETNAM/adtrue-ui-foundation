import type { HTMLAttributes, ReactNode } from "react";
import { part } from "../utils/part";

const Nav = part("at-breadcrumb", "nav", "Breadcrumb");
export const BreadcrumbList = part("at-breadcrumb__list", "ol", "BreadcrumbList");
export const BreadcrumbItem = part("at-breadcrumb__item", "li", "BreadcrumbItem");
export const BreadcrumbLink = part("at-breadcrumb__link", "a", "BreadcrumbLink");
const Current = part("at-breadcrumb__current", "span", "BreadcrumbCurrent");

/** The last item: marked aria-current="page". */
export function BreadcrumbCurrent(props: HTMLAttributes<HTMLSpanElement>) {
  return <Current aria-current="page" {...props} />;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** Accessible name of the nav (required). */
  "aria-label": string;
  /** Shortcut: items with href become links, the last one is the current page. Or compose children. */
  items?: { label: ReactNode; href?: string }[];
}

/** Shows where the current page sits; on phones only the nearest parent remains. */
export function Breadcrumb({ items, children, className, ...rest }: BreadcrumbProps) {
  return (
    <Nav className={className} {...rest}>
      {items ? (
        <BreadcrumbList>
          {items.map((it, i) => (
            <BreadcrumbItem key={i}>
              {i === items.length - 1 ? <BreadcrumbCurrent>{it.label}</BreadcrumbCurrent> : <BreadcrumbLink href={it.href}>{it.label}</BreadcrumbLink>}
            </BreadcrumbItem>
          ))}
        </BreadcrumbList>
      ) : (
        children
      )}
    </Nav>
  );
}
