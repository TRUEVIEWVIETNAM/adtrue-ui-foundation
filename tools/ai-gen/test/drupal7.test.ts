import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseHTML } from "linkedom";
import { scanFile } from "../../../packages/lint/src/scan";
import { legacyFindings } from "../../../packages/lint/src/migrate";
import { generateAi, loadInputs } from "../src/generate";
import map from "../../../packages/lint/src/migrate-map.json";

const repo = join(__dirname, "..", "..", "..");
const samples = join(repo, "tools", "ai-gen", "templates", "recipes", "drupal7");
const harness = join(__dirname, "drupal7");
/** Render through PHP CLI (missing PHP fails the test on purpose: CI installs it). */
const php = (script: string, ...args: string[]) => {
  const out = execFileSync("php", ["-d", "error_reporting=E_ALL", "-d", "display_errors=1", join(harness, script), ...args], { encoding: "utf8" });
  // A PHP warning or notice in the samples is a bug too.
  expect(out).not.toMatch(/(Warning|Notice|Deprecated|Fatal error): /);
  return out;
};
const files = generateAi(loadInputs(repo));
const guide = files["recipes/migrate-from-tabler-bootstrap.md"];

describe("Drupal 7 samples", () => {
  it("opted-in FAPI form renders at- markup that passes adtrue-ui check", () => {
    const html = php("render-form.php", "property");
    expect(scanFile("form.html", html)).toEqual([]);
    const { document } = parseHTML(`<!doctype html><html><body>${html}</body></html>`);
    const name = document.querySelector("#edit-name")!;
    expect(name.className).toContain("at-input");
    expect(document.querySelector('label.at-field__label[for="edit-name"]')).toBeTruthy();
    expect(name.getAttribute("aria-invalid")).toBe("true");
    const err = document.querySelector(".at-field__error")!;
    expect(name.getAttribute("aria-describedby")!.split(" ")).toContain(err.id);
    const note = document.querySelector("#edit-note")!;
    const hint = document.querySelector(".at-field__hint")!;
    expect(note.getAttribute("aria-describedby")!.split(" ")).toContain(hint.id);
    expect(document.querySelector(".at-select > select.at-select__control")).toBeTruthy();
    expect(document.querySelector("label.at-checkbox > input.at-checkbox__input")).toBeTruthy();
    expect(document.querySelector("fieldset.at-radio__group > legend.at-radio__legend")).toBeTruthy();
    expect(document.querySelector('button[type="submit"].at-btn.at-btn--filled')).toBeTruthy();
    // Core class names stay on the at-field wrapper: misc/states.js and autocomplete find fields by them.
    expect(document.querySelector("#edit-name")!.closest(".at-field.form-item.form-type-textfield.form-item-name")).toBeTruthy();
    expect(document.querySelector("#edit-orientation")!.closest(".at-field.form-item.form-type-radios.form-item-orientation.form-wrapper")).toBeTruthy();
  });

  it("the shipped Drupal 7 samples pass check --migrate", () => {
    for (const f of ["template.php", "page.tpl.php", "adtrue_ui.js"]) {
      const src = readFileSync(join(samples, f), "utf8");
      expect(legacyFindings(f, src).map((x) => `${f}:${x.line} ${x.message}`), f).toEqual([]);
    }
  });

  it("opted-in form passes check --migrate", () => {
    expect(legacyFindings("form.html", php("render-form.php", "property"))).toEqual([]);
  });

  const dom = (html: string) => parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;

  it("review: radio and checkbox options made by #process render at- markup (marked in #after_build)", () => {
    const html = php("render-form.php", "property", "more");
    expect(scanFile("form.html", html)).toEqual([]);
    expect(legacyFindings("form.html", html)).toEqual([]);
    const document = dom(html);
    const radios = [...document.querySelectorAll('input[type="radio"]')];
    expect(radios.length).toBe(2);
    for (const r of radios) expect(r.className).toBe("at-radio__input");
    const boxes = [...document.querySelectorAll('input[type="checkbox"]')];
    expect(boxes.length).toBe(4);
    for (const b of boxes) expect(b.className).toBe("at-checkbox__input");
    expect(document.querySelector('input[name="tags[led]"]')!.hasAttribute("checked")).toBe(true);
    expect(document.querySelector('input[name="tags[lcd]"]')!.hasAttribute("checked")).toBe(false);
    const group = document.querySelector('input[name="tags[led]"]')!.closest("fieldset.at-radio__group")!;
    expect(group.querySelector("legend.at-radio__legend")!.textContent).toContain("Nhãn");
    expect(readFileSync(join(samples, "template.php"), "utf8")).toContain("$form['#after_build'][] = 'ADTRUE_THEME_at_after_build';");
  });

  it("review: titles go through filter_xss_admin (labels, legends, options, fieldset titles)", () => {
    const html = php("render-form.php", "property", "more");
    expect(html).not.toMatch(/onerror|onclick|<script/i);
    expect(html).toContain("đậm");
    expect(html).toContain("Khác");
  });

  it("review: fallbacks go through the base theme when it has its own function", () => {
    const html = php("render-form.php", "off", "basetheme");
    expect(html).toContain('class="from-basetheme" name="name"');
    expect(readFileSync(join(samples, "template.php"), "utf8")).toMatch(/function ADTRUE_THEME_at_fallback\(\$hook, \$variables\)/);
  });

  it("review: textfield keeps core behaviour (autocomplete, own classes, field prefix/suffix, #title_display)", () => {
    const document = dom(php("render-form.php", "property", "more"));
    const city = document.querySelector("#edit-city")!;
    expect(city.className.split(" ")).toEqual(expect.arrayContaining(["at-input", "my-own"]));
    const ac = document.querySelector("#edit-city-autocomplete")!;
    expect(ac.getAttribute("type")).toBe("hidden");
    expect(ac.className).toBe("autocomplete");
    expect(ac.getAttribute("value")).toBe("http://adtrue.test/api/city");
    expect(ac.hasAttribute("disabled")).toBe(true);
    const price = document.querySelector("#edit-price")!;
    expect(price.parentElement!.className).toBe("at-input__wrap");
    expect(price.className.split(" ")).toEqual(expect.arrayContaining(["at-input", "at-input--prefix", "at-input--suffix"]));
    expect(price.parentElement!.querySelector(".at-input__prefix")!.textContent).toBe("₫");
    expect(price.parentElement!.querySelector(".at-input__suffix")!.textContent).toBe("/ngày");
    const secret = document.querySelector('label[for="edit-secret"]')!;
    expect(secret.className.split(" ")).toEqual(expect.arrayContaining(["at-field__label", "at-sr-only"]));
    expect(document.querySelector('label[for="edit-bare"]')).toBeNull();
    expect(document.querySelector("#edit-bare")).toBeTruthy();
  });

  it("final review: pre-1.0 #adtrue_variant values map to variant × color", () => {
    const document = dom(php("render-form.php", "property", "more"));
    const cls = (v: string) => document.querySelector(`button[value="${v}"]`)!.className;
    expect(cls("Cũ chính")).toBe("at-btn at-btn--filled");
    expect(cls("Cũ phụ")).toBe("at-btn");
    expect(cls("Cũ ghost")).toBe("at-btn at-btn--subtle at-btn--gray");
    expect(cls("Cũ xoá")).toBe("at-btn at-btn--filled at-btn--danger");
  });

  it("review: every button is a <button type=submit> with name, value and a label span", () => {
    const document = dom(php("render-form.php", "property", "more"));
    expect(document.querySelector('input[type="submit"]')).toBeNull();
    const del = document.querySelector('button[value="Xoá"]')!;
    expect(del.getAttribute("type")).toBe("submit");
    expect(del.getAttribute("name")).toBe("op");
    expect(del.className).toContain("at-btn");
    expect(del.querySelector(".at-btn__label")!.textContent).toBe("Xoá");
  });

  it("button label is escaped", () => {
    const html = php("render-form.php", "property", "more");
    const b = dom(html).querySelector('button[value="Lưu <b>"]')!;
    expect(b.querySelector(".at-btn__label")!.innerHTML).toBe("Lưu &lt;b&gt;");
    expect(b.querySelector("b")).toBeNull();
  });

  it("#adtrue_icon prints a sprite icon before the label", () => {
    const b = dom(php("render-form.php", "property", "more")).querySelector('button[value="Tải lên"]')!;
    const icon = b.firstElementChild!;
    expect(icon.getAttribute("class")).toBe("at-icon");
    expect(icon.querySelector("use")!.getAttribute("href")).toMatch(/\/adtrue-ui\/icons\/sprite\.svg#at-icon-upload$/);
    expect(icon.nextElementSibling!.className).toBe("at-btn__label");
  });

  it("first local action is a filled button, the rest text links; #adtrue_secondary forces a link", () => {
    const acts = [...parseHTML(php("render-page.php", "full")).document.querySelectorAll(".at-page-header__actions a")];
    expect(acts.map((a) => a.className)).toEqual(["at-btn at-btn--filled", "at-page-header__link"]);
    expect(acts[0].querySelector(".at-btn__label")!.textContent).toBe("Thêm màn hình");
    const sec = [...parseHTML(php("render-page.php", "full", "secondary")).document.querySelectorAll(".at-page-header__actions a")];
    expect(sec.map((a) => a.className)).toEqual(["at-page-header__link", "at-page-header__link"]);
  });

  it("the primary local action is the first one shown, after sorting by #weight", () => {
    const acts = [...parseHTML(php("render-page.php", "full", "weight")).document.querySelectorAll(".at-page-header__actions a")];
    expect(acts.map((a) => a.textContent)).toEqual(["Xuất báo cáo", "Thêm màn hình"]);
    expect(acts.map((a) => a.className)).toEqual(["at-btn at-btn--filled", "at-page-header__link"]);
  });

  it("a local action rendered by a block before the page does not take the page's primary button", () => {
    const document = parseHTML(php("render-page.php", "full", "block")).document;
    expect(document.querySelector('[data-test="sidebar-first"] a')!.className).toBe("at-page-header__link");
    const acts = [...document.querySelectorAll(".at-page-header__actions a")];
    expect(acts.map((a) => a.className)).toEqual(["at-btn at-btn--filled", "at-page-header__link"]);
  });

  it("review: checkbox, radios and checkboxes show their error, link it, and mark required groups", () => {
    const document = dom(php("render-form.php", "property", "more"));
    const oErr = document.querySelector("#edit-orientation-e")!;
    expect(oErr.className).toBe("at-field__error");
    for (const r of document.querySelectorAll('input[name="orientation"]')) {
      expect(r.getAttribute("aria-invalid")).toBe("true");
      expect(r.getAttribute("aria-describedby")!.split(" ")).toContain("edit-orientation-e");
    }
    const tErr = document.querySelector("#edit-tags-e")!;
    expect(tErr.className).toBe("at-field__error");
    for (const b of document.querySelectorAll('input[name^="tags["]')) {
      expect(b.getAttribute("aria-invalid")).toBe("true");
      expect(b.getAttribute("aria-describedby")!.split(" ")).toEqual(expect.arrayContaining(["edit-tags-h", "edit-tags-e"]));
    }
    expect(document.querySelector("#edit-tags-h")!.className).toBe("at-field__hint");
    expect(document.querySelector("#edit-tags-e")!.closest(".at-field--required")).toBeTruthy();
    const active = document.querySelector("#edit-active")!;
    expect(document.querySelector("#edit-active-e")!.className).toBe("at-field__error");
    expect(active.getAttribute("aria-invalid")).toBe("true");
    expect(active.getAttribute("aria-describedby")).toBe("edit-active-e");
  });

  it("review: the sprite URL points at the active theme, also in module templates", () => {
    const html = php("render-page.php");
    expect(html).toContain('href="/sites/all/themes/adtrue_demo/adtrue-ui/icons/sprite.svg#at-icon-menu-2"');
    expect(html).not.toContain("modules/custom/screens/adtrue-ui");
  });

  it("review: page.tpl.php renders tabs, action links, breadcrumb, title prefix/suffix and every region, escaping values", () => {
    const html = php("render-page.php", "full");
    expect(scanFile("page.html", html)).toEqual([]);
    expect(legacyFindings("page.html", html)).toEqual([]);
    expect(html).not.toMatch(/<script|onerror="/);
    const document = parseHTML(html).document;
    for (const t of ["title-prefix", "title-suffix", "help", "highlighted", "header", "sidebar-first", "sidebar-second", "footer"]) expect(document.querySelector(`[data-test="${t}"]`), t).toBeTruthy();
    const tabs = [...document.querySelectorAll(".at-tabs__list .at-tabs__tab")];
    expect(tabs.map((a) => a.textContent)).toEqual(["Xem", "Sửa"]);
    expect(tabs[0].getAttribute("aria-current")).toBe("page");
    expect(tabs[0].getAttribute("href")).toBe("/screens/1");
    const action = document.querySelector(".at-page-header__actions a")!;
    expect(action.textContent).toBe("Thêm màn hình");
    expect(action.getAttribute("href")).toBe("/screens/add");
    const crumbs = [...document.querySelectorAll("nav.at-breadcrumb .at-breadcrumb__item a.at-breadcrumb__link")];
    expect(crumbs.map((a) => a.textContent)).toEqual(["Trang chủ", "Thiết bị"]);
    expect(document.querySelector(".at-sidebar__logo")!.getAttribute("src")).toBe('/logo.png" onerror="alert(1)');
    expect(document.querySelector(".at-topbar__title")!.textContent).toContain('ATT "Việt Nam"');
  });

  it("page.tpl.php starts with a skip link and wraps the page head in at-stack", () => {
    const full = parseHTML(php("render-page.php", "full")).document;
    const first = full.querySelector(".at-shell")!.firstElementChild!;
    expect(first.className).toBe("at-skip-link");
    expect(first.getAttribute("href")).toBe("#content");
    const head = full.querySelector("main#content > .at-stack:first-child")!;
    const order = [".at-breadcrumb", ".at-page-header", ".at-tabs"].map((sel) => [...head.children].findIndex((c) => c.matches(sel) || !!c.querySelector(sel)));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(head.textContent).toContain("Đã lưu màn hình.");
    const bare = parseHTML(php("render-page.php")).document.querySelector("main#content > .at-stack:first-child")!;
    expect([...bare.children].every((c) => c.textContent!.trim() !== "" || c.children.length > 0)).toBe(true);
    expect(bare.querySelector(".at-breadcrumb, .at-tabs")).toBeNull();
  });

  it("form not opted in keeps Drupal's default markup", () => {
    const html = php("render-form.php", "off");
    expect(html).toContain("form-item");
    expect(html).not.toContain("at-field");
  });

  it("opt-in by form_id via adtrue_ui_forms works too", () => {
    const html = php("render-form.php", "variable");
    expect(html).toContain("at-field");
    expect(html).toMatch(/class="at-field[^"]*\bform-item\b/);
  });

  it("page.tpl.php renders an app shell that passes adtrue-ui check, with aria-current on the active menu item", () => {
    const html = php("render-page.php");
    expect(scanFile("page.html", html)).toEqual([]);
    const { document } = parseHTML(html);
    expect(document.querySelector(".at-shell .at-shell__sidebar .at-sidebar")).toBeTruthy();
    expect(document.querySelector('main.at-shell__main')).toBeTruthy();
    const current = document.querySelectorAll('.at-sidebar__item[aria-current="page"]');
    expect(current.length).toBe(1);
    expect(current[0].textContent).toContain("Màn hình");
    expect(document.querySelector(".at-alert")).toBeTruthy();
  });

  it("drupal7 samples use PHP 5.6 syntax only", () => {
    for (const f of ["template.php", "page.tpl.php"]) {
      const src = readFileSync(join(samples, f), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
      expect(src, `${f}: ??`).not.toMatch(/\?\?/);
      expect(src, `${f}: fn()`).not.toMatch(/\bfn\s*\(/);
      expect(src, `${f}: return types`).not.toMatch(/\)\s*:\s*\??(string|array|int|bool|void|float)\b/);
      expect(src, `${f}: [] arrays`).not.toMatch(/(=|\(|,|=>)\s*\[/);
    }
  });

  it("migrate guide covers the fixed order shell → tables/lists → forms → dialogs, .at-root scoping, and a per-page checklist", () => {
    for (const w of ["page shell", "tables and lists", "forms", "dialogs", ".at-root", "Checklist", "adtrue-ui check", "--migrate", "Drupal.behaviors", "template.php", "page.tpl.php"]) expect(guide, w).toContain(w);
    const order = ["page shell", "tables and lists", "forms", "dialogs"].map((w) => guide.indexOf(w));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("review: guide states what --migrate cannot see (SCSS parent selectors, generic names, .js files) and what it does read", () => {
    const gaps = guide.slice(guide.indexOf("It reads:"));
    expect(gaps).toContain("What --migrate does not catch");
    expect(gaps.length).toBeGreaterThan(30);
    for (const w of ["&-primary", "`active`", "`row`", "own class", ".js", "classes_array", "addClass", "<style>", "bg-<?php"]) expect(gaps, w).toContain(w);
  });

  it("review: drupal7-tabler explains #after_build, the base-theme fallback and the page.tpl.php variables", () => {
    const md = files["recipes/drupal7-tabler.md"];
    for (const w of ["#after_build", "base theme", "$tabs", "$action_links", "$breadcrumb", "filter_xss_admin"]) expect(md, w).toContain(w);
  });

  it("every legacy class named in the guide's mapping table exists in migrate-map.json", () => {
    const froms = new Set((map.entries as { from: string }[]).map((e) => e.from));
    const rows = [...guide.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
    expect(rows.length).toBeGreaterThan(40);
    for (const r of rows) expect(froms.has(r), r).toBe(true);
  });

  it("ai/recipes/drupal7 ships the samples unchanged", () => {
    for (const f of ["template.php", "page.tpl.php", "adtrue_ui.js"]) expect(files[`recipes/drupal7/${f}`], f).toBe(readFileSync(join(samples, f), "utf8"));
  });

  it("eval feedback: llms.txt lists the Drupal sample files and drupal7-tabler points at them", () => {
    for (const f of ["template.php", "page.tpl.php", "adtrue_ui.js"]) expect(files["llms.txt"]).toContain(`./recipes/drupal7/${f}`);
    expect(files["recipes/drupal7-tabler.md"]).toContain("recipes/drupal7/page.tpl.php");
  });

  it("eval feedback: the shell snippet uses the sample's variables", () => {
    const md = files["recipes/drupal7-tabler.md"];
    expect(md).toContain("$adtrue_menu");
    expect(md).not.toContain("$sidebar_items");
  });

  it("eval feedback: every function in the sample template.php carries the theme prefix", () => {
    const names = [...readFileSync(join(samples, "template.php"), "utf8").matchAll(/^function (\w+)/gm)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(5);
    for (const n of names) expect(n.startsWith("ADTRUE_THEME_"), n).toBe(true);
  });

  it("eval feedback: every template gets the sprite URL", () => {
    const tp = readFileSync(join(samples, "template.php"), "utf8");
    expect(tp).toMatch(/function ADTRUE_THEME_preprocess\(&\$variables/);
  });

  it("eval feedback: guide answers Font Awesome menus, card + table, .at-root placement and custom classes", () => {
    for (const w of ["data-fa", "at-card--flush", "html.tpl.php", "own classes"]) expect(guide, w).toContain(w);
    const entry = (map.entries as { from: string; to: string | null; note: string }[]).find((e) => e.from === "card-table")!;
    expect(entry.to).toBe("at-card--flush");
    for (const e of map.entries as { note: string }[]) expect(e.note).not.toContain("packages/icons");
    for (const p of map.prefixes as { note: string }[]) expect(p.note).not.toContain("icons.json");
  });
});

