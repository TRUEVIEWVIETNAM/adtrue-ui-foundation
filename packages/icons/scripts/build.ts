import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildIconsCss, buildSprite } from "./sprite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
// @tabler/icons only exports "./*" → "./icons/*": resolve one glyph to find the outline folder.
const source = dirname(require.resolve("@tabler/icons/outline/x.svg"));
const names: string[] = JSON.parse(readFileSync(join(root, "icons.json"), "utf8"));

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "sprite.svg"), buildSprite(names, source));
writeFileSync(join(root, "dist", "adtrue-icons.css"), buildIconsCss(names, source));
// Tabler Icons are MIT licensed: the license travels with the sprite.
copyFileSync(join(source, "..", "..", "LICENSE"), join(root, "dist", "LICENSE"));
writeFileSync(
  join(root, "src", "names.ts"),
  `// generated from icons.json by scripts/build.ts; do not edit\nexport const iconNames = ${JSON.stringify(names)} as const;\nexport type IconName = (typeof iconNames)[number];\n`,
);
console.log(`@adtrue/icons: ${names.length} icons -> dist/sprite.svg`);
