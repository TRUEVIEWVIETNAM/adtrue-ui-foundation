import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const app = join(__dirname, "..");
/** Marker string from @adtrue/js (event name survives minification). */
const JS_MARKER = "at:openchange";

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

/** Client chunks the browser loads for a route, from the build manifest. */
function clientChunks(distDir: string, route: string): string[] {
  const manifest = JSON.parse(readFileSync(join(app, distDir, "app-build-manifest.json"), "utf8")) as { pages: Record<string, string[]> };
  return (manifest.pages[route] ?? []).map((f) => join(app, distDir, f));
}

describe.each([".next", ".next-ui"])("next build (%s)", (distDir) => {
  it("next build succeeds", () => {
    expect(existsSync(join(app, distDir, "BUILD_ID")), `run \`pnpm --filter demo-next build\` first`).toBe(true);
  });

  it("server page bundle does not include @adtrue/js", () => {
    const server = files(join(app, distDir, "server", "app")).filter((f) => /[/\\]page\.js$/.test(f) && !f.includes("interactive"));
    expect(server.length).toBeGreaterThan(0);
    for (const f of server) expect(readFileSync(f, "utf8").includes(JS_MARKER), f).toBe(false);
    const client = clientChunks(distDir, "/page");
    expect(client.length).toBeGreaterThan(0);
    for (const f of client) expect(readFileSync(f, "utf8").includes(JS_MARKER), f).toBe(false);
  });

  it("interactive page ships @adtrue/js to the browser", () => {
    const client = clientChunks(distDir, "/interactive/page");
    expect(client.some((f) => readFileSync(f, "utf8").includes(JS_MARKER))).toBe(true);
  });
});
