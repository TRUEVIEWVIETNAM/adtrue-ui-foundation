import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { components } from "../../packages/css/src/registry";

// Review 2026-12-18: a deprecation that has not shipped yet names the version it ships in. Every @adtrue package moves
// together (.changeset/config.json "fixed"), so that version is the current one bumped by the largest pending changeset.
const repo = join(__dirname, "..", "..");
const current = JSON.parse(readFileSync(join(repo, "packages", "css", "package.json"), "utf8")).version as string;
const parse = (v: string) => v.split(".").map(Number) as [number, number, number];
const cmp = (a: string, b: string) => {
  const [x, y] = [parse(a), parse(b)];
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};
const RANK = { patch: 1, minor: 2, major: 3 } as const;
const pending = readdirSync(join(repo, ".changeset"))
  .filter((f) => f.endsWith(".md") && f !== "README.md")
  .flatMap((f) => [...readFileSync(join(repo, ".changeset", f), "utf8").matchAll(/^"@adtrue\/[^"]+":\s*(patch|minor|major)\s*$/gm)].map((m) => RANK[m[1] as keyof typeof RANK]));
const bump = Math.max(0, ...pending);
const [maj, min, pat] = parse(current);
const next = bump === 3 ? `${maj + 1}.0.0` : bump === 2 ? `${maj}.${min + 1}.0` : bump === 1 ? `${maj}.${min}.${pat + 1}` : current;

const sinces = components.flatMap((c) => [
  ...(c.deprecated ?? []).map((d) => ({ what: `${c.root}--${d.modifier}`, since: d.since })),
  ...(c.deprecatedComponent ? [{ what: c.root, since: c.deprecatedComponent.since }] : []),
]);

describe("deprecated since", () => {
  it("there are deprecations to check", () => expect(sinces.length).toBeGreaterThan(0));
  it(`an unreleased deprecation names the next release (${current} → ${next})`, () => {
    const wrong = sinces.filter((s) => cmp(s.since, current) > 0 && s.since !== next);
    expect(wrong).toEqual([]);
  });
});
