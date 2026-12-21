import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix } from "node:path";
import { unzipSync } from "fflate";
import { brotliDecompressSync, gunzipSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { PACKAGES, SUMS_NAME, assetNames, releaseUrl, runtimeZipName, tarballName, uiTarballName, zipName } from "../release/assets";
import { releaseNotes } from "../release/notes";
import { pack } from "../release/pack";
import { releaseVersion } from "../version";

const repo = join(__dirname, "..", "..");
const v = releaseVersion(repo);
let out = "";
let files: string[] = [];

/** package.json inside a .tgz (via tar, as npm/pnpm would read it). */
function tgzJson(file: string): Record<string, any> {
  return JSON.parse(execFileSync("tar", ["-xzOf", file, "package/package.json"], { encoding: "utf8" }));
}
const tgzList = (file: string) => execFileSync("tar", ["-tzf", file], { encoding: "utf8" }).split("\n").filter(Boolean);

beforeAll(async () => {
  out = mkdtempSync(join(tmpdir(), "at-release-"));
  files = await pack({ repo, outDir: out, version: v, commit: "0000000", date: "2026-11-30" });
}, 300000);

describe("release pack", () => {
  it("pack writes every asset name", () => {
    expect(files.map((f) => f.slice(out.length + 1)).sort()).toEqual(assetNames(v).sort());
    expect(assetNames(v)).toContain(zipName(v));
    expect(assetNames(v)).toContain(uiTarballName(v));
    expect(assetNames(v)).toContain(runtimeZipName(v));
    expect(assetNames(v)).toContain(SUMS_NAME);
    expect(assetNames(v).length).toBe(PACKAGES.length + 4);
  });

  it("tarball deps point at release URLs", () => {
    for (const p of PACKAGES) {
      const json = tgzJson(join(out, tarballName(p, v)));
      const raw = JSON.stringify(json);
      expect(raw, p).not.toContain("workspace:");
      expect(json.private, p).toBe(true);
      expect(json.license, p).toBe("UNLICENSED");
      expect(json.version, p).toBe(v);
      expect(json.devDependencies, p).toBeUndefined();
      for (const [dep, spec] of Object.entries<string>({ ...json.dependencies, ...json.peerDependencies })) {
        if (!dep.startsWith("@adtrue/")) continue;
        const file = tarballName(dep.slice("@adtrue/".length) as (typeof PACKAGES)[number], v);
        expect(spec, `${p} -> ${dep}`).toBe(releaseUrl(v, file));
        expect(assetNames(v)).toContain(file);
      }
    }
  });

  it("lint tarball carries ai/", () => {
    const list = tgzList(join(out, tarballName("lint", v)));
    expect(list).toContain("package/ai/llms.txt");
    expect(list).toContain("package/ai/consumer/AGENTS.md");
    expect(list).toContain("package/dist/cli.js");
  });

  it("ui tarball: no dependencies, runtime files, no examples", () => {
    const f = join(out, uiTarballName(v));
    const json = tgzJson(f);
    const list = tgzList(f);
    expect(json.name).toBe("@adtrue/ui");
    expect(json.version).toBe(v);
    expect(json.private).toBe(true);
    expect(json.license).toBe("UNLICENSED");
    for (const k of ["dependencies", "peerDependencies", "optionalDependencies", "devDependencies", "scripts"]) expect(json[k], k).toBeUndefined();
    expect(json.bin).toEqual({ "adtrue-ui": "bin/adtrue-ui.mjs" });
    expect(json.exports["./sprite.svg"]).toBe("./icons/sprite.svg");
    for (const p of ["adtrue.css", "adtrue.min.css", "adtrue-reset.css", "adtrue.js", "adtrue.esm.js", "tokens.css", "tailwind.css", "tokens.json", "icons/sprite.svg", "icons/LICENSE", "bin/adtrue-ui.mjs", "ai/llms.txt", "manifest.json", "VERSION", "LICENSE.txt"]) {
      expect(list, p).toContain(`package/${p}`);
    }
    expect(list.some((p) => p.startsWith("package/fonts/") && p.endsWith(".woff2"))).toBe(true);
    expect(list.some((p) => p.startsWith("package/components/"))).toBe(true);
    expect(list.some((p) => p.startsWith("package/examples/") || p.startsWith("package/src/"))).toBe(false);
    // Every export target is in the tarball.
    for (const [k, target] of Object.entries<string>(json.exports)) {
      if (target.includes("*")) continue;
      expect(list, k).toContain(`package/${target.slice(2)}`);
    }
  });

  it("ui adtrue.esm.js imports nothing", () => {
    const src = execFileSync("tar", ["-xzOf", join(out, uiTarballName(v)), "package/adtrue.esm.js"], { encoding: "utf8" });
    expect(src).not.toMatch(/^\s*import[\s{*"']/m);
    expect(src).not.toMatch(/^\s*(?:import|export)\b[^;\n]*\bfrom\s*["']/m);
    expect(src).not.toMatch(/\bimport\(\s*["']/);
    expect(src).not.toMatch(/\brequire\(/);
  });

  it("ui manifest hashes match the files", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-ui-x-"));
    execFileSync("tar", ["-xzf", join(out, uiTarballName(v)), "-C", dir]);
    const root = join(dir, "package");
    const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));
    expect(manifest).toMatchObject({ name: "adtrue-ui", version: v });
    const all = tgzList(join(out, uiTarballName(v))).filter((p) => !p.endsWith("/")).map((p) => p.slice("package/".length));
    expect(Object.keys(manifest.files).sort()).toEqual(all.filter((p) => p !== "manifest.json" && p !== "package.json").sort());
    for (const [f, hash] of Object.entries<string>(manifest.files)) {
      expect(hash, f).toBe(`sha256-${createHash("sha256").update(readFileSync(join(root, f))).digest("hex")}`);
    }
  });

  it("npm i of the ui tarball installs only @adtrue/ui; check and init run from node_modules", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-ui-"));
    writeFileSync(join(dir, "package.json"), '{"name":"x","private":true}\n');
    writeFileSync(join(dir, "page.html"), '<button class="at-btn at-btn--filled" type="button">Lưu</button>\n');
    execFileSync("npm", ["i", "--offline", "--no-audit", "--no-fund", join(out, uiTarballName(v))], { cwd: dir, stdio: "pipe" });
    expect(readdirSync(join(dir, "node_modules")).filter((d) => !d.startsWith("."))).toEqual(["@adtrue"]);
    expect(readdirSync(join(dir, "node_modules", "@adtrue"))).toEqual(["ui"]);
    const r = spawnSync("npx", ["--no-install", "adtrue-ui", "check", "page.html"], { cwd: dir, encoding: "utf8" });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const init = spawnSync("npx", ["--no-install", "adtrue-ui", "init", "--only", "agents"], { cwd: dir, encoding: "utf8" });
    expect(init.status, init.stdout + init.stderr).toBe(0);
    const agents = readFileSync(join(dir, "AGENTS.md"), "utf8");
    expect(agents).toContain("AdTRUE UI");
    expect(agents).toContain("node_modules/@adtrue/ui/ai");
  });

  it("zip and @adtrue/ui carry the same files (only package.json differs)", () => {
    const zip = unzipSync(readFileSync(join(out, zipName(v))));
    const root = `adtrue-ui-${v}/`;
    const zipFiles = Object.keys(zip).filter((n) => !n.endsWith("/")).map((n) => n.slice(root.length)).sort();
    const uiFiles = tgzList(join(out, uiTarballName(v))).filter((p) => !p.endsWith("/")).map((p) => p.slice("package/".length)).filter((p) => p !== "package.json").sort();
    expect(zipFiles).toContain("tokens.css");
    expect(zipFiles).toContain("tailwind.css");
    expect(zipFiles).toEqual(uiFiles);
  });

  it("zip ships precompressed .gz and .br copies of the served text files", () => {
    const zip = unzipSync(readFileSync(join(out, zipName(v))));
    const root = `adtrue-ui-${v}/`;
    for (const f of ["adtrue.css", "adtrue.min.css", "adtrue-reset.css", "adtrue.js", "icons/sprite.svg"]) {
      const plain = zip[root + f];
      expect(gunzipSync(zip[`${root}${f}.gz`]).equals(Buffer.from(plain)), `${f}.gz`).toBe(true);
      expect(brotliDecompressSync(zip[`${root}${f}.br`]).equals(Buffer.from(plain)), `${f}.br`).toBe(true);
      expect(zip[`${root}${f}.br`].length, f).toBeLessThan(plain.length);
    }
  });

  it("runtime zip holds only what a page loads (no ai/, no checker), with its own manifest", () => {
    const zip = unzipSync(readFileSync(join(out, runtimeZipName(v))));
    const root = `adtrue-ui-${v}/`;
    const names = Object.keys(zip).filter((n) => !n.endsWith("/")).map((n) => n.slice(root.length));
    for (const f of ["adtrue.css", "adtrue.min.css", "adtrue.min.css.br", "adtrue.js", "adtrue-chart.js", "adtrue-chart.js.br", "adtrue-chart.LICENSE.txt", "adtrue-scheme.js", "icons/sprite.svg", "VERSION", "manifest.json", "LICENSE.txt"]) expect(names, f).toContain(f);
    expect(names.some((n) => n.startsWith("fonts/"))).toBe(true);
    expect(names.some((n) => n.startsWith("ai/") || n.startsWith("bin/"))).toBe(false);
    const manifest = JSON.parse(new TextDecoder().decode(zip[`${root}manifest.json`]));
    expect(Object.keys(manifest.files).sort()).toEqual(names.filter((n) => n !== "manifest.json").sort());
    // Budget: 1.25 MiB (was 1 MiB until step 3 of the component plan added ~30 components; batch 3e went 1.5 KB over).
    expect(statSync(join(out, runtimeZipName(v))).size).toBeLessThan(1.25 * 1024 * 1024);
  });

  it("SHA256SUMS lists every other asset with its sha256, in sha256sum format", () => {
    const lines = readFileSync(join(out, SUMS_NAME), "utf8").trim().split("\n");
    const listed = lines.map((l) => l.split("  ")[1]).sort();
    expect(listed).toEqual(assetNames(v).filter((n) => n !== SUMS_NAME).sort());
    for (const l of lines) {
      const [hash, name] = l.split("  ");
      expect(hash, name).toBe(createHash("sha256").update(readFileSync(join(out, name))).digest("hex"));
    }
  });

  it("zip is self-contained", () => {
    const zip = unzipSync(readFileSync(join(out, zipName(v))));
    const root = `adtrue-ui-${v}/`;
    const names = Object.keys(zip).filter((n) => !n.endsWith("/"));
    expect(names.every((n) => n.startsWith(root)), names.find((n) => !n.startsWith(root))).toBe(true);
    for (const f of ["adtrue.css", "adtrue.min.css", "adtrue-reset.css", "adtrue.js", "adtrue.esm.js", "icons/sprite.svg", "icons/LICENSE", "tokens.json", "ai/llms.txt", "bin/adtrue-ui.mjs", "VERSION", "manifest.json", "LICENSE.txt"]) {
      expect(zip[root + f], f).toBeDefined();
    }
    expect(new TextDecoder().decode(zip[`${root}VERSION`]).trim()).toBe(v);
    // Every url() in the stylesheet resolves inside the zip.
    const css = new TextDecoder().decode(zip[`${root}adtrue.css`]);
    for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      if (m[1].startsWith("data:")) continue;
      expect(zip[posix.join(root, m[1])], m[1]).toBeDefined();
    }
    // manifest.json lists every other file with its sha256.
    const manifest = JSON.parse(new TextDecoder().decode(zip[`${root}manifest.json`]));
    expect(manifest).toMatchObject({ name: "adtrue-ui", version: v, commit: "0000000", date: "2026-11-30" });
    const listed = Object.keys(manifest.files).sort();
    expect(listed).toEqual(names.map((n) => n.slice(root.length)).filter((n) => n !== "manifest.json").sort());
    for (const [f, hash] of Object.entries<string>(manifest.files)) {
      expect(hash, f).toBe(`sha256-${createHash("sha256").update(zip[root + f]).digest("hex")}`);
    }
    // The bundled checker runs from the unzipped folder with no node_modules.
    const dir = mkdtempSync(join(tmpdir(), "at-zip-"));
    for (const n of names) {
      mkdirSync(dirname(join(dir, n)), { recursive: true });
      writeFileSync(join(dir, n), zip[n]);
    }
    const clean = join(dir, "clean.html");
    writeFileSync(clean, '<button class="at-btn at-btn--filled" type="button">Lưu</button>\n');
    const r = spawnSync(process.execPath, [join(dir, root, "bin", "adtrue-ui.mjs"), "check", clean, "--format", "json"], { cwd: dir, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual([]);
    expect(readdirSync(dir)).not.toContain("node_modules");
  });

  it("pack refuses a version missing from CHANGELOG.md", async () => {
    await expect(pack({ repo, outDir: mkdtempSync(join(tmpdir(), "at-release-x-")), version: "9.9.9", commit: "0", date: "2026-11-30" })).rejects.toThrow("CHANGELOG.md has no section for 9.9.9");
  });
});

describe("release workflow and notes", () => {
  it("release workflow uploads the packed assets", () => {
    const yml = readFileSync(join(repo, ".github", "workflows", "release.yml"), "utf8");
    expect(yml).toMatch(/tags:\s*\n\s*- ["']?v\*/);
    expect(yml).toContain("pnpm release:pack");
    expect(yml).toMatch(/gh release create[^\n]*release\/\*/);
    expect(yml).toContain("contents: write");
  });

  it("releaseNotes returns only that version's section", () => {
    const md = "# Nhật ký thay đổi\n\n## 1.1.0 (2027-01-02)\n\n- B\n\n## 1.0.0 (2026-12-01)\n\n- A\n";
    expect(releaseNotes(md, "1.0.0")).toBe("- A");
    expect(releaseNotes(md, "1.1.0")).toBe("- B");
    expect(() => releaseNotes(md, "2.0.0")).toThrow("CHANGELOG.md has no section for 2.0.0");
  });
});

describe("release sources are committed", () => {
  it("tools/release is not ignored by git (only the top-level release/ output is)", () => {
    for (const f of ["tools/release/pack.ts", "tools/release/assets.ts", "tools/release/notes.ts"]) {
      expect(spawnSync("git", ["check-ignore", "-q", f], { cwd: repo }).status, f).toBe(1);
    }
    expect(spawnSync("git", ["check-ignore", "-q", "release/adtrue-ui-dist-1.0.0.zip"], { cwd: repo }).status).toBe(0);
  });
});

describe("docs deploy only a released version (G1 from the Hub feedback)", () => {
  const pages = readFileSync(join(repo, ".github", "workflows", "pages.yml"), "utf8");
  const release = readFileSync(join(repo, ".github", "workflows", "release.yml"), "utf8");
  it("Pages checks that the repo's version has a GitHub Release before building and deploying", () => {
    expect(pages).toContain('gh release view "v$v"');
    expect(pages).toMatch(/if: steps\.released\.outputs\.ok == 'true'/);
    expect(pages).toMatch(/deploy:[\s\S]*if: needs\.build\.outputs\.released == 'true'/);
  });
  it("Release splits the browser tests into parallel shards and publishes only after every test job", () => {
    expect(release).toMatch(/shard: \[1, 2, 3, 4\]/);
    expect(release).toContain("--shard=${{ matrix.shard }}/4");
    expect(release).toMatch(/release:\s*\n\s*needs: \[unit, browser\]/);
  });
  it("Release runs the Pages workflow once the GitHub Release exists", () => {
    expect(release).toMatch(/gh release create[\s\S]*gh workflow run pages\.yml --ref main/);
    expect(release).toContain("actions: write");
  });
});

describe("docs host", () => {
  it("with DOCS_CNAME the Pages build serves the site at the domain root", () => {
    const yml = readFileSync(join(repo, ".github", "workflows", "pages.yml"), "utf8");
    expect(yml).toContain('DOCS_CNAME: ${{ vars.DOCS_CNAME }}');
    expect(yml).toMatch(/if \[ -n "\$DOCS_CNAME" \]; then[^\n]*DOCS_SITE="https:\/\/\$DOCS_CNAME"[^\n]*DOCS_BASE=\//);
  });
});
