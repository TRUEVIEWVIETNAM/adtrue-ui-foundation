import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { components } from "@adtrue/css/registry";
import { scanFile } from "../src/scan";

const find = (file: string, html: string, id: string) => scanFile(file, html).filter((f) => f.ruleId === id);

describe("component checks from the registry", () => {
  it("unknown class with suggestion", () => {
    const f = find("a.html", '<button class="at-buton" type="button">Lưu</button>', "AT-CLASS-01");
    expect(f).toHaveLength(1);
    expect(f[0].fix).toContain("at-btn");
    expect(f[0].line).toBe(1);
  });

  it("unknown modifier", () => {
    expect(find("a.html", '<button class="at-btn at-btn--huge" type="button">x</button>', "AT-CLASS-01")).toHaveLength(1);
  });

  it("icon-only button without aria-label", () => {
    const f = find("a.html", '<p>x</p>\n<button class="at-icon-btn" type="button"></button>', "AT-ARIA-01");
    expect(f).toHaveLength(1);
    expect(f[0].line).toBe(2);
    expect(f[0].message).toContain("aria-label");
  });

  it("disabled nav link keeps href (state-debt §5)", () => {
    const f = find("a.html", '<nav class="at-sidebar" aria-label="Menu"><a class="at-sidebar__item" role="link" aria-disabled="true" href="/x">X</a></nav>', "AT-ARIA-01");
    expect(f).toHaveLength(1);
    expect(f[0].message).toContain("no href");
    expect(f[0].message).toContain("remove href");
  });

  it("table th without scope", () => {
    expect(find("a.html", '<table class="at-table"><caption>x</caption><tr><th>Tên</th></tr></table>', "AT-ARIA-01")).toHaveLength(1);
  });

  it("menu item outside menu warns", () => {
    const f = find("a.html", '<a class="at-menu__item" role="menuitem" href="#">Sửa</a>', "AT-NEST-01");
    expect(f).toHaveLength(1);
    expect(f[0].level).toBe("warn");
  });

  it("free elements may sit outside their root", () => {
    expect(find("a.html", '<div class="at-input__wrap"><span class="at-input__prefix"></span><input class="at-input at-input--prefix" aria-label="x"></div>', "AT-NEST-01")).toEqual([]);
  });

  it("all component examples are clean", () => {
    const root = join(__dirname, "..", "..", "css", "src", "components");
    for (const c of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      for (const f of readdirSync(join(root, c.name, "examples")).filter((n) => n.endsWith(".html"))) {
        const file = join(root, c.name, "examples", f);
        // A deprecated component's own page still shows its old markup (spec 2026-12-18-own-components-review §3.2).
        const own = components.find((x) => x.name === c.name)?.deprecatedComponent;
        expect(scanFile(file, readFileSync(file, "utf8")).filter((x) => !(own && x.ruleId === "AT-DEPRECATED-01")), file).toEqual([]);
      }
    }
  });

  it("jsx className static string checked, dynamic skipped", () => {
    expect(find("a.tsx", '<div className="at-crad" />', "AT-CLASS-01")).toHaveLength(1);
    expect(find("a.tsx", "<div className={`at-${kind}`} />", "AT-CLASS-01")).toEqual([]);
  });

  it("template-generated attributes are not ARIA errors", () => {
    expect(find("a.tpl.php", '<button class="at-icon-btn" <?php print drupal_attributes($a); ?>></button>', "AT-ARIA-01")).toEqual([]);
    expect(find("a.gohtml", '<button class="at-icon-btn" {{ .Attrs }}></button>', "AT-ARIA-01")).toEqual([]);
  });

  it("class-like attributes are not class lists", () => {
    expect(find("a.html", '<div data-toggle-class="at-open"></div>', "AT-CLASS-01")).toEqual([]);
  });

  it("nesting is only checked in full .html documents", () => {
    expect(find("a.tpl.php", '<a class="at-tree__leaf" href="#">x</a>', "AT-NEST-01")).toEqual([]);
  });

  it("template syntax does not break parsing", () => {
    expect(find("a.tpl.php", '<button class="at-icon-btn" type="button" aria-label="<?php print t(\'Sửa\'); ?>"></button>', "AT-ARIA-01")).toEqual([]);
  });
});

