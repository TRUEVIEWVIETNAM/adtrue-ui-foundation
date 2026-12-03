import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { systemIconNames } from "../scripts/usage";

const require = createRequire(import.meta.url);
const repo = join(__dirname, "..", "..", "..");
const tabler = new Set(readdirSync(dirname(require.resolve("@tabler/icons/outline/x.svg"))).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)));
const names: string[] = JSON.parse(readFileSync(join(__dirname, "..", "icons.json"), "utf8"));

describe("sprite = icons the system uses", () => {
  const used = systemIconNames(repo, tabler, new Set(names));
  it("icons.json is exactly the icons the system uses", () => {
    expect([...names].sort()).toEqual(used);
  });
  it("finds icons passed through variables", () => {
    for (const n of ["eye", "eye-off", "info-circle", "circle-check", "chevron-up", "x", "calendar-month"]) expect(used, n).toContain(n);
  });
});
