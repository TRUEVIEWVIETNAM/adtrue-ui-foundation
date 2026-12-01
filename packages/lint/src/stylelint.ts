import stylelint from "stylelint";
import { scanFile } from "./scan";

/** Stylelint plugin: runs the same rules as `adtrue-ui check` on the whole stylesheet. */
const ruleName = "adtrue/check";
const messages = stylelint.utils.ruleMessages(ruleName, { finding: (text: string) => text });

const rule: stylelint.Rule = (primary) => (root, result) => {
  if (!primary) return;
  const file = root.source?.input.file ?? "input.css";
  const path = /\.(s?css)$/i.test(file) ? file : `${file}.css`;
  for (const f of scanFile(path, root.toString())) {
    stylelint.utils.report({
      ruleName,
      result,
      node: root,
      message: messages.finding(`${f.ruleId} ${f.message}${f.fix ? ` Fix: ${f.fix}` : ""}`),
      start: { line: f.line, column: f.column },
      end: { line: f.line, column: f.column + 1 },
      severity: f.level === "warn" ? "warning" : "error",
    });
  }
};
rule.ruleName = ruleName;
rule.messages = messages;

export const plugin = stylelint.createPlugin(ruleName, rule);

/** `stylelint.config.mjs`: `export { default } from "@adtrue/lint/stylelint";` (or extend it). */
const config: stylelint.Config = { plugins: [plugin], rules: { [ruleName]: true } };
export default config;
