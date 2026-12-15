import { spawnSync, execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { allClasses, components } from "@adtrue/css/registry";
import map from "../src/migrate-map.json";
import { legacyFindings, lookup } from "../src/migrate";
import { scanFile } from "../src/scan";
import { ruleById } from "../src/rules";
import { tailwindFindings } from "../src/tailwind";

const repo = join(__dirname, "..", "..", "..");
const fixture = readFileSync(join(__dirname, "fixtures", "adtrue-tabler-classes.txt"), "utf8").split("\n").filter((l) => l && !l.startsWith("#"));
const tokens = JSON.parse(readFileSync(join(repo, "packages", "tokens", "dist", "tokens.json"), "utf8")) as Record<string, { cssVar?: string }>;
const cssVars = new Set(Object.values(tokens).map((t) => t.cssVar).filter(Boolean));
const icons = new Set(JSON.parse(readFileSync(join(repo, "packages", "icons", "icons.json"), "utf8")) as string[]);
const known = allClasses(components);

describe("migrate-map.json", () => {
  it("map covers every legacy class and var used by adtrue_tabler and adtrue_ai", () => {
    const missing = fixture.filter((name) => !lookup(name.startsWith("--") ? "var" : name.startsWith("fa-") || name === "fa" ? "icon" : "class", name));
    expect(missing).toEqual([]);
  });

  it("every map target is a real registry class or emitted token or icon name", () => {
    for (const e of map.entries) {
      if (e.to == null) {
        expect(e.note.length, e.from).toBeGreaterThan(10);
        continue;
      }
      if (e.kind === "class") for (const c of e.to.split(/\s+/)) expect(known.has(c), `${e.from} -> ${c}`).toBe(true);
      if (e.kind === "var") expect(cssVars.has(e.to), `${e.from} -> ${e.to}`).toBe(true);
      // Icons outside the AdTRUE sprite are Tabler names the project installs itself: the note must say so.
      if (e.kind === "icon") expect(icons.has(e.to) || /Tabler/.test(e.note), `${e.from} -> ${e.to}`).toBe(true);
    }
  });
});

describe("check --migrate", () => {
  it("finds legacy classes in tpl.php with inline PHP and suggests the new class", () => {
    const f = legacyFindings("page.tpl.php", '<a class="btn btn-primary <?php print $classes; ?>" href="#">Lưu</a>');
    expect(f.map((x) => x.message)).toEqual([expect.stringContaining('"btn"'), expect.stringContaining('"btn-primary"')]);
    expect(f.every((x) => x.ruleId === "AT-MIGRATE-01")).toBe(true);
    expect(f[1].fix).toContain("at-btn at-btn--filled");
    expect(f.some((x) => x.message.includes("$classes") || x.message.includes("print"))).toBe(false);
  });

  it("finds classes inside FAPI #attributes arrays (array() and [] syntax)", () => {
    const php = `$form['save'] = array('#attributes' => array('class' => array('btn', 'btn-danger')));\n$form['x']['#attributes']['class'][] = 'form-control';\n$b = ['#attributes' => ['class' => ['card']]];`;
    const names = legacyFindings("template.php", php).map((x) => /"([^"]+)"/.exec(x.message)![1]);
    expect(names).toEqual(["btn", "btn-danger", "form-control", "card"]);
  });

  it("reports --adtrue-c-* variables and fa icons", () => {
    const f = legacyFindings("custom.css", ".x { color: var(--adtrue-c-online); }\n.btn-primary:hover { opacity: .9; }");
    expect(f.map((x) => x.message.match(/"([^"]+)"/)![1])).toEqual(["--adtrue-c-online", "btn-primary"]);
    expect(f[0].fix).toContain("--at-color-success");
    const g = legacyFindings("list.tpl.php", '<i class="fa fa-wrench"></i>');
    expect(g.map((x) => x.message.match(/"([^"]+)"/)![1])).toEqual(["fa", "fa-wrench"]);
    expect(g[1].fix).toContain("tool");
  });

  const names = (file: string, src: string) => legacyFindings(file, src).map((x) => /"([^"]+)"/.exec(x.message)![1]);

  it("review: Drupal $variables['classes_array'][] = '…' (and = array(…))", () => {
    expect(names("template.php", "$variables['classes_array'][] = 'card';")).toEqual(["card"]);
    expect(names("template.php", "$variables['classes_array'] = array('row', 'card');")).toEqual(["row", "card"]);
  });

  it("review: escaped HTML in PHP strings", () => {
    expect(names("template.php", '$out = "<div class=\\"card\\"><a class=\\"btn btn-primary\\">x</a></div>";')).toEqual(["card", "btn", "btn-primary"]);
    expect(names("template.php", "$out = '<div class=\\'card\\'>';")).toEqual(["card"]);
  });

  it("review: class arrays holding function calls are read to the matching bracket", () => {
    expect(names("template.php", "$form['x']['#attributes'] = array('class' => array(drupal_html_class($x), 'btn-primary'));")).toEqual(["btn-primary"]);
    expect(names("template.php", "$b = ['#attributes' => ['class' => [t('x'), 'card', check_plain($y)]]];")).toEqual(["card"]);
  });

  it("review: jQuery addClass / removeClass / toggleClass / hasClass and classList calls", () => {
    const js = "$(el).addClass('btn-primary');\n$(el).removeClass(\"active card\");\n$(el).toggleClass('d-none');\nif ($(el).hasClass('row')) {}\nel.classList.add('btn', 'btn-danger');\nel.classList.remove('card');\nel.classList.toggle('d-none', on);";
    expect(names("adtrue.js", js)).toEqual(["btn-primary", "active", "card", "d-none", "row", "btn", "btn-danger", "card", "d-none"]);
    expect(names("page.tpl.php", "<script>jQuery('.x').addClass('btn-primary');</script>")).toEqual(["btn-primary"]);
  });

  it("review: <style> blocks inside templates are read as CSS", () => {
    const f = legacyFindings("page.tpl.php", "<p>card</p>\n<style>\n.card .btn-primary { color: var(--adtrue-c-online); }\n</style>");
    expect(f.map((x) => /"([^"]+)"/.exec(x.message)![1])).toEqual(["card", "btn-primary", "--adtrue-c-online"]);
    expect(f[0].line).toBe(3);
  });

  it("review: partial class names built from a variable report the legacy family (bg-, text-, btn-, badge-, alert-)", () => {
    const f = legacyFindings("list.tpl.php", '<span class="badge bg-<?php print $tone; ?>">x</span><div class="alert alert-<?= $t ?>"></div><a class="at-btn at-btn--<?php print $v; ?>"></a>');
    expect(f.map((x) => /"([^"]+)"/.exec(x.message)![1])).toEqual(["badge", "bg-…", "alert", "alert-…"]);
    expect(f[1].fix.length).toBeGreaterThan(10);
    expect(names("template.php", "$form['s']['#attributes']['class'][] = 'btn-' . $variant;")).toEqual(["btn-…"]);
    expect(names("x.tpl.php", '<p class="text-<?php print $c; ?> my-text-">x</p>')).toEqual(["text-…"]);
  });

  it("review: a 40k-line file with many findings scans in under 3 s (line numbers precomputed)", () => {
    const src = Array.from({ length: 40000 }, (_, i) => `<a class="btn btn-primary" href="/${i}">x</a>`).join("\n");
    const t = performance.now();
    const f = legacyFindings("big.tpl.php", src);
    const ms = performance.now() - t;
    expect(f.length).toBe(80000);
    expect(f[79999]).toMatchObject({ line: 40000, column: 15 });
    expect(ms).toBeLessThan(3000);
  });

  it("normal mode ignores legacy classes", () => {
    expect(scanFile("page.tpl.php", '<a class="btn btn-primary" href="#">Lưu</a>').some((f) => f.ruleId === "AT-MIGRATE-01")).toBe(false);
  });
});

describe("adtrue-ui check --migrate (CLI)", () => {
  const cli = join(__dirname, "..", "dist", "cli.js");
  const run = (...args: string[]) => spawnSync("node", [cli, ...args], { encoding: "utf8" });
  let dirty: string;
  let clean: string;
  beforeAll(() => {
    execFileSync("pnpm", ["build"], { cwd: join(__dirname, ".."), stdio: "ignore" });
    dirty = mkdtempSync(join(tmpdir(), "at-mig-"));
    writeFileSync(join(dirty, "a.tpl.php"), '<a class="btn btn-primary" href="#">Lưu</a>');
    writeFileSync(join(dirty, "b.tpl.php"), '<a class="at-btn at-btn--filled" href="#">Lưu</a>');
    clean = mkdtempSync(join(tmpdir(), "at-mig-"));
    mkdirSync(join(clean, "t"));
    writeFileSync(join(clean, "t", "b.tpl.php"), '<a class="at-btn at-btn--filled" href="#">Lưu</a>');
  });

  it("--migrate prints progress and exits 1 while legacy classes remain", () => {
    const r = run("check", dirty, "--migrate");
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("AT-MIGRATE-01");
    expect(r.stderr).toContain("1/2 files clean (50%)");
  });

  it("an AT-MIGRATE-03 warning does not make a file unclean (exit 0, listed as a warning)", () => {
    const d = mkdtempSync(join(tmpdir(), "at-mig-"));
    writeFileSync(join(d, "a.inc"), "<?php\n$p = '<div class=\"' . vendor_body_class() . '\">';\n");
    const r = run("check", d, "--migrate");
    expect(r.stdout).toContain("AT-MIGRATE-03");
    expect(r.stderr).toContain("1/1 files clean (100%)");
    expect(r.status).toBe(0);
  });

  it("--migrate exits 0 and prints 100% on a clean tree", () => {
    const r = run("check", clean, "--migrate");
    expect(r.status).toBe(0);
    expect(r.stderr).toContain("1/1 files clean (100%)");
  });

  it("--migrate --format json returns {findings, progress}", () => {
    const r = run("check", dirty, "--migrate", "--format", "json");
    const out = JSON.parse(r.stdout);
    expect(out.progress).toEqual({ files: 2, clean: 1 });
    expect(out.findings.length).toBe(2);
  });

  it("jQuery HTML strings and addClass in a .js file are reported with --migrate", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-mig-js-"));
    writeFileSync(join(dir, "a.js"), "var x = $('<div class=\"btn btn-primary\">');\n$(el).addClass('btn-primary');\n");
    const r = run("check", dir, "--migrate", "--format", "json");
    const lines = JSON.parse(r.stdout).findings.filter((f: { ruleId: string }) => f.ruleId === "AT-MIGRATE-01").map((f: { line: number }) => f.line);
    expect(lines).toContain(1);
    expect(lines).toContain(2);
  });
});

