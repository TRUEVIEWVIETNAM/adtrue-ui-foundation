import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

let built: string | undefined;

/** Build the fixture once with the Tailwind v4 CLI; returns the CSS with whitespace removed. */
function css(): string {
  if (built !== undefined) return built;
  const fixture = join(__dirname, "fixtures", "tailwind-consumer");
  const out = join(mkdtempSync(join(tmpdir(), "at-tw-")), "out.css");
  execFileSync("pnpm", ["exec", "tailwindcss", "-i", join(fixture, "input.css"), "-o", out], {
    cwd: join(__dirname, ".."),
    stdio: "ignore",
  });
  built = readFileSync(out, "utf8").replace(/\s+/g, "");
  return built;
}

describe("Tailwind v4 consumer", () => {
  it("theme utilities resolve to --at-* variables", () => {
    expect(css()).toMatch(/\.bg-primary\{background-color:var\(--at-color-primary\);?\}/);
    expect(css()).toMatch(/\.rounded-md\{border-radius:var\(--at-radius-md\);?\}/);
    expect(css()).toContain("color:var(--at-color-text-muted)");
  });

  it("default Tailwind palette is not available", () => {
    expect(css()).not.toMatch(/\.bg-red-500\{/);
    expect(css()).not.toMatch(/\.text-white\{/);
    expect(css()).not.toMatch(/\.bg-violet-600\{/);
  });

  it("token values are defined by the tailwind import alone", () => {
    expect(css()).toContain("--at-color-primary:#5b3cc4");
  });
});
