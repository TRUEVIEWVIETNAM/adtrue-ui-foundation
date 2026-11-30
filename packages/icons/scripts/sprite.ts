import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Build an SVG sprite: one <symbol id="at-icon-<name>"> per Material Symbols icon. */
export function buildSprite(names: string[], sourceDir: string): string {
  const symbols = names.map((name) => {
    const file = join(sourceDir, `${name}.svg`);
    if (!existsSync(file)) throw new Error(`Unknown Material Symbols icon: ${name}`);
    const svg = readFileSync(file, "utf8");
    const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? "0 -960 960 960";
    const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    return `  <symbol id="at-icon-${name}" viewBox="${viewBox}">${inner}</symbol>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols.join("\n")}\n</svg>\n`;
}
