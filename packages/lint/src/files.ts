import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const SKIP = new Set(["node_modules", "vendor", "dist", ".git"]);

/** Files under the given paths (a file path is yielded as is), skipping node_modules, vendor, dist and .git. */
export function* filesUnder(paths: string[], keep: (path: string) => boolean): Generator<string> {
  for (const p of paths) yield* walk(p, keep, true);
}

function* walk(path: string, keep: (path: string) => boolean, root: boolean): Generator<string> {
  const st = statSync(path);
  if (st.isFile()) {
    if (root || keep(path)) yield path;
    return;
  }
  for (const entry of readdirSync(path).sort()) {
    if (SKIP.has(entry)) continue;
    yield* walk(join(path, entry), keep, false);
  }
}