describe("PHP inside class and style values", () => {
  const all = (file: string, src: string) => [...legacyFindings(file, src), ...tailwindFindings(file, src)];

  it("PHP variables inside a class string are not classes", () => {
    const src = `<?php $o = '<a class="seg' . ($active ? ' is-now' : '') . '">x</a>'; ?>\n<div class="x <?php print $row; ?>">y</div>`;
    const msgs = all("p.tpl.php", src).map((f) => f.message);
    expect(msgs.filter((m) => m.includes('"active"') || m.includes('"row"'))).toEqual([]);
  });

  it("PHP in a style custom property is not a bad declaration", () => {
    expect(scanFile("p.tpl.php", '<div style="--x: <?php print $x; ?>"></div>').map((f) => f.ruleId)).not.toContain("AT-STYLE-01");
    expect(scanFile("p.tpl.php", '<div style="color: <?php print $c; ?>"></div>').map((f) => f.ruleId)).toContain("AT-STYLE-01");
  });
});

describe("tokens renamed for the Mantine-style 1.0", () => {
  it("renamed tokens are in the migrate map", async () => {
    const { lookup } = await import("../src/migrate");
    expect(lookup("var", "--at-color-danger-subtle")?.to).toBe("--at-color-danger-light");
    expect(lookup("var", "--at-color-primary-subtle")?.to).toBe("--at-color-primary-light");
    expect(lookup("var", "--at-color-success-text")?.to).toBe("--at-color-success-light-text");
    expect(lookup("var", "--at-shadow-overlay")?.to).toBe("--at-shadow-md");
    expect(lookup("var", "--at-shadow-dialog")?.to).toBe("--at-shadow-xl");
  });
});

