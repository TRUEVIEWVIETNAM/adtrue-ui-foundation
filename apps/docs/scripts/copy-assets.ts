// Serve the AdTRUE UI dist and the ai/ files from the docs site (no external URLs).
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
console.log("docs: assets copied");
