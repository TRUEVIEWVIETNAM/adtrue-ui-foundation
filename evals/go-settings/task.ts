import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { processError, renderTimeout } from "../lib/timeout";
import { axeClean, renderedClean, sourcesClean, structure } from "../lib/criteria";
import type { EvalTask } from "../lib/types";

const SOURCES = ["templates/*.html"];

function render(work: string, saved: boolean): string {
  try {
    return execFileSync("go", ["run", ".", "-render", ...(saved ? ["-saved"] : [])], { cwd: work, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GOFLAGS: "-mod=mod" }, timeout: renderTimeout() });
  } catch (e) {
    throw processError("Go", e);
  }
}

const labelled = (doc: Document, el: Element | null) => {
  if (!el) return false;
  const id = el.getAttribute("id");
  return Boolean((id && doc.querySelector(`label[for="${id}"]`)) || el.closest("label") || el.getAttribute("aria-label"));
};

const task: EvalTask = {
  id: "go-settings",
  demo: "settings",
  sources: SOURCES,
  fixtureDir: join(import.meta.dirname, "fixture"),
  locked: ["main.go", "go.mod", "templates/layout.html"],
  async render(work) {
    return [
      { name: "settings", html: render(work, false) },
      { name: "saved", html: render(work, true) },
    ];
  },
  criteria: [
    sourcesClean(SOURCES),
    renderedClean(),
    structure("structure", ({ settings, saved }, raw) => {
      const main = settings.querySelector("main");
      const form = main?.querySelector('form[method="post" i]') ?? null;
      const card = form?.querySelector(".at-card") ?? form?.closest(".at-card") ?? null;
      const name = form?.querySelector('input[name][value="Công ty ATT Việt Nam"]') ?? null;
      const tz = form?.querySelector("select") ?? null;
      const sw = form?.querySelector('input[type="checkbox"][role="switch"]') ?? null;
      const html = raw.map((p) => p.html).join("\n");
      const savedAlert = saved.querySelector('main .at-alert--success[role="status"]');
      return [
        /<script[\s>]/i.test(html) ? "no <script> allowed (no JavaScript, CSP 'self')" : "",
        /\sstyle\s*=/i.test(html) ? "no style= attributes allowed (CSP 'self')" : "",
        /\son[a-z]+\s*=/i.test(html) ? "no inline event handlers (on…=) allowed" : "",
        form ? "" : "no form with method=post in <main>",
        card && card.querySelector(".at-card__title") ? "" : "the settings block must be an .at-card with a title",
        name && labelled(settings, name) ? "" : "no labelled name input showing the current name",
        tz && labelled(settings, tz) ? "" : "no labelled time zone select",
        tz?.querySelector('option[value="Asia/Ho_Chi_Minh"][selected]') ? "" : "the time zone select does not show the current value (selected)",
        sw && labelled(settings, sw) ? "" : "notifications: no labelled switch (input type=checkbox role=switch)",
        sw?.hasAttribute("checked") ? "" : "notifications: the switch is not checked although Notify is true",
        form?.querySelector('.at-btn--primary[type="submit"], button.at-btn--primary:not([type])') ? "" : "no primary submit button",
        settings.querySelector("main .at-alert") ? "settings: shows an alert before saving" : "",
        savedAlert ? "" : "saved: no .at-alert--success with role=status after saving",
      ];
    }),
    axeClean(),
  ],
};
export default task;