describe("--migrate in a Tailwind project (G2 from the Hub feedback)", () => {
  const tw = { tailwind: true, adtrueTailwind: false, projectUtilities: ["card", "card-title"] };
  const html = '<div class="card mb-3"><h2 class="card-title">Màn hình</h2><span class="badge">2</span></div>';
  it("names it a Tailwind / project utility, not a Bootstrap 5 class, and keeps the AdTRUE target", () => {
    const f = legacyFindings("x.html", html, tw);
    expect(f.map((x) => x.message).join("\n")).not.toContain("bootstrap5");
    const card = f.find((x) => x.message.includes('"card"'))!;
    expect(card.message).toContain("project @utility");
    expect(card.fix).toContain('"at-card"');
    expect(f.find((x) => x.message.includes('"badge"'))!.message).toContain("Tailwind / project utility");
  });
  it("spacing utilities get AdTRUE spacing advice, not Bootstrap's", () => {
    const mb = legacyFindings("x.html", html, tw).find((x) => x.message.includes('"mb-3"'))!;
    expect(mb.fix).toMatch(/at-stack|--at-space/);
  });
  it("without a Tailwind context the Bootstrap label stays", () => {
    expect(legacyFindings("x.html", html).map((x) => x.message).join("\n")).toContain("bootstrap5");
  });
});

