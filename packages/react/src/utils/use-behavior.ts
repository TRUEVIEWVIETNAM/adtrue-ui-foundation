"use client";
import { useCallback, useEffect, useReducer, useRef, type RefCallback } from "react";
import { destroy, init, setOpen, setValue } from "@adtrue/js/lib";

export interface BehaviorHandlers {
  /** `at:change` from @adtrue/js (value differs per component). */
  onChange?: (value: unknown) => void;
  /** `at:openchange` from @adtrue/js. */
  onOpenChange?: (open: boolean) => void;
  /** `at:sort` from the table behavior in external-sort mode. */
  onSort?: (sort: { column: string; direction: "ascending" | "descending" }) => void;
  /** `at:submit` from the composer behavior. Given: the event is cancelled (handled), so the form does not post natively. */
  onSubmit?: (value: string) => void;
  /** `at:stop` from the composer behavior. */
  onStop?: () => void;
  /** `at:apply` from the preset behavior: the values a button just put in the form. */
  onApply?: (values: Record<string, string | string[]>) => void;
  /** `at:expand` from the table behavior: a row's detail opened or closed. */
  onExpand?: (detail: { row: string; expanded: boolean }) => void;
  /** `at:columnschange` from the table behavior: hidden columns and dragged widths. */
  onColumnsChange?: (detail: { hidden: string[]; widths: Record<string, number> }) => void;
}

/**
 * Attach @adtrue/js behaviors to the element (init on mount, destroy on unmount) and forward
 * its at:change / at:openchange events. Safe under StrictMode: behaviors adopt React-rendered markup.
 */
export function useBehavior<T extends HTMLElement>(handlers: BehaviorHandlers = {}): RefCallback<T> {
  const latest = useRef(handlers);
  latest.current = handlers;
  return useCallback((el: T | null) => {
    if (!el) return;
    const onChange = (e: Event) => {
      // Events bubble: only this component's own root counts, not nested components.
      if (e.target === el) latest.current.onChange?.((e as CustomEvent<{ value: unknown }>).detail.value);
    };
    const onOpen = (e: Event) => {
      if (e.target === el) latest.current.onOpenChange?.((e as CustomEvent<{ open: boolean }>).detail.open);
    };
    const onSort = (e: Event) => {
      if (e.target === el) latest.current.onSort?.((e as CustomEvent<{ column: string; direction: "ascending" | "descending" }>).detail);
    };
    el.addEventListener("at:change", onChange);
    el.addEventListener("at:openchange", onOpen);
    const onSubmit = (e: Event) => {
      if (e.target !== el || !latest.current.onSubmit) return;
      e.preventDefault();
      latest.current.onSubmit((e as CustomEvent<{ value: string }>).detail.value);
    };
    const onStop = (e: Event) => {
      if (e.target === el) latest.current.onStop?.();
    };
    const onApply = (e: Event) => {
      if (e.target === el) latest.current.onApply?.((e as CustomEvent<{ values: Record<string, string | string[]> }>).detail.values);
    };
    const onExpand = (e: Event) => {
      if (e.target === el) latest.current.onExpand?.((e as CustomEvent<{ row: string; expanded: boolean }>).detail);
    };
    const onColumns = (e: Event) => {
      if (e.target === el) latest.current.onColumnsChange?.((e as CustomEvent<{ hidden: string[]; widths: Record<string, number> }>).detail);
    };
    el.addEventListener("at:expand", onExpand);
    el.addEventListener("at:columnschange", onColumns);
    el.addEventListener("at:apply", onApply);
    el.addEventListener("at:sort", onSort);
    el.addEventListener("at:submit", onSubmit);
    el.addEventListener("at:stop", onStop);
    init(el);
    return () => {
      el.removeEventListener("at:change", onChange);
      el.removeEventListener("at:openchange", onOpen);
      el.removeEventListener("at:apply", onApply);
      el.removeEventListener("at:expand", onExpand);
      el.removeEventListener("at:columnschange", onColumns);
      el.removeEventListener("at:sort", onSort);
      el.removeEventListener("at:submit", onSubmit);
      el.removeEventListener("at:stop", onStop);
      destroy(el);
    };
  }, []);
}

/**
 * Like useBehavior, but also returns the element and a revision counter that bumps on every
 * at:change / at:openchange — used to re-apply controlled props after the user changes the DOM.
 */
export function useBehaviorNode<T extends HTMLElement>(handlers: BehaviorHandlers = {}): {
  ref: (el: T | null) => void | (() => void);
  node: { current: T | null };
  rev: number;
} {
  const node = useRef<T | null>(null);
  const [rev, bump] = useReducer((x: number) => x + 1, 0);
  const behaviorRef = useBehavior<T>({
    onChange: (v) => {
      handlers.onChange?.(v);
      bump();
    },
    onOpenChange: (o) => {
      handlers.onOpenChange?.(o);
      bump();
    },
  });
  const ref = useCallback(
    (el: T | null) => {
      node.current = el;
      return behaviorRef(el);
    },
    [behaviorRef],
  );
  return { ref, node, rev };
}

/** Controlled `open`: push it into the DOM whenever it (or the user-driven revision) changes. */
export function useControlledOpen(node: { current: HTMLElement | null }, open: boolean | undefined, rev: number): void {
  useEffect(() => {
    if (open !== undefined && node.current) setOpen(node.current, open);
  }, [open, rev, node]);
}

/** Controlled `value`: push it into the DOM whenever it (or the user-driven revision) changes. */
export function useControlledValue(node: { current: HTMLElement | null }, value: unknown, rev: number): void {
  const key = JSON.stringify(value);
  useEffect(() => {
    if (value !== undefined && node.current) setValue(node.current, value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, rev, node]);
}