describe("AT-DATE-01", () => {
  const msg = (file: string, html: string) => find(file, html, "AT-DATE-01").map((f) => f.message ?? "");

  it("bare date input warns, partials included", () => {
    const f = find("a.tpl.php", '<input class="at-input" type="date" aria-label="x">', "AT-DATE-01");
    expect(f).toHaveLength(1);
    expect(f[0].level).toBe("warn");
    expect(f[0].message).toContain("at-daterange");
  });

  it("suggests the matching picker per type", () => {
    expect(msg("a.html", '<input type="datetime-local" aria-label="x">')[0]).toContain("at-datetimepicker");
    expect(msg("a.html", '<input type="month" aria-label="x">')[0]).toContain("at-monthpicker");
    expect(msg("a.html", '<input type="time" aria-label="x">')[0]).toContain("at-timepicker");
  });

  it("inputs inside a picker and text inputs are fine", () => {
    expect(msg("a.html", '<div class="at-datepicker"><input class="at-input at-datepicker__input" type="date" aria-label="x"></div>')).toEqual([]);
    expect(msg("a.html", '<input class="at-input" type="text" aria-label="x">')).toEqual([]);
  });

  it("template-generated types are skipped", () => {
    expect(msg("a.tpl.php", '<input class="at-input" type="<?php print $t ?>" aria-label="x">')).toEqual([]);
    expect(msg("a.gohtml", '<input {{ .Attrs }} type="date">')).toEqual([]);
  });
});

describe("AT-ACTIONS-01", () => {
  const btn = (label: string, v = "outline") => `<button class="at-btn at-btn--${v}" type="button">${label}</button>`;
  const header = (inner: string) => `<div class="at-page-header"><div class="at-page-header__actions">${inner}</div></div>`;
  const menu = (items: string) =>
    `<details class="at-menu"><summary class="at-menu__trigger" aria-haspopup="menu">Thao tác</summary><div class="at-menu__content" role="menu" aria-label="Thao tác">${items}</div></details>`;
  const msgs = (html: string) => find("a.tpl.php", html, "AT-ACTIONS-01").map((f) => f.message ?? "");

  it("five outline buttons in a page header warn", () => {
    const m = msgs(header(["Sửa", "Tắt phiên", "Đổi stream key", "Đổi link phát", "Xoá"].map((l) => btn(l)).join("")));
    expect(m).toHaveLength(1);
    expect(m[0]).toContain("5 buttons");
    expect(m[0]).toContain("at-menu");
  });

  it("two filled buttons in card actions warn", () => {
    const m = msgs(`<div class="at-card"><div class="at-card__actions">${btn("Lưu", "filled")}${btn("Gửi", "filled")}</div></div>`);
    expect(m).toHaveLength(1);
    expect(m[0]).toContain("filled");
  });

  it("three buttons with two filled report both", () => {
    expect(msgs(header(btn("A", "filled") + btn("B", "filled") + btn("C")))).toHaveLength(2);
  });

  it("buttons inside a menu are not counted", () => {
    const items = ["Tắt", "Đổi", "Đổi", "Xoá", "Khác"].map((l) => `<a class="at-btn at-btn--subtle" role="menuitem" href="#">${l}</a>`).join("");
    expect(msgs(header(btn("Sửa", "filled") + menu(items)))).toEqual([]);
  });

  it("icon buttons are not counted", () => {
    const icons = '<button class="at-icon-btn" type="button" aria-label="x"></button>'.repeat(3);
    expect(msgs(header(btn("Sửa", "filled") + btn("Xuất") + icons))).toEqual([]);
  });

  it("the house menu trigger (summary.at-btn) is not counted", () => {
    const trigger = '<details class="at-menu"><summary class="at-menu__trigger at-btn" aria-haspopup="menu">Thao tác</summary><div class="at-menu__content" role="menu" aria-label="Thao tác"><a class="at-menu__item" role="menuitem" href="#">Xoá</a></div></details>';
    expect(msgs(header(btn("Sửa", "filled") + btn("Tải") + trigger))).toEqual([]);
  });

  it("buttons inside a confirm dialog are not counted", () => {
    const dialog = `<dialog class="at-dialog at-dialog--sm at-confirm" id="cf" role="alertdialog" aria-labelledby="cf-t"><h2 class="at-confirm__title" id="cf-t">Xoá?</h2><div class="at-confirm__actions">${btn("Huỷ")}${btn("Xoá", "filled")}</div></dialog>`;
    expect(msgs(header(btn("Sửa", "filled") + btn("Xoá") + dialog))).toEqual([]);
  });

  it("buttons inside a popover are not counted", () => {
    const pop = `<details class="at-popover"><summary class="at-popover__trigger at-btn">Lọc</summary><div class="at-popover__content">${btn("Bỏ lọc")}${btn("Áp dụng", "filled")}</div></details>`;
    expect(msgs(`<div class="at-card"><div class="at-card__actions">${btn("Lưu", "filled")}${pop}</div></div>`)).toEqual([]);
  });

  it("buttons wrapped in a button group are counted", () => {
    expect(msgs(header(`<div class="at-button-group">${btn("A")}${btn("B")}${btn("C")}</div>`))).toHaveLength(1);
  });
});

