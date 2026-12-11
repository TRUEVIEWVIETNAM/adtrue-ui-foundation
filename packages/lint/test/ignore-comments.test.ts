import { describe, expect, it } from "vitest";
import { applyIgnoreComments } from "../src/ignore-comments";
import { legacyFindings } from "../src/migrate";
import { scanFile } from "../src/scan";

const migrate = (file: string, text: string) => applyIgnoreComments(text, legacyFindings(file, text)).map((f) => `${f.line}:${f.ruleId}`);

describe("adtrue-ui-ignore-next-line (B3)", () => {
  it("the feedback example: code that strips legacy classes is not reported", () => {
    const php = "<?php\n// adtrue-ui-ignore-next-line AT-MIGRATE-01\n$own = array_diff($own, array('btn', 'btn-primary'));\n$x['#attributes']['class'] = array('btn');\n";
    expect(migrate("theme.inc", php)).toEqual(["4:AT-MIGRATE-01"]);
  });

  it("without a rule ID every rule is skipped on the next line only", () => {
    const html = '<!-- adtrue-ui-ignore-next-line -->\n<div class="btn" style="color:#f00"></div>\n<div style="color:#f00"></div>\n';
    expect(scanFile("x.html", html).map((f) => `${f.line}:${f.ruleId}`)).toEqual(["3:AT-COLOR-01", "3:AT-STYLE-01"]);
    expect(migrate("x.html", html)).toEqual([]);
  });

  it("a named rule leaves the other rules on that line", () => {
    const css = "/* adtrue-ui-ignore-next-line AT-SPACE-01 */\n.x { padding: 13px; color: #f00; }\n";
    expect(scanFile("x.css", css).map((f) => f.ruleId)).toEqual(["AT-COLOR-01"]);
  });

  it("every comment form is read", () => {
    for (const c of ["// adtrue-ui-ignore-next-line", "/* adtrue-ui-ignore-next-line */", "<!-- adtrue-ui-ignore-next-line -->", "{# adtrue-ui-ignore-next-line #}", "<?php // adtrue-ui-ignore-next-line ?>"]) {
      expect(migrate("x.tpl.php", `${c}\n<a class="btn">x</a>\n`), c).toEqual([]);
    }
  });

  it("an unknown rule ID is a warning (AT-IGNORE-01)", () => {
    const f = scanFile("x.css", "/* adtrue-ui-ignore-next-line AT-FOO-99 */\n.x { color: var(--at-color-text); }\n");
    expect(f.map((x) => [x.ruleId, x.level, x.line])).toEqual([["AT-IGNORE-01", "warn", 1]]);
    expect(f[0].message).toContain("AT-FOO-99");
  });
});
