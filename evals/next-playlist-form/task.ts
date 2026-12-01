import { execFileSync } from "node:child_process";
import { copyFileSync } from "node:fs";
import { join } from "node:path";
import { processError, renderTimeout } from "../lib/timeout";
import { axeClean, renderedClean, sourcesClean, structure } from "../lib/criteria";
import type { EvalTask } from "../lib/types";

const here = import.meta.dirname;
const SOURCES = ["app/**/*.tsx"];

function render(work: string, state: "new" | "error"): string {
  try {
    return execFileSync(process.execPath, ["--import", "tsx", join(here, "render.tsx"), work, state], {
      encoding: "utf8",
      cwd: work,
      stdio: ["ignore", "pipe", "pipe"],
      timeout: renderTimeout(),
      // Resolve only through evals/node_modules (pnpm exec's NODE_PATH would expose every hoisted package).
      env: { ...process.env, NODE_PATH: "" },
    });
  } catch (e) {
    throw processError("TSX", e);
  }
}

const label = (doc: Document, control: Element | null) => {
  if (!control) return false;
  const id = control.getAttribute("id");
  return Boolean((id && doc.querySelector(`label[for="${id}"]`)) || control.getAttribute("aria-label") || control.getAttribute("aria-labelledby") || control.closest("label"));
};

const task: EvalTask = {
  id: "next-playlist-form",
  demo: "form",
  sources: SOURCES,
  async render(work) {
    // Next.js compiles JSX itself (tsconfig "jsx": "preserve"); the copy gets the automatic runtime instead.
    copyFileSync(join(here, "tsconfig.render.json"), join(work, "tsconfig.json"));
    return (["new", "error"] as const).map((name) => ({ name, html: render(work, name) }));
  },
  criteria: [
    sourcesClean(SOURCES),
    renderedClean(),
    structure("structure", ({ new: page, error }) => {
      const form = page.querySelector("main form");
      const name = form?.querySelector('input[name="name"]') ?? null;
      const screens = form?.querySelectorAll('fieldset input[type="checkbox"][name], .at-multiselect') ?? [];
      const date = form?.querySelector('input[type="date"]') ?? null;
      const primaries = page.querySelectorAll("main .at-btn--primary");
      const errName = error.querySelector('main input[name="name"]');
      const describedBy = (errName?.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
      const errText = describedBy.map((id) => error.getElementById(id)?.textContent?.trim()).filter(Boolean);
      return [
        form ? "" : "no <form> in <main>",
        form && (form.getAttribute("method") ?? "").toLowerCase() === "post" && form.getAttribute("action") ? "" : "the form needs method=post and an action (works without JavaScript)",
        name && name.hasAttribute("required") && label(page, name) ? "" : "the playlist name input (name=name) must be required and labelled",
        form?.querySelector("textarea") && label(page, form.querySelector("textarea")) ? "" : "no labelled description textarea",
        screens.length && (form?.querySelector("fieldset legend") || form?.querySelector(".at-multiselect")) ? "" : "screens: a checkbox group in a fieldset with a legend, or an at-multiselect",
        date && label(page, date) ? "" : "no labelled start date (input type=date)",
        primaries.length === 1 && (primaries[0].getAttribute("type") === "submit" || primaries[0].tagName === "BUTTON" && !primaries[0].getAttribute("type")) ? "" : `exactly one primary button, the submit (found ${primaries.length})`,
        errName?.getAttribute("aria-invalid") === "true" ? "" : "error: the name input needs aria-invalid=true",
        errText.length ? "" : "error: the name input's aria-describedby must point at the error text",
      ];
    }),
    axeClean(),
  ],
};
export default task;
