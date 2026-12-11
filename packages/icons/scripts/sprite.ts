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

/**
 * The same glyphs as CSS custom properties (--at-icon-<name>: url("data:image/svg+xml,…")) plus .at-icon-mask, for places
 * that cannot hold <svg> (labels filtered by a CMS, ::before icons). Shipped apart from adtrue.css (adtrue-icons.css);
 * the .at-icon-mask class that paints one is in adtrue.css.
 */
export function buildIconsCss(names: string[], sourceDir: string): string {
  const sprite = buildSprite(names, sourceDir);
  const vars = names.map((name) => {
    const symbol = new RegExp(`<symbol id="at-icon-${name}" ([^>]*)>([\\s\\S]*?)</symbol>`).exec(sprite)!;
    // A mask only reads alpha: the stroke colour does not matter, currentColor is painted by background-color.
    const attrs = symbol[1].replace('stroke="currentColor"', 'stroke="#000"');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" ${attrs}>${symbol[2]}</svg>`;
    // Fully percent-encoded: the SVG namespace URL never appears in clear (no http(s):// in url()).
    return `  --at-icon-${name}: url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29")}");`;
  });
  return `/*! AdTRUE UI icons as CSS. Glyphs: Tabler Icons (MIT), see icons/LICENSE. */
:root {
${vars.join("\n")}
}
/* The .at-icon-mask class is in adtrue.css: <span class="at-icon-mask" style="--at-icon: var(--at-icon-pencil)" aria-hidden="true"></span> */
`;
}
