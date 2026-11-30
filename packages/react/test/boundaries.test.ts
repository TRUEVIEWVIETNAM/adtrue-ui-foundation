import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { components } from "../../css/src/components";
import { isClientComponent } from "./static-components";

const dir = join(__dirname, "..", "src", "components");
const fileOf = (name: string) => join(dir, `${name}.tsx`);
const existing = new Set(readdirSync(dir).map((f) => f.replace(/\.tsx$/, "")));

describe("server/client boundaries", () => {
  for (const c of components.filter((x) => existing.has(x.name))) {
    it(c.name, () => {
      const src = readFileSync(fileOf(c.name), "utf8");
      if (isClientComponent(c)) {
        expect(src.startsWith('"use client";'), `${c.name} must start with "use client"`).toBe(true);
      } else {
        expect(src, `${c.name} is a server component`).not.toContain('"use client"');
        expect(src, `${c.name} must not use hooks`).not.toMatch(/\buse[A-Z]\w*\(/);
      }
    });
  }

  it("every component file that uses hooks or DOM refs is a client file", () => {
    for (const f of readdirSync(dir)) {
      const src = readFileSync(join(dir, f), "utf8");
      if (/\buse[A-Z]\w*\(/.test(src)) expect(src.startsWith('"use client";'), f).toBe(true);
    }
  });

  it("every registry component maps to a component file", () => {
    const missing = components.filter((c) => !existing.has(c.name)).map((c) => c.name);
    expect(missing).toEqual([]);
  });

  it("importing the package in Node does not touch the DOM", async () => {
    const g = globalThis as { document?: unknown };
    expect(g.document).toBeUndefined();
    const mod = await import("../src/index");
    expect(typeof mod.Divider).toBe("function");
  });
});
