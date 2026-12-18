/**
 * Shared by the splitter handle and the table column handle (spec 2026-12-17-components-3c-design.md §1, §3.3):
 * a pointer drag along one axis, and the keys of a separator.
 */
export function drag(
  handle: HTMLElement,
  opts: { axis: "x" | "y"; start: () => number; apply: (delta: number) => void; end: () => void },
): () => void {
  let origin = 0;
  let active = false;
  const pos = (e: PointerEvent) => (opts.axis === "x" ? e.clientX : e.clientY);
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    active = true;
    origin = pos(e);
    opts.start();
    handle.setPointerCapture?.(e.pointerId);
    handle.setAttribute("data-dragging", "");
  };
  const onMove = (e: PointerEvent) => {
    if (active) opts.apply(pos(e) - origin);
  };
  const onUp = (e: PointerEvent) => {
    if (!active) return;
    active = false;
    handle.releasePointerCapture?.(e.pointerId);
    handle.removeAttribute("data-dragging");
    opts.end();
  };
  handle.addEventListener("pointerdown", onDown);
  handle.addEventListener("pointermove", onMove);
  handle.addEventListener("pointerup", onUp);
  handle.addEventListener("pointercancel", onUp);
  return () => {
    handle.removeEventListener("pointerdown", onDown);
    handle.removeEventListener("pointermove", onMove);
    handle.removeEventListener("pointerup", onUp);
    handle.removeEventListener("pointercancel", onUp);
  };
}

/** One step back or forward along the axis, the ends (Home / End), or null for any other key. */
export function stepKeys(e: KeyboardEvent, axis: "x" | "y"): -1 | 1 | "min" | "max" | null {
  if (e.key === "Home") return "min";
  if (e.key === "End") return "max";
  if (axis === "x") return e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : null;
  return e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : null;
}
