import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { zipSync } from "fflate";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { REPO as RELEASE_REPO } from "../../../tools/release/assets";
import { REPO, compareVersions, extractDist, findInstalls, notesBetween, parseReleases, rewritePackageJson, rewriteReferences } from "../src/upgrade";

const pkg = join(__dirname, "..");
const cli = join(pkg, "dist", "cli.js");
const tmp = () => mkdtempSync(join(tmpdir(), "adtrue-upgrade-"));
const GH = `https://github.com/${RELEASE_REPO}/releases/download`;
const tgz = (p: string, v: string, base = GH) => `${base}/v${v}/adtrue-${p}-${v}.tgz`;

/** A release zip like tools/release/pack.ts writes (root folder, VERSION, manifest with sha256 per file). */
function fakeZip(version: string, tamper = false): Uint8Array {
  const files: Record<string, Uint8Array> = {};
  const add = (n: string, s: string) => (files[n] = new TextEncoder().encode(s));
  add("adtrue.css", `/*! AdTRUE UI ${version} */`);
  add("fonts/inter.woff2", "font");
  add("icons/sprite.svg", "<svg/>");
  add("bin/adtrue-ui.mjs", "// cli");
  add("ai/llms.txt", `> Version: ${version}`);
  add("VERSION", `${version}\n`);
  const hashes = Object.fromEntries(Object.keys(files).sort().map((f) => [f, `sha256-${createHash("sha256").update(files[f]).digest("hex")}`]));
  if (tamper) hashes["adtrue.css"] = "sha256-00";
  add("manifest.json", JSON.stringify({ name: "adtrue-ui", version, files: hashes }));
  return zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [`adtrue-ui-${version}/${k}`, v])));
}

/** A vendored dist folder of the given version, as unzipped by a server-rendered project. */
function vendorDist(dir: string, version: string): void {
  mkdirSync(join(dir, "fonts"), { recursive: true });
  mkdirSync(join(dir, "icons"), { recursive: true });
  writeFileSync(join(dir, "adtrue.css"), `/*! AdTRUE UI ${version} */`);
  writeFileSync(join(dir, "icons", "sprite.svg"), "<svg/>");
  writeFileSync(join(dir, "VERSION"), `${version}\n`);
  writeFileSync(join(dir, "manifest.json"), JSON.stringify({ name: "adtrue-ui", version, files: {} }));
}

const RELEASES = [
  { tag_name: "v1.3.0-beta.1", draft: false, prerelease: true, body: "beta" },
  { tag_name: "v1.2.0", draft: false, prerelease: false, body: "- **Breaking:** `at-foo` renamed to `at-bar`." },
  { tag_name: "v1.1.1", draft: false, prerelease: false, body: "- Fix the date picker." },
  { tag_name: "v1.1.0", draft: false, prerelease: false, body: "- First release." },
  { tag_name: "v9.9.9", draft: true, prerelease: false, body: "draft" },
];

