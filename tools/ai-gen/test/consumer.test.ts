import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { rules } from "../../../packages/lint/src/rules";
import { TOP_RULES, generateAi, loadInputs } from "../src/generate";

const repo = join(__dirname, "..", "..", "..");
const files = generateAi(loadInputs(repo));
const frontMatter = (body: string) => {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(body);
  return m ? m[1] : null;
};

describe("ai/consumer starter kit", () => {
  it("consumer AGENTS.md lists the ten top rules", () => {
    const md = files["consumer/AGENTS.md"];
    expect(TOP_RULES.length).toBe(10);
    for (const id of TOP_RULES) {
      expect(rules.some((r) => r.id === id), id).toBe(true);
      expect(md, id).toContain(id);
    }
    expect(md).toContain("{{AI_DIR}}/llms.txt");
    expect(md).toContain("adtrue-ui check");
  });

  it("SKILL.md is a valid skill", () => {
    const md = files["consumer/skills/adtrue-ui/SKILL.md"];
    expect(md.split("\n")[0]).toBe("---");
    const fm = frontMatter(md)!;
    expect(fm).toMatch(/^name: adtrue-ui$/m);
    const desc = /^description: (.+)$/m.exec(fm)?.[1] ?? "";
    expect(desc.length).toBeGreaterThan(0);
    expect(desc.length).toBeLessThanOrEqual(1024);
    const body = md.slice(md.indexOf("\n---\n", 4) + 5);
    const steps = ["patterns/", "Build", "{{CLI}} check", "0 errors"].map((s) => body.indexOf(s));
    expect(steps.every((i) => i >= 0), JSON.stringify(steps)).toBe(true);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
  });

  it("cursor rule has globs", () => {
    const fm = frontMatter(files["consumer/cursor/adtrue-ui.mdc"])!;
    expect(fm).toContain("globs: **/*.{tsx,jsx,html,php,tpl.php,blade.php,tmpl,gohtml,css}");
  });

  it("front matter comes first in patterns", () => {
    for (const [name, body] of Object.entries(files)) {
      if (name.startsWith("patterns/")) expect(body.split("\n")[0], name).toBe("---");
    }
  });

  it("every starter kit file tells the AI how to check for and install a new version", () => {
    for (const f of ["consumer/AGENTS.md", "consumer/skills/adtrue-ui/SKILL.md", "consumer/cursor/adtrue-ui.mdc"]) {
      const md = files[f];
      const steps = ["{{CLI}} outdated", "{{CLI}} upgrade", "init", "--migrate"].map((s) => md.indexOf(s, md.indexOf("{{CLI}} outdated")));
      expect(steps.every((i) => i >= 0), `${f}: ${JSON.stringify(steps)}`).toBe(true);
      expect([...steps].sort((a, b) => a - b), f).toEqual(steps);
      expect(md, f).toMatch(/not on the npm registry/);
      expect(md, f).toContain("release notes");
    }
    expect(frontMatter(files["consumer/skills/adtrue-ui/SKILL.md"])).toMatch(/^description: .*(upgrade|new version)/m);
  });

  it("llms.txt explains upgrading", () => {
    const llms = files["llms.txt"];
    expect(llms).toContain("## Upgrade");
    expect(llms).toContain("adtrue-ui outdated");
    expect(llms).toContain("adtrue-ui upgrade");
  });

  it("llms.txt links the starter kit", () => {
    expect(files["llms.txt"]).toContain("](./consumer/AGENTS.md)");
    expect(files["llms.txt"]).toContain("](./consumer/skills/adtrue-ui/SKILL.md)");
  });
});