describe("project classes, Drupal core classes and migration rules", () => {
  const all = (file: string, src: string) => [...legacyFindings(file, src), ...tailwindFindings(file, src)];

  it("a project class with the adtrue- prefix that the old theme never had is not reported", () => {
    expect(legacyFindings("p.tpl.php", '<div class="adtrue-my-new-block"></div>')).toEqual([]);
  });

  it("real old adtrue_tabler classes are still reported", () => {
    expect(legacyFindings("p.tpl.php", '<div class="adtrue-heat-cell"></div>')).toHaveLength(1);
    expect(legacyFindings("p.tpl.php", '<div class="adtrue-stat"></div>')).toHaveLength(1);
  });

  it("form-item classes kept next to at-field are not reported", () => {
    expect(all("p.tpl.php", '<div class="at-field form-item form-type-textfield form-item-name form-wrapper"></div>')).toEqual([]);
  });

  it("form-wrapper kept next to an AdTRUE class (Drupal containers, fieldsets) is not reported; alone it is (F1)", () => {
    expect(all("p.tpl.php", '<div class="at-stack at-stack--gap-4 form-wrapper"></div>')).toEqual([]);
    expect(all("p.tpl.php", '<details class="at-accordion__item form-wrapper"></details>')).toEqual([]);
    expect(all("p.tpl.php", '<input class="at-upload__input form-file" type="file">')).toEqual([]);
    expect(all("p.tpl.php", '<input class="at-input form-file" type="file">').map((f) => f.message)).toEqual([expect.stringContaining("form-file")]);
    expect(legacyFindings("p.tpl.php", '<div class="form-wrapper"></div>')).toHaveLength(1);
  });

  it("AT-FONT-01 documents the Tabler coexistence window", () => {
    expect(ruleById.get("AT-FONT-01")!.statement).toContain("recipes/migrate-from-tabler-bootstrap.md");
  });

  it("AT-MIGRATE-01 says projects may use their own prefix", () => {
    expect(ruleById.get("AT-MIGRATE-01")!.statement).toContain("own prefix");
  });
});

describe("check --migrate: Material icons (B1)", () => {
  const fix = (html: string, file = "page.tpl.php") => legacyFindings(file, html).filter((f) => f.ruleId === "AT-MIGRATE-01");
  it("a Material span names its Tabler icon, reported at the class", () => {
    const f = fix('<p><span class="material-symbols-outlined" aria-hidden="true">edit</span></p>');
    expect(f).toHaveLength(1);
    expect(f[0].column).toBe('<p><span class="'.length + 1);
    expect(f[0].fix).toContain('"pencil"');
  });
  it("every Material class variant is caught, also in a .js HTML string", () => {
    for (const c of ["material-symbols-rounded", "material-symbols-sharp", "material-icons", "material-icons-outlined", "material-icons-round", "material-icons-sharp", "material-icons-two-tone"]) {
      expect(fix(`<i class="${c}">delete</i>`)[0]?.fix, c).toContain('"trash"');
    }
    expect(fix(`$('.x').append('<span class="material-symbols-outlined">close</span>');`, "app.js")[0].fix).toContain('"x"');
  });
  it("an unknown name, PHP content or an empty span gets the general advice", () => {
    for (const html of ['<span class="material-symbols-outlined">zzz_unknown</span>', '<span class="material-symbols-outlined"><?php print $icon; ?></span>', '<span class="material-symbols-outlined"></span>']) {
      const f = fix(html);
      expect(f, html).toHaveLength(1);
      expect(f[0].fix, html).toMatch(/Tabler/);
      expect(f[0].fix, html).not.toMatch(/Use the at-icon/);
    }
  });
  it("Material names never shadow Bootstrap classes", () => {
    expect(fix('<span class="badge">3</span>')[0].fix).toContain("at-badge");
    for (const n of ["description", "close", "check", "badge"]) expect(lookup("class", n)?.source, n).not.toBe("material");
  });
  it("RENAMED_ICONS comes from the map and keeps the old pairs", async () => {
    const { RENAMED_ICONS } = await import("../src/icons");
    expect(RENAMED_ICONS.edit).toBe("pencil");
    expect(RENAMED_ICONS.tv).toBe("device-tv");
    expect(RENAMED_ICONS.dashboard).toBe("layout-dashboard");
    const materials = (map.entries as { kind: string; source: string; from: string }[]).filter((e) => e.kind === "icon" && e.source === "material");
    expect(Object.keys(RENAMED_ICONS).sort()).toEqual(materials.map((e) => e.from).sort());
  });
  it("Font Awesome 4 names from the pilot table, and fa-tags is tags", () => {
    expect(lookup("icon", "fa-tags")!.to).toBe("tags");
    expect(lookup("icon", "fa-home")!.to).toBeTruthy();
  });
});

