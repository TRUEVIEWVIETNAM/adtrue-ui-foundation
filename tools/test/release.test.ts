import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix } from "node:path";
import { unzipSync } from "fflate";
import { beforeAll, describe, expect, it } from "vitest";
import { PACKAGES, assetNames, releaseUrl, tarballName, zipName } from "../release/assets";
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
    expect(assetNames(v).length).toBe(PACKAGES.length + 1);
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

describe("docs host", () => {
  it("with DOCS_CNAME the Pages build serves the site at the domain root", () => {
    const yml = readFileSync(join(repo, ".github", "workflows", "pages.yml"), "utf8");
    expect(yml).toContain('DOCS_CNAME: ${{ vars.DOCS_CNAME }}');
    expect(yml).toMatch(/if \[ -n "\$DOCS_CNAME" \]; then[^\n]*DOCS_SITE="https:\/\/\$DOCS_CNAME"[^\n]*DOCS_BASE=\//);
  });
});
