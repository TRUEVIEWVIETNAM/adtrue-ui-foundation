import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

describe("public types", () => {
  it("wrappers of TreeSelect compile", { timeout: 60_000 }, () => {
    const config = ts.getParsedCommandLineOfConfigFile(join(__dirname, "..", "tsconfig.build.json"), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => expect(d).toBeUndefined() })!;
    const program = ts.createProgram([join(__dirname, "types", "tree-select.tsx")], { ...config.options, rootDir: undefined, declaration: false, noEmit: true });
    expect(ts.getPreEmitDiagnostics(program).map((d) => `${d.start}: ${ts.flattenDiagnosticMessageText(d.messageText, " ").slice(0, 200)}`)).toEqual([]);
  });
});
