import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { components } from "../../css/src/components";
import { isClientComponent } from "./static-components";
import { normalizeHtml } from "./normalize";
import { scanFile } from "../../lint/src/scan";

const examplesDir = join(__dirname, "..", "examples");
const htmlDir = (c: string) => join(__dirname, "..", "..", "css", "src", "components", c, "examples");
const withReact = components.filter((c) => existsSync(join(examplesDir, c.name)));

// React sets autofocus (Confirm's Cancel) through a ref, never in the markup; the browser parity tests cover it.
const noAutofocus = (html: string) => html.replace(/ autofocus=""/g, "");

describe("static parity: React markup equals the HTML examples", () => {
  for (const c of withReact.filter((x) => !isClientComponent(x))) {
    for (const ex of c.examples) {
      it(`${c.name}/${ex.file}`, async () => {
        const mod = await import(join(examplesDir, c.name, ex.file.replace(/\.html$/, ".tsx")));
        const react = renderToStaticMarkup(createElement(mod.default));
        expect(normalizeHtml(react)).toBe(noAutofocus(normalizeHtml(readFileSync(join(htmlDir(c.name), ex.file), "utf8"))));
      });
    }
  }

  it("every React example folder has one file per HTML example", () => {
    for (const c of withReact) {
      const tsx = readdirSync(join(examplesDir, c.name)).sort();
      expect(tsx, c.name).toEqual(c.examples.map((e) => e.file.replace(/\.html$/, ".tsx")).sort());
    }
  });

  it("every registry component has React examples for every HTML example", () => {
    const missing = components.filter((c) => !existsSync(join(examplesDir, c.name))).map((c) => c.name);
    expect(missing).toEqual([]);
  });

  describe("adtrue-ui check finds no problem in React markup", () => {
    for (const c of withReact) {
      for (const ex of c.examples) {
        it(`${c.name}/${ex.file}`, async () => {
          const mod = await import(join(examplesDir, c.name, ex.file.replace(/\.html$/, ".tsx")));
          const html = renderToStaticMarkup(createElement(mod.default));
          // A deprecated component's own examples keep their old markup (spec 2026-12-18-own-components-review §3.2).
          expect(scanFile(`${c.name}-${ex.file}`, html).filter((x) => !(c.deprecatedComponent && x.ruleId === "AT-DEPRECATED-01"))).toEqual([]);
        });
      }
    }
  });
});
