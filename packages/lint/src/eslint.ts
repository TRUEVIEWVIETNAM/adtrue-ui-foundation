import type { ESLint, Linter, Rule } from "eslint";
import { scanFile } from "./scan";

/** ESLint rules: the same checks as `adtrue-ui check` on the whole file; ESLint sets severity per rule, so errors and warnings are two rules. */
function rule(level: "error" | "warn"): Rule.RuleModule {
  return {
    meta: { type: "problem", docs: { description: `AdTRUE UI design system rules, ${level} level (same as adtrue-ui check)` }, schema: [] },
    create(context) {
      return {
        "Program:exit"() {
          for (const f of scanFile(context.filename, context.sourceCode.text)) {
            if (f.level !== level) continue;
            context.report({
              loc: { start: { line: f.line, column: Math.max(0, f.column - 1) }, end: { line: f.line, column: f.column } },
              message: `${f.ruleId} ${f.message}${f.fix ? ` Fix: ${f.fix}` : ""}`,
            });
          }
        },
      };
    },
  };
}

export const plugin: ESLint.Plugin = { meta: { name: "@adtrue/lint" }, rules: { check: rule("error"), "check-warnings": rule("warn") } };

/**
 * `eslint.config.mjs`: `import adtrue from "@adtrue/lint/eslint"; export default [...yourConfig, ...adtrue];`
 * TypeScript files need your own TS parser (typescript-eslint); this config only enables JSX parsing.
 */
const config: Linter.Config[] = [
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: { adtrue: plugin },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: { "adtrue/check": "error", "adtrue/check-warnings": "warn" },
  },
];
export default config;
