import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { generateAi, loadInputs } from "../src/generate";

// Documentation fixes from eval run 1 (evals/results/2026-11-30-*.md): each pins what the agents could not find.
const repo = join(__dirname, "..", "..", "..");
const files = generateAi(loadInputs(repo));

describe("ai/ answers what eval agents asked", () => {
  it("checkbox documents a group with a legend", () => {
    expect(files["components/checkbox.md"]).toContain('<fieldset class="at-checkbox__group"><legend class="at-checkbox__legend">');
    expect(files["components/checkbox.md"]).toContain("CheckboxGroup");
  });

  it("switch and the settings pattern agree on settings saved with a button", () => {
    expect(files["components/switch.md"]).not.toContain("Form choices saved with a button (use checkbox)");
    expect(files["components/switch.md"]).toMatch(/unchecked switch submits nothing/i);
  });

  it("multi-select does not forbid the form example's three options", () => {
    expect(files["components/multi-select.md"]).not.toMatch(/2–5 options \(use checkboxes\)/);
  });

  it("pagination props table is Pagination's and hrefFor is explained", () => {
    const md = files["components/pagination.md"];
    expect(md).toContain("### Props of `Pagination`");
    expect(md).toMatch(/\| `hrefFor` \|[^\n]*query/);
  });

  it("icon-button may be a link", () => {
    expect(files["components/icon-button.md"]).toMatch(/<a class="at-icon-btn/);
  });

  it("alert says a one-line message is the title alone", () => {
    expect(files["components/alert.md"]).toMatch(/one-line message/i);
  });

  it("llms.txt describes the checker's JSON output", () => {
    expect(files["llms.txt"]).toMatch(/--format json` prints an array of findings/);
  });

  it("Drupal recipe: the form_id is the builder's name, Font Awesome pairs live in the function", () => {
    const tpl = files["recipes/drupal7/template.php"];
    expect(tpl).toMatch(/form_id is the name of the form builder function/);
    expect(tpl).not.toMatch(/mapped with the icon entries of recipes\/migrate-map\.json/);
    expect(files["recipes/drupal7/page.tpl.php"]).toContain("at-root");
  });

  it("Drupal recipe warns that q is Drupal's router parameter", () => {
    expect(files["recipes/drupal7-tabler.md"]).toMatch(/\$_GET\['q'\]/);
  });
});
