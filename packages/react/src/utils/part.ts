import { createElement, type ComponentPropsWithoutRef, type ElementType } from "react";
import { cx } from "./cx";

export type PartProps<T extends ElementType> = { as?: ElementType } & ComponentPropsWithoutRef<T>;

/** A component for one AdTRUE class (root or BEM element): renders `tag` (or `as`) with the class merged in. Server-safe. */
export function part<T extends ElementType>(base: string, tag: T, displayName: string) {
  const Part = ({ as, className, ...rest }: PartProps<T>) => createElement(as ?? tag, { className: cx(base, className as string | undefined) || undefined, ...rest });
  Part.displayName = displayName;
  return Part;
}

/** `root--name` classes for every truthy modifier. */
export function mods(root: string, modifiers: Record<string, unknown>): string {
  return Object.entries(modifiers)
    .filter(([, on]) => on)
    .map(([m]) => `${root}--${m}`)
    .join(" ");
}
