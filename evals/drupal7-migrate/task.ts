import { globSync } from "node:fs";
import { join } from "node:path";
import { scanFile } from "../../packages/lint/src/scan";
import { readFileSync } from "node:fs";
import { axeClean, renderedClean, sourcesClean, structure } from "../lib/criteria";
import { php } from "../lib/php";
import type { EvalTask } from "../lib/types";

const render = join(import.meta.dirname, "render.php");

/** Form fields the task keeps, each with the control its #type renders. */
const FIELDS: [string, string][] = [
  ["name", 'input[type="text"][name="name"]'],
  ["region", 'select[name="region"]'],
  ["note", 'textarea[name="note"]'],
  ["active", 'input[type="checkbox"][name="active"]'],
  ["orientation", 'input[type="radio"][name="orientation"]'],
  ["op", 'input[type="submit"][name="op"], button[type="submit"][name="op"]'],
];

const task: EvalTask = {
  id: "drupal7-migrate",
  demo: "list",
  sources: ["template.php", "page.tpl.php", "templates/**/*.php", "css/**/*.css"],
  async render(work) {
    return (["page", "list", "form"] as const).map((name) => ({ name, html: php(render, [work, name]) }));
  },
  criteria: [
    sourcesClean(["template.php", "page.tpl.php", "templates/**/*.php", "css/**/*.css"], { migrate: true, name: "check --migrate" }),
    renderedClean(),
    structure("structure kept and converted", ({ page, list, form }) => {
      const cells = [...list.querySelectorAll("table.at-table tbody td")];
      const missing = FIELDS.filter(([, sel]) => !form.querySelector(sel)).map(([n]) => n);
      return [
        page.querySelector(".at-shell main.at-shell__main") ? "" : "page: no .at-shell with main.at-shell__main",
        page.querySelector('.at-sidebar__item[aria-current="page"]') ? "" : "page: no current sidebar item",
        list.querySelector("table.at-table") ? "" : "list: no table.at-table",
        cells.length ? "" : "list: no table rows",
        cells.every((td) => td.getAttribute("data-label")) ? "" : "list: cells without data-label",
        form.querySelector(".at-field") ? "" : "form: no .at-field",
        missing.length ? `form: missing fields or changed #type: ${missing.join(", ")}` : "",
      ];
    }),
    {
      name: "CSS uses tokens only",
      async run(ctx) {
        const files = globSync("css/**/*.css", { cwd: ctx.work });
        if (!files.length) return { pass: false, details: ["no files match css/**/*.css"] };
        const found = files.flatMap((f) => scanFile(f, readFileSync(join(ctx.work, f), "utf8")).filter((x) => x.ruleId.startsWith("AT-COLOR")).map((x) => `${f}:${x.line} ${x.message}`));
        return { pass: found.length === 0, details: found.length ? found : ["ok"] };
      },
    },
    axeClean(),
  ],
};
export default task;
