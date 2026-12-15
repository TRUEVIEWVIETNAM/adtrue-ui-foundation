import { autoUpdate, computePosition, flip, offset, shift, size, type Placement } from "@floating-ui/dom";

/**
 * Keep `floating` next to `reference`; returns a stop function.
 * `matchWidth` sizes it to the reference (listboxes): with position fixed, a CSS width of 100% would mean the viewport.
 */
export function float(reference: HTMLElement, floating: HTMLElement, placement: Placement = "bottom-start", matchWidth = false): () => void {
  // computePosition resolves later: a result arriving after stop() must not write styles back.
  let stopped = false;
  // Fixed before the first measure: measured in its static place, Floating UI counts from the nearest positioned
  // ancestor and the first frame lands at the viewport's left edge (AdTRUE Cloud feedback 77). Transparent (still
  // focusable, unlike visibility: hidden) until it has a real position.
  if (!floating.hasAttribute("data-at-placed")) Object.assign(floating.style, { position: "fixed", opacity: "0" });
  const stopUpdate = autoUpdate(reference, floating, () => {
    const fit = size({ apply: ({ rects }) => void (floating.style.width = `${rects.reference.width}px`) });
    computePosition(reference, floating, {
      placement,
      strategy: "fixed",
      middleware: [offset(4), ...(matchWidth ? [fit] : []), flip(), shift({ padding: 8 })],
    }).then(({ x, y }) => {
      if (stopped) return;
      Object.assign(floating.style, { position: "fixed", left: `${x}px`, top: `${y}px`, right: "auto", bottom: "auto", opacity: "" });
      // CSS may keep an overlay hidden until it has a real position (no first frame at its static place).
      floating.setAttribute("data-at-placed", "");
    });
  });
  return () => {
    stopped = true;
    stopUpdate();
    floating.removeAttribute("data-at-placed");
  };
}

interface OutsideEntry {
  inside: Element[];
  cb: () => void;
}
const outside = new Set<OutsideEntry>();
let listening = false;

function onPointerDown(e: Event): void {
  for (const entry of [...outside]) {
    // Elements replaced without destroy (e.g. AJAX) are dropped instead of leaking.
    if (!entry.inside.some((el) => el.isConnected)) {
      outside.delete(entry);
      continue;
    }
    if (!entry.inside.some((el) => el.contains(e.target as Node))) entry.cb();
  }
}

/** Call `cb` on a pointerdown outside every element in `inside`. One shared document listener for all registrations. */
export function onOutside(inside: Element[], cb: () => void): () => void {
  const entry = { inside, cb };
  outside.add(entry);
  if (!listening) {
    document.addEventListener("pointerdown", onPointerDown, true);
    listening = true;
  }
  return () => outside.delete(entry);
}

let labelled: Element | null = null;
let labelTimer = 0;
function onLabelClick(e: Event): void {
  const label = (e.target as Element | null)?.closest?.("label");
  const control = label?.control;
  if (!control || control.contains(e.target as Node)) return;
  // The browser forwards this click to the control right after: remember it until the task ends.
  labelled = control;
  clearTimeout(labelTimer);
  labelTimer = window.setTimeout(() => (labelled = null));
}
// Listening from load: the first label click must already be seen.
if (typeof document !== "undefined") document.addEventListener("click", onLabelClick, true);

/**
 * True when a click on `control` was forwarded from its <label>. A picker's label should focus the field
 * (the browser does that), not toggle its popover: a click on the label closes it (outside), then the
 * forwarded click would open it again (AdTRUE Cloud feedback 80).
 */
export function clickFromLabel(control: Element): boolean {
  return labelled === control;
}

/** URL of this script when loaded by a classic <script> (the IIFE build); read once, since currentScript is null afterwards. */
const scriptSrc = typeof document !== "undefined" ? (document.currentScript as HTMLScriptElement | null)?.src : undefined;

/**
 * Sprite next to an `adtrue*.js` dist file (`…/adtrue-ui/adtrue.js` → `…/adtrue-ui/icons/sprite.svg`), else null.
 * A script on `origin` (the page's) gives an origin-relative path, the same form icons rendered by @adtrue/react use.
 */
export function spriteFromScript(src: string | null | undefined, origin?: string): string | null {
  let path = src?.split(/[?#]/)[0] ?? "";
  if (origin && path.startsWith(`${origin}/`)) path = path.slice(origin.length);
  const slash = path.lastIndexOf("/");
  return /^adtrue[\w.-]*\.js$/.test(path.slice(slash + 1)) ? `${path.slice(0, slash + 1)}icons/sprite.svg` : null;
}

/**
 * Sprite URL for icons drawn by behaviors, first found of: `<html data-at-sprite>`, an icon already on the page,
 * the folder of the loaded adtrue.js, the documented default.
 */
export function spriteUrl(): string {
  const use = document.querySelector<SVGUseElement>('use[href*="sprite.svg#"]');
  return (
    document.documentElement.getAttribute("data-at-sprite") ||
    use?.getAttribute("href")?.split("#")[0] ||
    spriteFromScript(scriptSrc, location.origin) ||
    "/adtrue-ui/icons/sprite.svg"
  );
}
