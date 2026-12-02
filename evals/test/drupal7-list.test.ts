import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import task from "../drupal7-list/task";
import { grade } from "../lib/grade";

const here = join(__dirname, "..", "drupal7-list");
const TPL = "templates/screen-list.tpl.php";
function solutionWith(edit: (s: string) => string): string {
  const dir = mkdtempSync(join(tmpdir(), "at-eval-list-"));
  cpSync(join(here, "solution"), dir, { recursive: true });
  const p = join(dir, TPL);
  const before = readFileSync(p, "utf8");
  const after = edit(before);
  expect(after, "edit changed nothing").not.toBe(before);
  writeFileSync(p, after);
  return dir;
}
const detail = async (dir: string, name: string) => {
  const r = await grade(task, dir);
  const c = r.criteria.find((x) => x.name === name)!;
  return { pass: c.pass, detail: c.details.join("\n"), report: r };
};

describe("drupal7-list eval", () => {
  it("drupal7-list: solution passes", async () => {
    const r = await grade(task, join(here, "solution"));
    expect(r.criteria.filter((c) => !c.pass)).toEqual([]);
  });

  it("fixture fails", async () => {
    expect((await grade(task, join(here, "fixture"))).pass).toBe(false);
  });

  it("pager links that drop the filter fail", async () => {
    const c = await detail(solutionWith((s) => s.replace("$pager_query = ", "$pager_query = '' . substr(").replace("http_build_query($query);", "http_build_query($query), 0, 0);")), "structure");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("keep the filters");
  });

  it("empty page without empty state fails", async () => {
    const c = await detail(solutionWith((s) => s.replace('class="at-empty"', 'class="at-stack"')), "structure");
    expect(c.pass).toBe(false);
    expect(c.detail).toContain("empty: no .at-empty");
  });

  it("controls tied to the filter form with form= count as part of it", async () => {
    // Move the status field and the submit button after the form, linked with the form attribute (valid HTML, works without JS).
    const dir = solutionWith((s) =>
      s
        .replace('<form class="at-stack at-stack--row at-stack--wrap at-stack--align-end at-stack--gap-3" method="get"', '<div class="at-stack at-stack--row at-stack--wrap at-stack--align-end at-stack--gap-3"><form id="flt" method="get"')
        .replace('placeholder="Tên màn hình…"></div>\n    </div>', 'placeholder="Tên màn hình…"></div>\n    </div></form>')
        .replace('<select class="at-select__control" id="f-status" name="status">', '<select class="at-select__control" id="f-status" name="status" form="flt">')
        .replace('<button class="at-btn" type="submit">Lọc</button>\n  </form>', '<button class="at-btn" type="submit" form="flt">Lọc</button>\n  </div>'),
    );
    const html = readFileSync(join(dir, TPL), "utf8");
    expect(html).toContain('form="flt"');
    expect(html).toContain("</div></form>");
    const c = await detail(dir, "structure");
    expect(c.detail).toBe("ok");
  });

  it("a render that never ends fails with a timeout instead of hanging the grader", async () => {
    const dir = solutionWith((s) => s.replace("<?php\n/**", "<?php\nwhile (true) {}\n/**"));
    process.env.EVAL_RENDER_TIMEOUT_MS = "3000";
    try {
      const c = (await grade(task, dir)).criteria.find((x) => x.name === "structure")!;
      expect(c.pass).toBe(false);
      expect(c.details.join("\n")).toMatch(/render failed: .*(timed out|ETIMEDOUT)/i);
    } finally {
      delete process.env.EVAL_RENDER_TIMEOUT_MS;
    }
  }, 60000);
});