describe("input actions", () => {
  it("icon-only action without aria-label", () => {
    expect(find("a.html", '<button class="at-input__action" type="button"></button>', "AT-ARIA-01")).toHaveLength(1);
  });

  it("actions inside the wrap are known and well placed", () => {
    const html = '<div class="at-input__wrap"><input class="at-input at-input--mono" id="u" readonly aria-label="URL"><div class="at-input__actions"><button class="at-input__action" type="button" data-at-copy="u" aria-label="Chép URL"></button></div></div>';
    expect(scanFile("a.html", html)).toEqual([]);
  });
});

describe("media video and audio (C2)", () => {
  const frame = (inner: string) => `<figure class="at-media"><div class="at-media__frame">${inner}</div><figcaption class="at-media__title">a.mp4</figcaption></figure>`;
  it("video and audio need aria-label or aria-labelledby, not alt", () => {
    expect(find("a.html", frame('<video class="at-media__image" src="a.mp4" controls></video>'), "AT-ARIA-01")).toHaveLength(1);
    expect(find("a.html", frame('<audio class="at-media__image" src="a.mp3" controls></audio>'), "AT-ARIA-01")).toHaveLength(1);
    expect(find("a.html", frame('<video class="at-media__image" src="a.mp4" controls aria-label="Xem trước"></video>'), "AT-ARIA-01")).toEqual([]);
    expect(find("a.html", frame('<video class="at-media__image" src="a.mp4" controls aria-labelledby="t"></video>'), "AT-ARIA-01")).toEqual([]);
    expect(find("a.html", frame('<img class="at-media__image" src="a.png">'), "AT-ARIA-01")).toHaveLength(1);
  });
  it("the status overlay and its states are known classes", () => {
    const html = `<figure class="at-media at-media--processing"><div class="at-media__frame"><img class="at-media__image" src="a.png" alt=""><span class="at-media__status" role="status">Đang transcode</span></div><figcaption class="at-media__title">a.mp4</figcaption></figure>`;
    expect(find("a.html", html, "AT-CLASS-01")).toEqual([]);
    expect(find("a.html", html.replace("--processing", "--error"), "AT-CLASS-01")).toEqual([]);
    expect(find("a.html", html.replace("--processing", "--audio"), "AT-CLASS-01")).toEqual([]);
  });
});

describe("decorative spinner (C2)", () => {
  it("an aria-hidden spinner inside a status needs no role", () => {
    expect(find("a.html", '<span role="status"><span class="at-spinner" aria-hidden="true"></span>Đang tải</span>', "AT-ARIA-01")).toEqual([]);
    expect(find("a.html", '<span class="at-spinner"></span>', "AT-ARIA-01")).toHaveLength(1);
  });
});

describe("empty table row (63)", () => {
  const T = (cells: string) => `<table class="at-table"><caption>Màn hình</caption><thead><tr><th scope="col">Tên</th><th scope="col">Trạng thái</th></tr></thead><tbody><tr>${cells}</tr></tbody></table>`;
  it("td.at-table__empty needs no data-label", () => {
    expect(find("a.html", T('<td class="at-table__empty" colspan="2">Chưa có màn hình nào</td>'), "AT-ARIA-01")).toEqual([]);
  });
  it("an ordinary cell without data-label is still reported", () => {
    expect(find("a.html", T('<td class="at-table__empty" colspan="2">Chưa có</td></tr><tr><td>Online</td><td data-label="Trạng thái">x</td>'), "AT-ARIA-01")).toHaveLength(1);
  });
  it("at-table__empty is a known class", () => {
    expect(find("a.html", T('<td class="at-table__empty" colspan="2">Chưa có</td>'), "AT-CLASS-01")).toEqual([]);
  });
});

