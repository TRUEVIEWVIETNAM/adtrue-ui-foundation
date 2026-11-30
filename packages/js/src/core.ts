export interface Behavior {
  name: string;
  selector: string;
  attach(el: HTMLElement): (() => void) | void;
}

const behaviors: Behavior[] = [];
/** element -> behavior name -> cleanup */
const attached = new WeakMap<Element, Map<string, (() => void) | undefined>>();
const tracked = new Set<Element>();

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

/** Attach every behavior to matching elements inside `root` (including root). Idempotent per element. */
export function init(root: ParentNode = document): void {
  prune();
  for (const b of behaviors) {
    for (const el of matches(root, b.selector)) {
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
export function destroy(root: ParentNode = document): void {
  for (const el of [...tracked]) {
    if (el !== root && !(root as Node).contains(el)) continue;
    const map = attached.get(el);
    map?.forEach((cleanup) => cleanup?.());
    attached.delete(el);
    tracked.delete(el);
  }
}
