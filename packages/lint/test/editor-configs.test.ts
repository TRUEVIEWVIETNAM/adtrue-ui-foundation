import { Linter } from "eslint";
import stylelint from "stylelint";
import { describe, expect, it } from "vitest";
import eslintConfig from "../src/eslint";
import stylelintConfig from "../src/stylelint";

describe("stylelint config", () => {
  it("stylelint reports AT-COLOR-01 on a raw hex", async () => {
    const r = await stylelint.lint({ code: ".x {\n  color: #fff;\n}\n", codeFilename: "a.css", config: stylelintConfig });
    const w = r.results[0].warnings;
    expect(w.some((x) => x.text.includes("AT-COLOR-01"))).toBe(true);
    expect(w.find((x) => x.text.includes("AT-COLOR-01"))?.line).toBe(2);
  });

  it("stylelint passes token CSS", async () => {
    const r = await stylelint.lint({ code: ".x { color: var(--at-color-text); }\n", codeFilename: "a.css", config: stylelintConfig });
    expect(r.results[0].warnings).toEqual([]);
  });
});

describe("eslint config", () => {
  const linter = new Linter({ configType: "flat" });

  it("eslint reports AT-CLASS-01 on an unknown modifier", () => {
    const code = 'export const A = () => (\n  <div className="at-btn at-btn--huge" />\n);\n';
    const msgs = linter.verify(code, eslintConfig, "a.tsx");
    const m = msgs.find((x) => x.message.includes("AT-CLASS-01"));
    expect(m, JSON.stringify(msgs)).toBeDefined();
    expect(m?.line).toBe(2);
  });

  it("eslint passes registry classes", () => {
    const msgs = linter.verify('export const A = () => <div className="at-btn at-btn--primary" />;\n', eslintConfig, "a.tsx");
    expect(msgs).toEqual([]);
  });

  it("eslint reports warn-level rules as warnings, like adtrue-ui check", () => {
    const msgs = linter.verify('export const A = () => <div style={{ borderRadius: "3px" }} />;\n', eslintConfig, "a.tsx");
    const radius = msgs.find((x) => x.message.includes("AT-RADIUS-01"));
    expect(radius, JSON.stringify(msgs)).toBeDefined();
    expect(radius?.severity).toBe(1);
    expect(msgs.find((x) => x.message.includes("AT-STYLE-01"))?.severity).toBe(2);
  });
});