describe("upgrade helpers", () => {
  it("uses the same repository as the release tooling", () => {
    expect(REPO).toBe(RELEASE_REPO);
  });

  it("compares versions numerically", () => {
    expect(compareVersions("1.10.0", "1.9.0")).toBeGreaterThan(0);
    expect(compareVersions("1.1.0", "1.1.0")).toBe(0);
    expect(compareVersions("1.1.0", "2.0.0")).toBeLessThan(0);
  });

  it("keeps published stable releases, newest first", () => {
    expect(parseReleases(RELEASES).map((r) => r.version)).toEqual(["1.2.0", "1.1.1", "1.1.0"]);
  });

  it("returns the notes of every release after the installed one up to the target", () => {
    const r = parseReleases(RELEASES);
    expect(notesBetween(r, "1.1.0", "1.2.0").map((x) => x.version)).toEqual(["1.1.1", "1.2.0"]);
    expect(notesBetween(r, "1.2.0", "1.2.0")).toEqual([]);
  });

  it("rewrites every @adtrue tarball URL to one version and keeps the rest", () => {
    const text = JSON.stringify(
      {
        name: "app",
        dependencies: { "@adtrue/react": tgz("react", "1.1.0"), "@adtrue/css": tgz("css", "1.0.9"), next: "15.0.0" },
        devDependencies: { "@adtrue/lint": tgz("lint", "1.1.0"), "@adtrue/tokens": "workspace:*" },
      },
      null,
      4,
    );
    const r = rewritePackageJson(text, "1.2.0");
    const json = JSON.parse(r.text);
    expect(json.dependencies["@adtrue/react"]).toBe(tgz("react", "1.2.0"));
    expect(json.dependencies["@adtrue/css"]).toBe(tgz("css", "1.2.0"));
    expect(json.devDependencies["@adtrue/lint"]).toBe(tgz("lint", "1.2.0"));
    expect(json.devDependencies["@adtrue/tokens"]).toBe("workspace:*");
    expect(json.dependencies.next).toBe("15.0.0");
    expect(r.text.split("\n")[1]).toMatch(/^ {4}"name"/);
    expect(r.changed.sort()).toEqual(["@adtrue/css", "@adtrue/lint", "@adtrue/react"]);
  });

  it("handles the @adtrue/ui tarball (adtrue-ui-<v>.tgz) like the other packages", () => {
    const text = JSON.stringify({ dependencies: { "@adtrue/ui": tgz("ui", "1.3.0") } }, null, 2);
    const r = rewritePackageJson(text, "1.4.0");
    expect(JSON.parse(r.text).dependencies["@adtrue/ui"]).toBe(tgz("ui", "1.4.0"));
    expect(r.changed).toEqual(["@adtrue/ui"]);
    const cwd = tmp();
    writeFileSync(join(cwd, "package.json"), text);
    vendorDist(join(cwd, "node_modules", "@adtrue", "ui"), "1.3.0");
    expect(findInstalls(cwd)).toEqual([{ kind: "package", path: "package.json", version: "1.3.0", packages: { "@adtrue/ui": "1.3.0" } }]);
  });

  it("finds a package.json install and vendored dist folders, not node_modules", () => {
    const cwd = tmp();
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ dependencies: { "@adtrue/css": tgz("css", "1.1.0"), "@adtrue/react": tgz("react", "1.0.0") } }));
    vendorDist(join(cwd, "sites", "all", "libraries", "adtrue-ui-1.1.0"), "1.1.0");
    vendorDist(join(cwd, "node_modules", "x", "adtrue-ui-0.1.0"), "0.1.0");
    const found = findInstalls(cwd);
    expect(found).toHaveLength(2);
    const p = found.find((f) => f.kind === "package")!;
    expect(p.version).toBe("1.0.0");
    expect(p.packages).toEqual({ "@adtrue/css": "1.1.0", "@adtrue/react": "1.0.0" });
    const d = found.find((f) => f.kind === "dist")!;
    expect(d.version).toBe("1.1.0");
    expect(d.path).toBe(join("sites", "all", "libraries", "adtrue-ui-1.1.0"));
  });

  it("refuses a zip whose files do not match its manifest", () => {
    const dest = join(tmp(), "adtrue-ui-1.2.0");
    expect(() => extractDist(fakeZip("1.2.0", true), dest)).toThrow(/adtrue\.css/);
    expect(existsSync(dest)).toBe(false);
  });

  it("rewrites references to the old dist folder in project files", () => {
    const cwd = tmp();
    mkdirSync(join(cwd, "theme"));
    writeFileSync(join(cwd, "theme", "page.tpl.php"), '<link href="/vendor/adtrue-ui-1.1.0/adtrue.css">');
    writeFileSync(join(cwd, "theme", "theme.info"), "stylesheets[all][] = vendor/adtrue-ui-1.1.0/adtrue.css\n");
    writeFileSync(join(cwd, "logo.png"), "adtrue-ui-1.1.0");
    vendorDist(join(cwd, "vendor", "adtrue-ui-1.1.0"), "1.1.0");
    const changed = rewriteReferences(cwd, "adtrue-ui-1.1.0", "adtrue-ui-1.2.0");
    expect(changed.sort()).toEqual([join("theme", "page.tpl.php"), join("theme", "theme.info")]);
    expect(readFileSync(join(cwd, "theme", "page.tpl.php"), "utf8")).toContain("adtrue-ui-1.2.0/adtrue.css");
    expect(readFileSync(join(cwd, "logo.png"), "utf8")).toBe("adtrue-ui-1.1.0");
  });
});

