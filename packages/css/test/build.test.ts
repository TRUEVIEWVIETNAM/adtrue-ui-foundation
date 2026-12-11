import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

const dist = join(__dirname, "..", "dist");
const read = (f: string) => readFileSync(join(dist, f), "utf8");
const cssFiles = () => readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith(".css"));

describe("@adtrue/css dist", () => {
  it("dist files exist", () => {
    expect(existsSync(join(dist, "examples", "harness.html")), "harness must not ship").toBe(false);
    for (const f of ["adtrue.css", "adtrue.min.css", "adtrue-reset.css", "brand/logo.png", "brand/logo-mark.png", "icons/sprite.svg", "adtrue.js", "adtrue.esm.js"]) {
      expect(existsSync(join(dist, f)), f).toBe(true);
    }
    expect(readdirSync(join(dist, "fonts")).filter((f) => f.endsWith(".woff2"))).toHaveLength(3);
  });

  it("no external urls", () => {
    for (const f of cssFiles()) {
      const css = read(f);
      expect(css, f).not.toMatch(/url\(\s*["']?https?:/i);
      expect(css, f).not.toMatch(/@import\s+(url\()?\s*["']?https?:/i);
    }
  });

  it("font urls are relative and exist", () => {
    for (const f of cssFiles()) {
      for (const m of read(f).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
        // Inline data (icon masks) is not a file.
        if (m[1].startsWith("data:")) continue;
        expect(existsSync(resolve(dirname(join(dist, f)), m[1])), `${f}: ${m[1]}`).toBe(true);
      }
    }
  });

  it("no bare element selectors outside .at-root", () => {
    const root = postcss.parse(read("adtrue.css"));
    const bad: string[] = [];
    root.walkRules((rule) => {
      if (rule.parent?.type === "atrule" && /keyframes/.test((rule.parent as postcss.AtRule).name)) return;
      for (const sel of rule.selectors) {
        const s = sel.trim();
        if (s === ":root" || s.startsWith(":root") || s.startsWith("html[data-theme")) continue;
        if (/^[a-z]/i.test(s) || /^\*/.test(s)) bad.push(s);
        else if (/^\.at-root\b/.test(s) === false && /(^|[\s>+~])(html|body|button|table|a|input|select|textarea)\b/.test(s) && !s.includes(".at-")) bad.push(s);
      }
    });
    expect(bad).toEqual([]);
  });

  it(".at-root and .at-icon are unlayered single-class rules", () => {
    const root = postcss.parse(read("adtrue.css"));
    const found: Record<string, string> = {};
    root.walkRules((rule) => {
      if (rule.selector === ".at-root" || rule.selector === ".at-icon") found[rule.selector] = rule.parent?.type ?? "";
    });
    expect(found).toEqual({ ".at-root": "root", ".at-icon": "root" });
    expect(read("adtrue.css")).toMatch(/\.at-icon\s*{[^}]*stroke:\s*currentColor/);
  });

  it("reset keeps icons inline", () => {
    expect(read("adtrue-reset.css")).not.toMatch(/(^|[,\s])svg\s*[,{]/m);
    expect(read("adtrue-reset.css")).toContain("svg:not(.at-icon)");
  });

  it("inter declared with unicode ranges", () => {
    const faces = [...read("adtrue.css").matchAll(/@font-face\s*{([^}]*)}/g)].map((m) => m[1]);
    const inter = faces.filter((f) => /font-family:\s*["']?Inter["']?/.test(f));
    expect(inter).toHaveLength(3);
    for (const f of inter) expect(f).toContain("unicode-range");
  });
});
