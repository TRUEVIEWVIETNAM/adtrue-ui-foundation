export interface Behavior {
  name: string;
  selector: string;
  attach(el: HTMLElement): (() => void) | void;
}

const behaviors: Behavior[] = [];
/** element -> behavior name -> cleanup */
const attached = shared("attached", () => new WeakMap<Element, Map<string, (() => void) | undefined>>());
const tracked = shared("tracked", () => new Set<Element>());

/** Register a behavior; it attaches on the next init() (and immediately to the current document if already initialised). */
export function define(b: Behavior): void {
  if (behaviors.some((x) => x.name === b.name)) return;
  behaviors.push(b);
}

function matches(root: ParentNode, selector: string): HTMLElement[] {
  const found = [...root.querySelectorAll<HTMLElement>(selector)];
  if (root instanceof Element && root.matches(selector)) found.unshift(root as HTMLElement);
  return found;
}

/** What init / destroy may be given: a node, or what frameworks pass instead (a jQuery object, a NodeList, an array). */
export type Root = ParentNode | ArrayLike<unknown> | null | undefined;

const isRootNode = (n: unknown): n is ParentNode =>
  typeof n === "object" && n !== null && [1, 9, 11].includes((n as Node).nodeType) && typeof (n as ParentNode).querySelectorAll === "function";

/**
 * The element, document or fragment roots in `root`. Drupal 7 passes a jQuery object to behaviors after an AJAX
 * insert (and may include text nodes): each element / document / fragment in it is a root, anything else is skipped.
 */
function roots(root: Root): ParentNode[] {
  if (isRootNode(root)) return [root];
  if (root && typeof root === "object" && typeof (root as ArrayLike<unknown>).length === "number") return Array.from(root as ArrayLike<unknown>).filter(isRootNode);
  return [];
}

/** Attach every behavior to matching elements inside `root` (including root). Idempotent per element. */
/** Document-wide setup run on every init (idempotent hooks, e.g. the read-only guard). */
const initHooks = shared("initHooks", () => new Set<() => void>());
export function onInit(hook: () => void): void {
  initHooks.add(hook);
}

export function init(root: Root = document): void {
  initHooks.forEach((h) => h());
  prune();
  const list = roots(root);
  for (const b of behaviors) {
    for (const el of list.flatMap((r) => matches(r, b.selector))) {
      let map = attached.get(el);
      if (!map) attached.set(el, (map = new Map()));
      if (map.has(b.name)) continue;
      map.set(b.name, b.attach(el) ?? undefined);
      tracked.add(el);
    }
  }
}

/** Run cleanups for elements that left the document without destroy() (e.g. replaced by AJAX). */
function prune(): void {
  for (const el of [...tracked]) {
    if (el.isConnected) continue;
    attached.get(el)?.forEach((cleanup) => cleanup?.());
    attached.delete(el);
    tracked.delete(el);
  }
}

/** Run cleanups for behaviors attached inside `root` (including root) so they can attach again later. */
export function destroy(root: Root = document): void {
  const list = roots(root) as Node[];
  if (!list.length) return;
  for (const el of [...tracked]) {
    if (!list.some((r) => r === el || r.contains(el))) continue;
    const map = attached.get(el);
    map?.forEach((cleanup) => cleanup?.());
    attached.delete(el);
    tracked.delete(el);
  }
}

/** Imperative hooks a behavior exposes for frameworks (React) — see setOpen / setValue. */
export interface Controller {
  setOpen?(open: boolean): void;
  setValue?(value: unknown): void;
}
export const controllers = shared("controllers", () => new WeakMap<Element, Controller>());

/**
 * Registries shared by every copy of @adtrue/js on the page (the adtrue.js script tag, the ESM build,
 * the /lib entry used by @adtrue/react), so one element is never attached twice.
 */
export function shared<T>(key: string, make: () => T): T {
  const g = globalThis as Record<symbol, unknown>;
  const k = Symbol.for(`adtrue.ui.${key}`);
  return (g[k] ??= make()) as T;
}

/** Set an input's value the way a user would, so framework value trackers (React onChange) see the change. */
export function setInputValue(input: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (setter) setter.call(input, value);
  else input.value = value;
}

/** Dispatch a bubbling AdTRUE event (`at:change` / `at:openchange`) from a component root. */
export function emit(el: Element, type: "at:change" | "at:openchange" | "at:sort" | "at:submit" | "at:stop" | "at:apply" | "at:search" | "at:expand" | "at:columnschange", detail: unknown): void {
  el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));
}

/** Mark a node as created by a behavior (removed on destroy; ignored by framework parity checks). */
export function generated<T extends Element>(node: T): T {
  node.setAttribute("data-at-generated", "");
  return node;
}

/** Open or close a component (menu, popover, dialog, drawer, shell) without emitting at:openchange. */
export function setOpen(root: Element, open: boolean): void {
  controllers.get(root)?.setOpen?.(open);
}

/** Set a component's value (tabs, combobox, time/date/range picker, multi-select) without emitting at:change. */
export function setValue(root: Element, value: unknown): void {
  controllers.get(root)?.setValue?.(value);
}

/** True when a control must not change: disabled, readonly or aria-readonly="true" (spec 2026-12-16-state-debt-design.md §4). Check it when people act, not at init. */
export function isLocked(el: Element | null): boolean {
  if (!el) return false;
  if (lockedBy(el)) return true;
  return (el as HTMLInputElement).disabled === true || (el as HTMLInputElement).readOnly === true;
}

/** The element that makes `el` read-only: `el` itself (aria-readonly="true") or its read-only radio group (state-debt §6). */
export function lockedBy(el: Element): Element | null {
  if (el.getAttribute("aria-readonly") === "true") return el;
  return el.closest('[role="radiogroup"][aria-readonly="true"]');
}
