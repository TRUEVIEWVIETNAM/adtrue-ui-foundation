import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSprite } from "./sprite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve("@material-symbols/svg-400/package.json")), "outlined");
const names: string[] = JSON.parse(readFileSync(join(root, "icons.json"), "utf8"));

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "sprite.svg"), buildSprite(names, source));
writeFileSync(
  join(root, "src", "names.ts"),
  `// generated from icons.json by scripts/build.ts; do not edit\nexport const iconNames = ${JSON.stringify(names)} as const;\nexport type IconName = (typeof iconNames)[number];\n`,
);
console.log(`@adtrue/icons: ${names.length} icons -> dist/sprite.svg`);