describe("--adtrue-* accent and surface variables (B5)", () => {
  it("each maps to a token", () => {
    const to = (v: string) => lookup("var", v)?.to;
    expect(to("--adtrue-cyan")).toBe("--at-color-chart-3");
    expect(to("--adtrue-orange")).toBe("--at-color-chart-5");
    expect(to("--adtrue-pink")).toBe("--at-color-chart-6");
    expect(to("--adtrue-flat-fill")).toBe("--at-color-surface-subtle");
    expect(to("--adtrue-flat-fill-hover")).toBe("--at-color-surface-hover");
    expect(to("--adtrue-flat-shadow")).toBe("--at-shadow-xs");
    expect(lookup("var", "--adtrue-flat-shadow")!.note).toContain("--at-shadow-md");
  });
});

describe("closure markup strings (57)", () => {
  it("classes in #markup / #prefix strings inside a closure are read", () => {
    const src = `<?php
$section = function () use ($x) {
  return array('#markup' => '<div class="box-header with-border"><h3 class="box-title">' . t('A') . '</h3></div>');
};
$form['a'] = array('#prefix' => '<div class="col-md-6">', '#suffix' => '</div>');
`;
    const names = legacyFindings("device_form.inc", src).map((f) => f.message);
    for (const c of ["box-header", "with-border", "box-title", "col-md-6"]) expect(names.some((m) => m.includes(`"${c}"`)), c).toBe(true);
  });
});

describe("col- and box- families stop at the old frameworks' own names (57)", () => {
  it("Bootstrap grid and AdminLTE box parts are legacy", () => {
    for (const c of ["col-md-6", "col-xs-12", "col-lg-offset-2", "col-sm", "col-4", "box-header", "box-tools", "box-footer", "box-solid"]) expect(lookup("class", c), c).toBeTruthy();
  });
  it("a project's own class that only starts with col- or box- is not", () => {
    for (const c of ["box-find-content", "col-name", "column-list", "box-shadow-card", "col-md-wide"]) expect(lookup("class", c), c).toBeUndefined();
  });
});

describe("AT-MIGRATE-03: class lists in other strings (60, 66)", () => {
  const m3 = (file: string, src: string) => legacyFindings(file, src).filter((f) => f.ruleId === "AT-MIGRATE-03");
  it("string arrays passed to helpers are read", () => {
    const f = m3("a.inc", "<?php\n$l = upload_content_link_html($url, t('Huỷ'), array('btn', 'btn-primary'));\n");
    expect(f.map((x) => x.message).join(" ")).toMatch(/"btn".*"btn-primary"/);
    expect(f.find((x) => x.message.includes('"btn"'))!.fix).toContain("at-btn");
    expect(f[0].level).toBe("warn");
  });
  it("a concatenated legacy family is reported", () => {
    expect(m3("a.inc", "<?php\n$o = '<div class=\"col-md-' . $width . '\">';\n")).toHaveLength(1);
    expect(m3("a.inc", "<?php\n$c = 'col-md-' . $w;\n")).toHaveLength(1);
  });
  it("a class attribute built by concatenation is reported as uncheckable", () => {
    const f = m3("a.inc", "<?php\n$o = '<div class=\"' . $class . ' \">';\n");
    expect(f).toHaveLength(1);
    expect(f[0].message).toContain("built by concatenation");
  });
  it("no false alarms", () => {
    expect(m3("a.inc", "<?php\n$o = '<a class=\"at-btn at-btn--' . $v . '\">';\n")).toEqual([]);
    expect(m3("a.inc", "<?php\n$q = db_select('node', 'n')->fields('n', array('nid', 'title'));\n")).toEqual([]);
    expect(m3("a.inc", "<?php\n$r = db_query('SELECT 1', array('row'));\n")).toEqual([]);
    expect(legacyFindings("a.js", "el.className = 'cloud-now-sync ' + box[0];\n")).toEqual([]);
  });
  it("a list already read as 'class' => array(…) is reported once, by AT-MIGRATE-01", () => {
    const f = legacyFindings("a.inc", "<?php\n$e['#attributes'] = array('class' => array('btn', 'btn-primary'));\n");
    expect(f.map((x) => x.ruleId)).toEqual(["AT-MIGRATE-01", "AT-MIGRATE-01"]);
  });
  it("the rule is a migrate warning", () => {
    expect(ruleById.get("AT-MIGRATE-03")).toMatchObject({ level: "warn", mode: "migrate", category: "migrate" });
  });
});

