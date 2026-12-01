import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Build an SVG sprite: one <symbol id="at-icon-<name>"> per Tabler Icons outline glyph, drawn at stroke 1.5. */
export function buildSprite(names: string[], sourceDir: string): string {
  const symbols = names.map((name) => {
    const file = join(sourceDir, `${name}.svg`);
    if (!existsSync(file)) throw new Error(`Unknown Tabler Icons outline icon: ${name}`);
    const svg = readFileSync(file, "utf8");
    const inner = svg
      .replace(/^[\s\S]*?<svg[^>]*>/, "")
      .replace(/<\/svg>\s*$/, "")
      // Tabler's invisible 24×24 bounding path adds nothing to a sprite.
      .replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*\/>/, "")
      .replace(/\s*\n\s*/g, "");
    return `  <symbol id="at-icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</symbol>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols.join("\n")}\n</svg>\n`;
}
