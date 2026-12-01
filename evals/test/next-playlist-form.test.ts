import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import task from "../next-playlist-form/task";
import { grade } from "../lib/grade";

const here = join(__dirname, "..", "next-playlist-form");
const PAGE = "app/playlists/new/page.tsx";
function solutionWith(edit: (s: string) => string): string {
  const dir = mkdtempSync(join(tmpdir(), "at-eval-next-"));
  cpSync(join(here, "solution"), dir, { recursive: true });
  const p = join(dir, PAGE);
  const before = readFileSync(p, "utf8");
  const after = edit(before);
  expect(after, "edit changed nothing").not.toBe(before);
  writeFileSync(p, after);
  return dir;
}
const crit = async (dir: string, name: string) => {
  const c = (await grade(task, dir)).criteria.find((x) => x.name === name)!;
  return { pass: c.pass, detail: c.details.join("\n") };
};

describe("next-playlist-form eval", () => {
  it("next-playlist-form: solution passes", async () => {
    const r = await grade(task, join(here, "solution"));
    expect(r.criteria.filter((c) => !c.pass)).toEqual([]);
  });

  it("fixture fails", async () => {
    expect((await grade(task, join(here, "fixture"))).pass).toBe(false);
  });

  it("two primary buttons fail", async () => {
    const c = await crit(solutionWith((s) => s.replace('<Button asChild variant="subtle" color="gray">', '<Button asChild variant="filled">')), "structure");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("exactly one primary");
  });

  it("error page without aria-invalid fails", async () => {
    const c = await crit(solutionWith((s) => s.replace("invalid={nameError}", "invalid={false}")), "structure");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("aria-invalid");
  });

  it("a TSX syntax error fails with render failed", async () => {
    const c = await crit(solutionWith((s) => s.replace("export default", "export default {{")), "structure");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("render failed");
  });

  it("a page that uses next/link renders (next resolves from the work copy)", async () => {
    const dir = solutionWith((s) =>
      s.replace('import {\n  Button,', 'import Link from "next/link";\nimport {\n  Button,').replace('<Button asChild variant="subtle" color="gray"><a href="/playlists">Huỷ</a></Button>', '<Button asChild variant="subtle" color="gray"><Link href="/playlists">Huỷ</Link></Button>'),
    );
    const r = await grade(task, dir);
    expect(r.criteria.filter((c) => !c.pass)).toEqual([]);
  });
});