describe("PHP concatenation inside a tag (52)", () => {
  const src = (attr: string) => `<?php\n$out = '<a class="at-icon-btn" href="' . url('x') . '"' . helper() . '${attr}>' . icon() . '</a>';\n`;
  it("aria-label after a PHP concatenation inside a tag is read", () => {
    expect(find("playlist_edit.inc", src(' aria-label="Sửa"'), "AT-ARIA-01")).toEqual([]);
  });
  it("the same tag without aria-label is still reported", () => {
    expect(find("playlist_edit.inc", src(""), "AT-ARIA-01")).toHaveLength(1);
  });
});

describe("PHP concatenation with > in the expression (52)", () => {
  const pre = "<?php\n$x = 1; // a > b\n";
  it("=> and > inside the expression do not end the tag", () => {
    const src = pre + `$out = '<a class="at-icon-btn" href="' . url('x', array('query' => array('a' => 1))) . '"' . ($x > 1 ? ' data-x="1"' : '') . ' aria-label="Sửa">' . icon() . '</a>';\n`;
    expect(find("a.inc", src, "AT-ARIA-01")).toEqual([]);
  });
  it("without aria-label it is still reported", () => {
    const src = pre + `$out = '<a class="at-icon-btn" href="' . url('x', array('query' => array('a' => 1))) . '">' . icon() . '</a>';\n`;
    expect(find("a.inc", src, "AT-ARIA-01")).toHaveLength(1);
  });
});

describe("PHP concatenation: conditional attributes and joined literals (52)", () => {
  it("an attribute added by the expression makes the tag a template (not reported)", () => {
    const src = `<?php\n$d = '<div class="at-progress" role="progressbar" aria-valuenow="' . $p . '" aria-valuemin="0" aria-valuemax="100"' . ($t !== '' ? ' aria-label="' . check_plain($t) . '"' : '') . ' style="--at-progress: ' . $p . '%"></div>';\n`;
    expect(find("a.inc", src, "AT-ARIA-01")).toEqual([]);
  });
  it("joined literals and a dynamic class keep the attributes after them", () => {
    const src = `<?php\nreturn '<span class="at-progress' . ($tone !== '' ? ' at-progress--' . $tone : '') . '"' . ' role="progressbar" aria-valuenow="' . $pct . '" aria-valuemin="0" aria-valuemax="100" aria-label="' . check_plain($l) . '"' . ' style="--at-progress: ' . $pct . '%"></span>';\n`;
    expect(find("a.inc", src, "AT-ARIA-01")).toEqual([]);
  });
});

describe("AT-STATE-01: states are attributes, not classes (spec 2026-12-16-state-framework)", () => {
  it("an unknown state modifier is AT-STATE-01 with the attribute to use", () => {
    const html = '<input class="at-input at-input--error" aria-label="Email">';
    const f = find("a.html", html, "AT-STATE-01");
    expect(f).toHaveLength(1);
    expect(f[0].fix).toContain("aria-invalid");
    expect(find("a.html", html, "AT-CLASS-01")).toEqual([]);
  });

  it("disabled points at the disabled attribute", () => {
    const f = find("a.html", '<button class="at-btn at-btn--disabled" type="button">x</button>', "AT-STATE-01");
    expect(f).toHaveLength(1);
    expect(f[0].fix).toContain("disabled");
  });

  it("real modifiers are left alone", () => {
    expect(find("a.html", '<div class="at-alert at-alert--success" role="status">x</div>', "AT-STATE-01")).toEqual([]);
    expect(find("a.html", '<div class="at-media at-media--error">x</div>', "AT-STATE-01")).toEqual([]);
  });

  it("other unknown classes stay AT-CLASS-01", () => {
    expect(find("a.html", '<button class="at-buton" type="button">x</button>', "AT-STATE-01")).toEqual([]);
    expect(find("a.html", '<button class="at-buton" type="button">x</button>', "AT-CLASS-01")).toHaveLength(1);
  });
});
