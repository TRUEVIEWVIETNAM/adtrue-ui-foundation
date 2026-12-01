// Serve the AdTRUE UI dist and the ai/ files from the docs site (no external URLs).
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** GitHub Pages custom domain: public/CNAME when DOCS_CNAME is set, removed otherwise. */
export function writeCname(pub: string, env: Record<string, string | undefined>): void {
  const file = join(pub, "CNAME");
  const name = env.DOCS_CNAME?.trim();
  if (name) writeFileSync(file, `${name}\n`);
  else if (existsSync(file)) rmSync(file);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const app = join(dirname(fileURLToPath(import.meta.url)), "..");
  const repo = join(app, "..", "..");
  const pub = join(app, "public");

  mkdirSync(pub, { recursive: true });
  rmSync(join(pub, "adtrue-ui"), { recursive: true, force: true });
  cpSync(join(repo, "packages", "css", "dist"), join(pub, "adtrue-ui"), { recursive: true });
  for (const f of readdirSync(join(repo, "ai"))) cpSync(join(repo, "ai", f), join(pub, f), { recursive: true });
  // Demo screens (static HTML) next to the dist: they load "../adtrue-ui/…".
  rmSync(join(pub, "screens"), { recursive: true, force: true });
  cpSync(join(repo, "apps", "demo-html", "screens"), join(pub, "screens"), { recursive: true });
  writeCname(pub, process.env);
  console.log("docs: assets copied");
}
