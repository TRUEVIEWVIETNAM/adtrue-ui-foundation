/** Colour helpers for Color picker (spec 2026-12-18-components-3e-design.md §1); shared with @adtrue/react. */

/** "#5b3cc4" for "  #5B3CC4 ", "5b3cc4", "#abc" (→ "#aabbcc"); null for anything that is not 3 or 6 hex digits. */
export function normalizeHex(input: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const h = m[1].toLowerCase();
  return `#${h.length === 3 ? [...h].map((c) => c + c).join("") : h}`;
}

function luminance(hex: string): number {
  const h = normalizeHex(hex) ?? "#000000";
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two hex colours (1–21), in either order. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** "7,1:1" (vi) or "7.1:1" (en): one decimal. */
export function formatRatio(r: number, locale: "vi" | "en" = "vi"): string {
  const s = (Math.round(r * 10) / 10).toFixed(1);
  return `${locale === "vi" ? s.replace(".", ",") : s}:1`;
}
