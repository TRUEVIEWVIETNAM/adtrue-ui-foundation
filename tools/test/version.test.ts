import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { banner, releaseVersion } from "../version";

const repo = join(__dirname, "..", "..");
const read = (p: string) => readFileSync(join(repo, p), "utf8");

describe("release version", () => {
  it("all packages share one version", () => {
    const v = releaseVersion(repo);
    for (const p of readdirSync(join(repo, "packages"))) {
      expect(JSON.parse(read(`packages/${p}/package.json`)).version, p).toBe(v);
    }
  });

  it(".changeset/config.json fixes every @adtrue package", () => {
    const c = JSON.parse(read(".changeset/config.json"));
    expect(c.fixed).toEqual([["@adtrue/*"]]);
    expect(c.changelog).toBe(false);
    expect(c.privatePackages).toEqual({ version: true, tag: false });
  });

  it("dist files start with the banner", () => {
    const v = releaseVersion(repo);
    for (const f of ["packages/css/dist/adtrue.css", "packages/css/dist/adtrue.min.css", "packages/css/dist/adtrue-reset.css", "packages/js/dist/adtrue.js", "packages/js/dist/adtrue.esm.js"]) {
      expect(read(f).split("\n")[0], f).toBe(banner(v));
    }
    expect(read("packages/css/dist/adtrue.min.css")).toContain(`--at-version:"${v}"`);
  });
});

describe("syncSourceVersion", () => {
  it("rewrites the version literal in packages/js/src/lib.ts", async () => {
    const { syncSourceVersion } = await import("../version");
    expect(syncSourceVersion('export const version = "0.2.0";\n', "1.0.0")).toBe('export const version = "1.0.0";\n');
    expect(() => syncSourceVersion("no literal here", "1.0.0")).toThrow(/version literal/);
  });
});