describe("AT-MIGRATE-03 leaves lookups alone", () => {
  it("array_diff / in_array / str_replace lists are not markup", () => {
    for (const fn of ["array_diff($c, array('btn', 'btn-primary'))", "in_array($c, array('btn', 'btn-primary'))", "str_replace(array('btn', 'btn-primary'), '', $c)"])
      expect(legacyFindings("a.inc", `<?php\n$x = ${fn};\n`).filter((f) => f.ruleId === "AT-MIGRATE-03"), fn).toEqual([]);
  });
});

describe("AT-MIGRATE-03 stays quiet outside class strings (Cloud scan)", () => {
  const m3 = (file: string, src: string) => legacyFindings(file, src).filter((f) => f.ruleId === "AT-MIGRATE-03");
  it("a file name or a cache key built from an old project prefix is not a class", () => {
    expect(m3("a.inc", "<?php\ndrupal_add_http_header('Content-Disposition', 'attachment; filename=\"adtrue-ai-' . $t . '.csv\"');\n")).toEqual([]);
    expect(m3("a.js", "var key = 'adtrue-ai-budget-' + cfg.company;\n")).toEqual([]);
  });
  it("a class built from literals only (a ternary) is checkable, so not reported", () => {
    expect(m3("a.js", "return '<li class=\"' + (it === item ? 'is-now' : 'is-skip') + '\">';\n")).toEqual([]);
    expect(m3("a.inc", "<?php\nreturn '<li class=\"' . ($ok ? 'is-ok' : 'is-no') . '\">';\n")).toEqual([]);
  });
  it("a legacy class in that ternary is still reported", () => {
    const f = legacyFindings("a.inc", "<?php\nreturn '<a class=\"' . ($p ? 'btn btn-primary' : 'at-btn') . '\">';\n");
    expect(f.map((x) => `${x.ruleId} ${x.message}`)).toEqual(['AT-MIGRATE-01 Legacy class "btn" (bootstrap5).', 'AT-MIGRATE-01 Legacy class "btn-primary" (bootstrap5).']);
  });
  it("a helper call or a variable is uncheckable", () => {
    expect(m3("a.inc", "<?php\n$p = '<div class=\"' . vendor_body_class() . '\">';\n")).toHaveLength(1);
  });
});

describe("AT-MIGRATE-03 follows a class variable and Drupal's kept classes", () => {
  const m3 = (file: string, src: string) => legacyFindings(file, src).filter((f) => f.ruleId === "AT-MIGRATE-03");
  it("a variable assigned from literals above is read, not reported as uncheckable", () => {
    expect(m3("a.inc", "<?php\n$class = 'at-field' . ($r ? ' at-field--required' : '');\n$o = '<div class=\"' . $class . '\">';\n")).toEqual([]);
    expect(legacyFindings("a.inc", "<?php\n$class = 'form-group' . ($r ? ' has-error' : '');\n$o = '<div class=\"' . $class . '\">';\n").map((f) => f.message).join(" ")).toContain('"form-group"');
    expect(m3("a.js", "var cls = 'at-badge';\nvar h = '<span class=\"' + cls + '\">';\n")).toEqual([]);
  });
  it("form-file next to at-upload__input in a list is kept", () => {
    expect(m3("a.inc", "<?php\n$a = my_classes($attrs, array('at-upload__input', 'form-file'));\n")).toEqual([]);
  });
});
