import { join } from "node:path";
import { axeClean, renderedClean, sourcesClean, structure } from "../lib/criteria";
import { php } from "../lib/php";
import type { EvalTask } from "../lib/types";

const render = join(import.meta.dirname, "render.php");
const SOURCES = ["templates/**/*.php", "css/**/*.css"];

/** Every paging link keeps search and status (the "list" state filters by search=LED, status=online). */
function pagerKeepsFilters(list: Document): string {
  const links = [...list.querySelectorAll(".at-pagination a[href]")].map((a) => a.getAttribute("href") ?? "");
  if (!links.length) return "list: no paging links";
  const lost = links.filter((h) => !/[?&]search=LED(&|$)/.test(h.replace(/&amp;/g, "&")) || !/[?&]status=online(&|$)/.test(h.replace(/&amp;/g, "&")));
  return lost.length ? `list: paging links must keep the filters (search, status): ${lost.join(", ")}` : "";
}

/** First control matching `sel` that belongs to `form`: inside it, or tied to it with form="<id>" (HTML form owner). */
function owned(list: Document, form: Element | null, sel: string): Element | null {
  if (!form) return null;
  const id = form.getAttribute("id");
  return form.querySelector(sel) ?? (id ? [...list.querySelectorAll(sel)].find((el) => el.getAttribute("form") === id) ?? null : null);
}

const task: EvalTask = {
  id: "drupal7-list",
  demo: "list",
  sources: SOURCES,
  fixtureDir: join(import.meta.dirname, "fixture"),
  locked: ["template.php", "page.tpl.php"],
  async render(work) {
    return (["list", "empty", "first"] as const).map((name) => ({ name, html: php(render, [work, name]) }));
  },
  criteria: [
    sourcesClean(SOURCES),
    renderedClean(),
    structure("structure", ({ list, empty, first }) => {
      const form = list.querySelector('form[method="get" i], form[method="GET"]');
      const cells = [...list.querySelectorAll("table.at-table tbody td")];
      return [
        list.querySelector(".at-page-header h1") ? "" : "list: no .at-page-header with an h1",
        form ? "" : "list: no GET filter form",
        owned(list, form, 'input[name="search"]') ? "" : "list: no search input named search in the filter form",
        owned(list, form, 'select[name="status"]') ? "" : "list: no status select named status in the filter form",
        owned(list, form, 'button[type="submit"], input[type="submit"]') ? "" : "list: the filter form has no submit button (filters must work without JavaScript)",
        owned(list, form, 'input[name="search"]')?.getAttribute("value") === "LED" ? "" : "list: the search box does not show the current search",
        owned(list, form, 'select[name="status"]')?.querySelector('option[value="online"][selected]') ? "" : "list: the status select does not show the current status",
        list.querySelector("table.at-table") ? "" : "list: no table.at-table",
        list.querySelectorAll('table.at-table th[scope="col"]').length >= 4 ? "" : "list: header cells need scope=col",
        cells.length && cells.every((td) => td.getAttribute("data-label")) ? "" : "list: every td needs data-label",
        list.querySelector("table.at-table .at-status, table.at-table .at-badge") ? "" : "list: status not shown with at-status / at-badge",
        list.querySelector('nav.at-pagination[aria-label] [aria-current="page"]') ? "" : "list: pagination needs aria-label and aria-current=page on the current page",
        pagerKeepsFilters(list),
        empty.querySelector(".at-empty") ? "" : "empty: no .at-empty empty state",
        empty.querySelector("table") ? "empty: shows a table with no rows" : "",
        first.querySelector(".at-pagination__prev[href]") ? "first: page 1 has a working previous link" : "",
        first.querySelector(".at-pagination__next[href]") ? "first: the last page has a working next link" : "",
      ];
    }),
    axeClean(),
  ],
};
export default task;
