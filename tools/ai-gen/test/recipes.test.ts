import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { scanFile } from "../../../packages/lint/src/scan";
import { generateAi, loadInputs } from "../src/generate";
import { releaseUrl, tarballName } from "../../release/assets";

const repo = join(__dirname, "..", "..", "..");
const files = generateAi(loadInputs(repo));
const STACKS = ["nextjs-app-router", "nextjs-tailwind-v4", "drupal7-tabler", "go-html-template", "codeigniter-laravel", "static-html"];
const SECTIONS = ["Install", "Load", "Page shell", "Forms", "Behaviors / JavaScript", "Check", "Pitfalls"];
const EXT: Record<string, string> = { html: "x.html", tsx: "x.tsx", php: "x.tpl.php", blade: "x.blade.php", gohtml: "x.gohtml" };
const blocks = (md: string) => [...md.matchAll(/```([\w-]*)[^\n]*\n([\s\S]*?)```/g)].map((m) => ({ lang: m[1], code: m[2] }));
const recipe = (s: string) => files[`recipes/${s}.md`];
const hasGo = spawnSync("go", ["version"]).status === 0;

describe("ai/recipes", () => {
  it("every recipe has the fixed sections", () => {
    for (const s of STACKS) {
      expect(recipe(s), s).toBeTruthy();
      for (const h of SECTIONS) expect(recipe(s), `${s}: ## ${h}`).toContain(`\n## ${h}\n`);
    }
  });

  it("Next.js recipes install from the release URLs, with @adtrue/lint as a dev dependency", () => {
    const v = loadInputs(repo).version;
    const md = recipe("nextjs-app-router");
    for (const p of ["react", "css", "js", "icons"] as const) expect(md, p).toContain(releaseUrl(v, tarballName(p, v)));
    expect(md).toContain(`pnpm add -D ${releaseUrl(v, tarballName("lint", v))}`);
    expect(md).not.toContain("./vendor/adtrue-react");
    expect(recipe("nextjs-tailwind-v4")).toContain(releaseUrl(v, tarballName("tokens", v)));
  });

  it("server-rendered recipes run the checker shipped in the dist zip", () => {
    const v = loadInputs(repo).version;
    for (const s of ["drupal7-tabler", "go-html-template", "codeigniter-laravel", "static-html", "migrate-from-tabler-bootstrap"]) {
      expect(recipe(s), s).not.toContain("npx --no-install adtrue-ui");
      expect(recipe(s), s).toContain(`node vendor/adtrue-ui-${v}/bin/adtrue-ui.mjs check`);
    }
  });

  it("Next.js recipes show the Stylelint and ESLint configs", () => {
    for (const s of ["nextjs-app-router", "nextjs-tailwind-v4"]) {
      expect(recipe(s), s).toContain('from "@adtrue/lint/stylelint"');
      expect(recipe(s), s).toContain('from "@adtrue/lint/eslint"');
    }
  });

  it("every code block in recipes is clean of adtrue-ui check", () => {
    for (const s of STACKS) for (const b of blocks(recipe(s))) if (EXT[b.lang]) expect(scanFile(`${s}.${EXT[b.lang]}`, b.code), `${s} ${b.lang}`).toEqual([]);
  });

  it("next recipe config compiles", () => {
    const block = blocks(recipe("nextjs-app-router")).find((b) => b.code.includes("NextConfig"));
    const real = readFileSync(join(repo, "apps", "demo-next", "next.config.ts"), "utf8").split("\n").filter((l) => !l.includes("distDir")).join("\n");
    expect(block?.code.trim()).toBe(real.trim());
  });

  it("tailwind recipe input equals the tested tailwind consumer fixture", () => {
    const fixture = readFileSync(join(repo, "tests", "fixtures", "tailwind-consumer", "input.css"), "utf8").trim();
    expect(blocks(recipe("nextjs-tailwind-v4")).some((b) => b.lang === "css" && b.code.trim() === fixture)).toBe(true);
  });

  it.runIf(hasGo)("go recipe template parses with html/template", () => {
    const tpl = blocks(recipe("go-html-template")).find((b) => b.lang === "gohtml");
    expect(tpl).toBeTruthy();
    const dir = mkdtempSync(join(tmpdir(), "at-go-"));
    writeFileSync(join(dir, "page.gohtml"), tpl!.code);
    writeFileSync(join(dir, "main.go"), 'package main\nimport ("html/template"; "os")\nfunc main(){ t := template.Must(template.ParseFiles(os.Args[1])); _ = t }\n');
    execFileSync("go", ["run", join(dir, "main.go"), join(dir, "page.gohtml")], { cwd: dir, env: { ...process.env, GO111MODULE: "off" } });
  });

  it("recipes never load assets from http(s)", () => {
    for (const s of STACKS) for (const b of blocks(recipe(s))) expect(b.code, s).not.toMatch(/(?:src|href)=["']https?:|url\(\s*["']?https?:|@import\s+["']https?:/);
  });

  it("rules.md points React users to the recipe and has no broken inline code", () => {
    const rules = files["rules.md"];
    expect(rules).toContain("recipes/nextjs-app-router.md");
    const section = rules.slice(rules.indexOf("## React / Next.js"), rules.indexOf("## Visual direction"));
    for (const line of section.split("\n").filter((l) => !l.startsWith("```"))) expect((line.match(/`/g) ?? []).length % 2, line).toBe(0);
  });

  it("llms.txt lists the recipes", () => {
    for (const s of STACKS) expect(files["llms.txt"]).toContain(`./recipes/${s}.md`);
  });
});
