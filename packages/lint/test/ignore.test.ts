import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadIgnore } from "../src/ignore";

describe("loadIgnore", () => {
  const cwd = mkdtempSync(join(tmpdir(), "at-ign-"));

  it("a leading / anchors the pattern to the folder check runs from, like .gitignore", () => {
    const ignored = loadIgnore(cwd, ["/build"]);
    expect(ignored("build", true)).toBe(true);
    expect(ignored("src/build", true)).toBe(false);
  });

  it("a pattern without / matches a name at any depth", () => {
    const ignored = loadIgnore(cwd, ["build"]);
    expect(ignored("build", true)).toBe(true);
    expect(ignored("src/build", true)).toBe(true);
  });
});
