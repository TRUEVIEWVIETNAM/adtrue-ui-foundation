import { autoUpdate, computePosition, flip, offset, shift, size, type Placement } from "@floating-ui/dom";

/**
 * Keep `floating` next to `reference`; returns a stop function.
 * `matchWidth` sizes it to the reference (listboxes): with position fixed, a CSS width of 100% would mean the viewport.
 */
export function float(reference: HTMLElement, floating: HTMLElement, placement: Placement = "bottom-start", matchWidth = false): () => void {
  return autoUpdate(reference, floating, () => {
    const fit = size({ apply: ({ rects }) => void (floating.style.width = `${rects.reference.width}px`) });
    computePosition(reference, floating, {
      placement,
      strategy: "fixed",
      middleware: [offset(4), ...(matchWidth ? [fit] : []), flip(), shift({ padding: 8 })],
    }).then(({ x, y }) => {
      Object.assign(floating.style, { position: "fixed", left: `${x}px`, top: `${y}px`, right: "auto", bottom: "auto" });
    });
  });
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

/** Sprite URL used by icons already on the page (falls back to the documented default). */
export function spriteUrl(): string {
  const use = document.querySelector<SVGUseElement>('use[href*="sprite.svg#"]');
  return use?.getAttribute("href")?.split("#")[0] ?? "/adtrue-ui/icons/sprite.svg";
}
