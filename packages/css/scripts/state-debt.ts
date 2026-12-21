/** One-off (spec 2026-12-16-state-framework-design.md): writes the starting state debt. Afterwards edit by hand, removing entries only. */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BANNED_STATE_MODIFIERS, components, missingStates } from "../src/registry";

const out: Record<string, string[]> = {};
for (const c of [...components].sort((a, b) => a.name.localeCompare(b.name))) {
  const entries = [...missingStates(c), ...c.modifiers.filter((m) => BANNED_STATE_MODIFIERS.includes(m)).map((m) => `--${m}`)];
  if (entries.length) out[c.name] = entries;
}
const file = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "registry", "state-debt.json");
writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log(`${Object.keys(out).length} components, ${Object.values(out).flat().length} entries → ${file}`);