describe("adtrue-ui outdated / upgrade", () => {
  let server: Server;
  let base = "";
  let env: NodeJS.ProcessEnv = {};

  beforeAll(async () => {
    execFileSync("pnpm", ["build"], { cwd: pkg, stdio: "ignore" });
    server = createServer((req, res) => {
      if (req.url === "/api/releases?per_page=100") {
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(RELEASES));
      } else if (req.url === "/download/v1.2.0/adtrue-ui-dist-1.2.0.zip") {
        res.end(Buffer.from(fakeZip("1.2.0")));
      } else {
        res.statusCode = 404;
        res.end();
      }
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    env = { ...process.env, ADTRUE_UI_API_URL: `${base}/api/releases`, ADTRUE_UI_DOWNLOAD_URL: `${base}/download` };
  });

  afterAll(() => new Promise<void>((r) => server.close(() => r())));

  /** Async spawn: the test server lives in this process, so the event loop must keep running. */
  const run = (cwd: string, args: string[], extraEnv: NodeJS.ProcessEnv = {}) =>
    new Promise<{ status: number | null; stdout: string; stderr: string }>((resolve) => {
      const p = spawn(process.execPath, [cli, ...args], { cwd, env: { ...env, ...extraEnv } });
      let stdout = "";
      let stderr = "";
      p.stdout.on("data", (d) => (stdout += d));
      p.stderr.on("data", (d) => (stderr += d));
      p.on("close", (status) => resolve({ status, stdout, stderr }));
    });

  const packageProject = (v: string) => {
    const cwd = tmp();
    writeFileSync(
      join(cwd, "package.json"),
      JSON.stringify({ name: "app", dependencies: { "@adtrue/react": tgz("react", v), "@adtrue/css": tgz("css", v) }, devDependencies: { "@adtrue/lint": tgz("lint", v) } }, null, 2) + "\n",
    );
    return cwd;
  };

  it("outdated reports the installed and latest version with the notes in between (exit 1)", async () => {
    const r = await run(packageProject("1.1.0"), ["outdated"]);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toContain("1.1.0");
    expect(r.stdout).toContain("1.2.0");
    expect(r.stdout).toContain("Fix the date picker.");
    expect(r.stdout).toContain("`at-foo` renamed to `at-bar`");
    expect(r.stdout).not.toContain("First release.");
    expect(r.stdout).toContain("adtrue-ui upgrade");
  });

  it("outdated --format json", async () => {
    const r = await run(packageProject("1.1.0"), ["outdated", "--format", "json"]);
    expect(r.status).toBe(1);
    const out = JSON.parse(r.stdout);
    expect(out.latest).toBe("1.2.0");
    expect(out.outdated).toBe(true);
    expect(out.installs[0]).toMatchObject({ kind: "package", path: "package.json", version: "1.1.0" });
    expect(out.releases.map((x: { version: string }) => x.version)).toEqual(["1.1.1", "1.2.0"]);
  });

  it("outdated exits 0 when up to date", async () => {
    const r = await run(packageProject("1.2.0"), ["outdated"]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("up to date");
  });

  it("upgrade moves every @adtrue package to the latest version and prints the next steps", async () => {
    const cwd = packageProject("1.1.0");
    const r = await run(cwd, ["upgrade", "--no-install"]);
    expect(r.status, r.stderr).toBe(0);
    const json = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
    expect(json.dependencies["@adtrue/react"]).toBe(tgz("react", "1.2.0"));
    expect(json.dependencies["@adtrue/css"]).toBe(tgz("css", "1.2.0"));
    expect(json.devDependencies["@adtrue/lint"]).toBe(tgz("lint", "1.2.0"));
    expect(r.stdout).toContain("`at-foo` renamed to `at-bar`");
    expect(r.stdout).toContain("adtrue-ui init");
    expect(r.stdout).toContain("--migrate");
  });

  it("upgrade refuses a Go project (go.mod) and points at the recipe's install script", async () => {
    const cwd = tmp();
    writeFileSync(join(cwd, "go.mod"), "module example.com/app\n\ngo 1.22\n");
    vendorDist(join(cwd, "third_party", "adtrue-ui-1.1.0"), "1.1.0");
    const r = await run(cwd, ["upgrade"]);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("recipes/go-html-template.md");
    expect(existsSync(join(cwd, "third_party", "adtrue-ui-1.2.0"))).toBe(false);
  });

  it("upgrade --to picks an older release", async () => {
    const cwd = packageProject("1.1.0");
    const r = await run(cwd, ["upgrade", "--to", "1.1.1", "--no-install"]);
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(readFileSync(join(cwd, "package.json"), "utf8")).dependencies["@adtrue/css"]).toBe(tgz("css", "1.1.1"));
  });

  it("upgrade --to an unknown version exits 2", async () => {
    const r = await run(packageProject("1.1.0"), ["upgrade", "--to", "7.0.0", "--no-install"]);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("7.0.0");
  });

  it("upgrade unzips the new dist next to the old one and repoints the templates", async () => {
    const cwd = tmp();
    vendorDist(join(cwd, "vendor", "adtrue-ui-1.1.0"), "1.1.0");
    writeFileSync(join(cwd, "page.html"), '<link rel="stylesheet" href="vendor/adtrue-ui-1.1.0/adtrue.css">');
    const r = await run(cwd, ["upgrade"]);
    expect(r.status, r.stderr).toBe(0);
    const next = join(cwd, "vendor", "adtrue-ui-1.2.0");
    expect(readFileSync(join(next, "VERSION"), "utf8").trim()).toBe("1.2.0");
    expect(existsSync(join(next, "bin", "adtrue-ui.mjs"))).toBe(true);
    expect(readFileSync(join(cwd, "page.html"), "utf8")).toContain("vendor/adtrue-ui-1.2.0/adtrue.css");
    expect(existsSync(join(cwd, "vendor", "adtrue-ui-1.1.0", "adtrue.css"))).toBe(true);
    expect(r.stdout).toContain("page.html");
    expect(r.stdout).toContain(join("vendor", "adtrue-ui-1.2.0", "bin", "adtrue-ui.mjs") + " init");
  });

  it("an unversioned dist folder is replaced in place and the old one kept as a backup", async () => {
    const cwd = tmp();
    vendorDist(join(cwd, "lib", "adtrue-ui"), "1.1.0");
    const r = await run(cwd, ["upgrade"]);
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(join(cwd, "lib", "adtrue-ui", "VERSION"), "utf8").trim()).toBe("1.2.0");
    expect(readFileSync(join(cwd, "lib", "adtrue-ui.bak-1.1.0", "VERSION"), "utf8").trim()).toBe("1.1.0");
  });

  it("after a dist upgrade the old folder and backups are not reported as outdated installs", async () => {
    const cwd = tmp();
    vendorDist(join(cwd, "vendor", "adtrue-ui-1.1.0"), "1.1.0");
    vendorDist(join(cwd, "lib", "adtrue-ui"), "1.1.0");
    expect((await run(cwd, ["upgrade"])).status).toBe(0);
    const r = await run(cwd, ["outdated", "--format", "json"]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const out = JSON.parse(r.stdout);
    const live = out.installs.filter((i: { superseded?: string }) => !i.superseded);
    expect(live.map((i: { path: string }) => i.path).sort()).toEqual([join("lib", "adtrue-ui"), join("vendor", "adtrue-ui-1.2.0")]);
    expect(out.installs.find((i: { path: string }) => i.path === join("vendor", "adtrue-ui-1.1.0")).superseded).toBe(join("vendor", "adtrue-ui-1.2.0"));
    const text = await run(cwd, ["outdated"]);
    expect(text.stdout).toContain("delete");
    expect((await run(cwd, ["upgrade"])).stdout).toContain("already on 1.2.0");
  });

  it("fails clearly when GitHub cannot be reached (exit 2)", async () => {
    const r = await run(packageProject("1.1.0"), ["outdated"], { ADTRUE_UI_API_URL: "http://127.0.0.1:1/releases" });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain(`https://github.com/${RELEASE_REPO}/releases`);
    expect(r.stderr).toMatch(/not on the npm registry/);
  });

  it("fails clearly when AdTRUE UI is not installed (exit 2)", async () => {
    const r = await run(tmp(), ["outdated"]);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("no AdTRUE UI install found");
  });
});
