/**
 * Geometry for a ring progress drawn as an SVG circle stroke: radius and dash values for `value` percent.
 * Shared by the React RingProgress and the generated HTML examples.
 */
export function ringPath(value: number, size: number, thickness: number): { r: number; dasharray: string; dashoffset: string } {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(100, Math.max(0, value));
  return { r, dasharray: c.toFixed(2), dashoffset: ((c * (100 - v)) / 100).toFixed(2) };
}
