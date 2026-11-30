import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { cx } from "./cx";

/** Render props onto the single child element instead of a wrapper (asChild). Merges className. */
export function Slot({ children, className, wrap, ...props }: { children?: ReactNode; className?: string; wrap?: (content: ReactNode) => ReactNode } & Record<string, unknown>) {
  if (!isValidElement(children)) return null;
  const child = children as ReactElement<{ className?: string; children?: ReactNode }>;
  const merged = { ...props, ...child.props, className: cx(className, child.props.className) || undefined };
  // `wrap` puts the component's own structure (icon, label span, count) around the child's content.
  return wrap ? cloneElement(child, merged, wrap(child.props.children)) : cloneElement(child, merged);
}
