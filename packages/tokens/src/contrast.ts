import { wcagContrast } from "culori";

/** WCAG 2.x contrast ratio between two CSS colors (hex or any culori-parsable color). */
export function contrastRatio(fg: string, bg: string): number {
  return wcagContrast(fg, bg);
}
