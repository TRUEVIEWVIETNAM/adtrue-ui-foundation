import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

const app = join(__dirname, "..");
const repo = join(app, "..", "..");
const outRoot = join(app, "dist-test-root");
const outSub = join(app, "dist-test-ui");

/** Vitest injects Vite env vars (BASE_URL, MODE, …) into process.env; they must not leak into the Astro build. */
function cleanEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  for (const k of ["BASE_URL", "MODE", "DEV", "PROD", "SSR", "NODE_ENV"]) delete env[k];
  for (const k of Object.keys(env)) if (k.startsWith("VITEST")) delete env[k];
  return env;
}

function build(base: string, out: string) {
  rmSync(out, { recursive: true, force: true });
  execFileSync("pnpm", ["build"], {
    cwd: app,
    stdio: "ignore",
    env: { ...cleanEnv(), DOCS_BASE: base, DOCS_OUT: out },
  });
}

const files = (dir: string, ext: string) =>
  readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith(ext)).map((f) => join(dir, f));

const tokens = JSON.parse(readFileSync(join(repo, "packages", "tokens", "dist", "tokens.json"), "utf8"));

describe("docs site build", () => {
  beforeAll(() => {
    build("/", outRoot);
    build("/ui/", outSub);
  }, 600_000);

  it("llms.txt at site root", () => {
    expect(readFileSync(join(outRoot, "llms.txt"), "utf8")).toBe(readFileSync(join(repo, "ai", "llms.txt"), "utf8"));
  });

  it("vietnamese default, english under /en", () => {
    const vi = readFileSync(join(outRoot, "foundations", "colors", "index.html"), "utf8");
    const en = readFileSync(join(outRoot, "en", "foundations", "colors", "index.html"), "utf8");
    expect(vi).toMatch(/<html[^>]*lang="vi"/);
    expect(en).toMatch(/<html[^>]*lang="en"/);
  });

  it("color page lists every semantic token", () => {
    const html = readFileSync(join(outRoot, "foundations", "colors", "index.html"), "utf8");
    for (const [name, t] of Object.entries(tokens) as [string, { tier: string }][]) {
      if (t.tier === "semantic" && name.startsWith("color-")) expect(html, name).toContain(`--at-${name}`);
    }
  });

  it("every page has the copyright footer", () => {
    for (const f of files(outRoot, ".html")) {
      if (f.endsWith("404.html")) continue;
      const html = readFileSync(f, "utf8");
      expect(html, f).toContain("©");
      expect(html, f).toContain("ATT");
    }
  });

  it("no external asset urls", () => {
    for (const f of [...files(outRoot, ".html"), ...files(outRoot, ".css")]) {
      const text = readFileSync(f, "utf8");
      expect(text, f).not.toMatch(/url\(\s*["']?https?:/i);
      expect(text, f).not.toMatch(/<link[^>]*rel="(?:stylesheet|preload|icon|modulepreload)"[^>]*href="https?:/i);
      expect(text, f).not.toMatch(/<(?:script|img)[^>]*src="https?:/i);
    }
  });

  it("assets are served from the site", () => {
    expect(existsSync(join(outRoot, "adtrue-ui", "adtrue.css"))).toBe(true);
    expect(existsSync(join(outRoot, "adtrue-ui", "icons", "sprite.svg"))).toBe(true);
  });

  it("base path respected", () => {
    const html = readFileSync(join(outSub, "ai", "index.html"), "utf8");
    expect(html).toContain('href="/ui/adtrue-ui/adtrue.css"');
    for (const f of files(outSub, ".html")) {
      const text = readFileSync(f, "utf8");
      for (const m of text.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
        expect(m[1].startsWith("/ui/"), `${f}: ${m[1]}`).toBe(true);
      }
    }
    // the llms.txt link on the AI page resolves inside the base
    expect(existsSync(join(outSub, "llms.txt"))).toBe(true);
  });
});
