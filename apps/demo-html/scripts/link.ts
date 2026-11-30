/** Serve the screens next to the CSS harness: packages/css/.serve/screens -> apps/demo-html/screens. */
import { mkdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";

const app = join(import.meta.dirname, "..");
const serve = join(app, "..", "..", "packages", "css", ".serve");
mkdirSync(serve, { recursive: true });
rmSync(join(serve, "screens"), { recursive: true, force: true });
symlinkSync(join(app, "screens"), join(serve, "screens"), "dir");
console.log("demo-html: screens linked into packages/css/.serve/screens");
