import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseHTML } from "linkedom";
import { beforeAll, describe, expect, it } from "vitest";
import { assetNames, releaseUrl, uiTarballName } from "../../../tools/release/assets";
import { releaseVersion } from "../../../tools/version";
import { writeCname } from "../scripts/copy-assets";

const app = join(__dirname, "..");
const repo = join(app, "..", "..");
const outRoot = join(app, "dist-test-root");
const outSub = join(app, "dist-test-ui");

/** Vitest injects Vite env vars (BASE_URL, MODE, …) into process.env; they must not leak into the Astro build. */
function cleanEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  for (const k of ["BASE_URL", "MODE", "DEV", "PROD", "SSR", "NODE_ENV"]) delete env[k];
  for (const k of Object.keys(env)) if (k.startsWith("VITEST")) delete env[k];
  return env;
}

function build(base: string, out: string) {
  rmSync(out, { recursive: true, force: true });
  execFileSync("pnpm", ["build"], {
    cwd: app,
    stdio: "ignore",
    env: { ...cleanEnv(), DOCS_BASE: base, DOCS_OUT: out },
  });
}

/** Site pages only: the vendored dist (adtrue-ui/), the static demo screens (screens/*.html) and their ai/examples copies are assets. */
const files = (dir: string, ext: string) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith(ext) && !f.startsWith("adtrue-ui/") && !f.startsWith("examples/") && !/^screens\/[^/]+\.html$/.test(f))
    .map((f) => join(dir, f));

import { components } from "@adtrue/css/registry";
import { screens } from "../../demo-html/screens";

const decode = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d))).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const exampleHtml = (c: string, f: string, base: string) =>
  readFileSync(join(repo, "packages", "css", "src", "components", c, "examples", f), "utf8").replaceAll("/adtrue-ui/", `${base}adtrue-ui/`);

const tokens = JSON.parse(readFileSync(join(repo, "packages", "tokens", "dist", "tokens.json"), "utf8"));

describe("docs site build", () => {
  beforeAll(() => {
    build("/", outRoot);
    build("/ui/", outSub);
  }, 600_000);

  it("llms.txt at site root", () => {
    expect(readFileSync(join(outRoot, "llms.txt"), "utf8")).toBe(readFileSync(join(repo, "ai", "llms.txt"), "utf8"));
  });

  it("english default, vietnamese under /vi", () => {
    const en = readFileSync(join(outRoot, "foundations", "colors", "index.html"), "utf8");
    const vi = readFileSync(join(outRoot, "vi", "foundations", "colors", "index.html"), "utf8");
    expect(en).toMatch(/<html[^>]*lang="en"/);
    expect(vi).toMatch(/<html[^>]*lang="vi"/);
  });

  it("color page lists every semantic token", () => {
    const html = readFileSync(join(outRoot, "foundations", "colors", "index.html"), "utf8");
    for (const [name, t] of Object.entries(tokens) as [string, { tier: string }][]) {
      if (t.tier === "semantic" && name.startsWith("color-")) expect(html, name).toContain(`--at-${name}`);
    }
  });

  it("every page has the copyright footer", () => {
    for (const f of files(outRoot, ".html")) {
      if (f.endsWith("404.html")) continue;
      const html = readFileSync(f, "utf8");
      expect(html, f).toContain("©");
      expect(html, f).toContain("ATT");
    }
  });

  it("no external asset urls", () => {
    for (const f of [...files(outRoot, ".html"), ...files(outRoot, ".css")]) {
      const text = readFileSync(f, "utf8");
      expect(text, f).not.toMatch(/url\(\s*["']?https?:/i);
      expect(text, f).not.toMatch(/<link[^>]*rel="(?:stylesheet|preload|icon|modulepreload)"[^>]*href="https?:/i);
      expect(text, f).not.toMatch(/<(?:script|img)[^>]*src="https?:/i);
    }
  });

  it("assets are served from the site", () => {
    expect(existsSync(join(outRoot, "adtrue-ui", "adtrue.css"))).toBe(true);
    expect(existsSync(join(outRoot, "adtrue-ui", "icons", "sprite.svg"))).toBe(true);
  });

  it("every component has en and vi pages", () => {
    for (const c of components) {
      expect(existsSync(join(outRoot, "components", c.name, "index.html")), c.name).toBe(true);
      expect(existsSync(join(outRoot, "vi", "components", c.name, "index.html")), c.name).toBe(true);
    }
  });

  it("component page contains each example's html in a code block and live", () => {
    for (const c of components) {
      const page = readFileSync(join(outRoot, "components", c.name, "index.html"), "utf8");
      const text = norm(decode(page.replace(/<[^>]+>/g, "")));
      for (const ex of c.examples.filter((e) => e.file !== "longtext.html")) {
        const html = norm(exampleHtml(c.name, ex.file, "/"));
        expect(norm(page).includes(html), `${c.name}/${ex.file} live`).toBe(true);
        const firstLine = norm(exampleHtml(c.name, ex.file, "/").split("\n")[0]);
        expect(text.includes(norm(decode(firstLine.replace(/<[^>]+>/g, "")))) || norm(decode(page)).includes(firstLine), `${c.name}/${ex.file} code`).toBe(true);
      }
    }
  });

  it("React tab shows tsx code for button", () => {
    const page = decode(readFileSync(join(outRoot, "components", "button", "index.html"), "utf8").replace(/<[^>]+>/g, ""));
    const tsx = readFileSync(join(repo, "packages", "react", "examples", "button", "basic.tsx"), "utf8");
    for (const line of tsx.split("\n").filter((l) => l.trim())) expect(norm(page)).toContain(norm(line));
  });

  it("component pages link their Mantine reference", () => {
    for (const lang of ["", "vi/"]) expect(readFileSync(join(outRoot, lang, "components", "button", "index.html"), "utf8")).toContain("https://mantine.dev/core/button/");
  });

  it("getting started credits Mantine in en and vi", () => {
    for (const lang of ["", "vi/"]) expect(readFileSync(join(outRoot, lang, "getting-started", "index.html"), "utf8")).toContain("https://mantine.dev");
    // Versioning policy (F7) on Getting started, both locales.
    expect(readFileSync(join(outRoot, "getting-started", "index.html"), "utf8")).toMatch(/<h2[^>]*>Versioning policy/);
    expect(readFileSync(join(outRoot, "vi", "getting-started", "index.html"), "utf8")).toMatch(/<h2[^>]*>Chính sách phiên bản/);
  });

  it("props table lists variant", () => {
    const page = readFileSync(join(outRoot, "components", "button", "index.html"), "utf8");
    expect(page).toMatch(/<table class="at-doc-table"[^]*?<code>variant<\/code>[^]*?&quot;filled&quot;/);
    expect(readFileSync(join(outRoot, "vi", "components", "button", "index.html"), "utf8")).toContain('id="props"');
  });

  it("every screen has en and vi pages", () => {
    for (const sc of screens) {
      expect(existsSync(join(outRoot, "screens", sc.id, "index.html")), sc.id).toBe(true);
      expect(existsSync(join(outRoot, "vi", "screens", sc.id, "index.html")), sc.id).toBe(true);
    }
  });

  it("screen page iframe src respects base", () => {
    const html = readFileSync(join(outSub, "screens", "dashboard", "index.html"), "utf8");
    const srcs = [...html.matchAll(/<iframe[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
    expect(srcs.length).toBeGreaterThan(0);
    for (const s of srcs) expect(s.startsWith("/ui/screens/"), s).toBe(true);
    expect(existsSync(join(outSub, "screens", "dashboard.html"))).toBe(true);
  });

  it("screen page shows HTML and Next.js code", () => {
    const text = decode(readFileSync(join(outRoot, "screens", "dashboard", "index.html"), "utf8").replace(/<[^>]+>/g, ""));
    expect(text).toContain('class="at-shell"');
    expect(text).toContain("DashboardContent");
  });

  it("names stay English in the vietnamese docs: every page title and sidebar label matches its English twin", () => {
    const pages = files(outRoot, ".html").map((f) => f.slice(outRoot.length + 1)).filter((f) => f !== "404.html" && !f.startsWith("vi/") && f !== "index.html");
    const read = (f: string) => parseHTML(readFileSync(join(outRoot, f), "utf8")).document;
    const sidebar = (d: Document) => [...d.querySelectorAll("#starlight__sidebar a, #starlight__sidebar summary")].map((a) => norm(a.textContent ?? ""));
    for (const f of pages) {
      const en = read(f);
      const vi = read(`vi/${f}`);
      expect(norm(vi.querySelector("h1")?.textContent ?? ""), f).toBe(norm(en.querySelector("h1")?.textContent ?? ""));
      expect(sidebar(vi), f).toEqual(sidebar(en));
    }
    expect(norm(read("vi/components/divider/index.html").querySelector("h1")!.textContent!)).toBe("Divider");
  });

  it("guide pages exist in both locales with English h1", () => {
    const h1 = (f: string) => norm(parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document.querySelector("h1")?.textContent ?? "");
    for (const p of ["foundations/principles", "ui-patterns/navigation", "scenarios/create", "ui-patterns", "scenarios"]) {
      expect(existsSync(join(outRoot, p, "index.html")), p).toBe(true);
      expect(existsSync(join(outRoot, "vi", p, "index.html")), `vi/${p}`).toBe(true);
    }
    expect(h1("ui-patterns/navigation")).toBe("Navigation");
    expect(h1("vi/ui-patterns/navigation")).toBe("Navigation");
    expect(h1("ui-patterns")).toBe("UI patterns");
    expect(h1("scenarios")).toBe("Scenarios");
  });

  it("Forms allows inline edit of one value and links to the component (spec 2026-12-17-components-3b §4)", () => {
    for (const f of ["ui-patterns/forms", "vi/ui-patterns/forms"]) {
      const html = readFileSync(join(outRoot, f, "index.html"), "utf8");
      expect(html, f).not.toContain("rather than turning text into an input in place");
      expect(html, f).not.toContain("thay vì biến chữ thành ô nhập tại chỗ");
      expect(html, f).toMatch(/href="[^"]*components\/inline-edit\/"/);
    }
  });

  it("deprecated error-page (spec 2026-12-18-own-components-review §3.2, review focus 5)", () => {
    for (const f of ["components/error-page", "vi/components/error-page"]) {
      const d = parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
      expect(d.querySelector("h1")?.textContent?.trim(), f).toBe("Error page");
      const warn = [...d.querySelectorAll(".at-alert--warning")].find((a) => a.querySelector('a[href$="components/result/"]'));
      expect(warn, `${f}: a warning links to Result`).toBeTruthy();
      expect(warn!.textContent, f).toContain("1.22.0");
    }
    const sidebar = JSON.parse(readFileSync(join(__dirname, "..", "src", "component-sidebar.json"), "utf8")) as { items: { link: string; badge?: { text: string } }[] }[];
    const item = sidebar.flatMap((g) => g.items).find((i) => i.link === "/components/error-page/");
    expect(item?.badge?.text).toBe("Deprecated");
  });

  it("Coverage lists AdTRUE-only and deprecated components (spec 2026-12-18-own-components-review §4)", () => {
    for (const [f, own, dep] of [["foundations/coverage", "AdTRUE only", "Deprecated"], ["vi/foundations/coverage", "Riêng AdTRUE", "Đã bỏ"]] as const) {
      const d = parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
      const table = (h: string) => {
        const h2 = [...d.querySelectorAll("main h2")].find((x) => x.textContent?.trim() === h);
        expect(h2, `${f}: h2 ${h}`).toBeTruthy();
        let el = h2!.nextElementSibling;
        while (el && !el.querySelector("table") && el.tagName !== "TABLE") el = el.nextElementSibling;
        return el!;
      };
      const ownRow = [...table(own).querySelectorAll("tr")].find((tr) => tr.querySelector('a[href$="components/quick-filter/"]'));
      expect(ownRow?.textContent, f).toContain("Segmented");
      const depRow = [...table(dep).querySelectorAll("tr")].find((tr) => tr.querySelector('a[href$="components/error-page/"]'));
      expect(depRow?.textContent, f).toContain("1.22.0");
      expect(depRow?.querySelector('a[href$="components/result/"]'), f).toBeTruthy();
    }
  });

  it("equivalents list every name of one system (spec 2026-12-18-own-components-review §2)", () => {
    for (const f of ["components/dropdown-menu", "vi/components/dropdown-menu"]) {
      const line = parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document.querySelector("[data-equivalents]")?.textContent ?? "";
      expect(line, f).toContain("Menu buttons");
      expect(line, f).toContain("Overflow menu");
    }
  });

  it("batch 3e guides (spec 2026-12-18-components-3e §4): Forms picks colors and mentions; Coverage says step 3 is done", () => {
    const doc = (f: string) => parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
    for (const f of ["ui-patterns/forms", "vi/ui-patterns/forms"]) {
      const items = [...doc(f).querySelectorAll("main li")];
      const colors = items.find((li) => li.querySelector('a[href$="components/color-picker/"]') && li.querySelector('a[href$="components/swatch/"]'));
      expect(colors, `${f}: one rule links Color picker and Swatch`).toBeTruthy();
      expect(colors!.textContent, f).toContain("data-at-contrast-with");
      const mention = items.find((li) => li.querySelector('a[href$="components/mentions/"]'));
      expect(mention, `${f}: a rule links Mentions`).toBeTruthy();
      expect(mention!.textContent, f).toContain("mentions[]");
    }
    for (const f of ["foundations/coverage", "vi/foundations/coverage"]) {
      const html = readFileSync(join(outRoot, f, "index.html"), "utf8");
      expect(html, f).not.toContain("3a–3e");
      expect(html, f).not.toContain("Batch 3");
    }
  });

  it("batch 3d guides (spec 2026-12-18-components-3d §7): time views table, Back to top, AI content", () => {
    const doc = (f: string) => parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
    for (const f of ["ui-patterns/data-tables", "vi/ui-patterns/data-tables"]) {
      const tables = [...doc(f).querySelectorAll("main table")];
      const timeTable = tables.find((t) => t.querySelector('a[href$="components/event-calendar/"]') && t.querySelector('a[href$="components/schedule/"]'));
      expect(timeTable, `${f}: one table links Event calendar and Schedule`).toBeTruthy();
      const html = doc(f).querySelector("main")!.innerHTML;
      expect(html, f).toContain("at-table--choice");
    }
    for (const f of ["ui-patterns/overflow-content", "vi/ui-patterns/overflow-content"]) expect(doc(f).querySelector('main a[href$="components/back-to-top/"]'), f).not.toBeNull();
    for (const f of ["foundations/content", "vi/foundations/content"]) expect(doc(f).querySelector('main a[href$="components/ai-label/"]'), f).not.toBeNull();
  });

  it("Overflow content and Status indicators pages (spec 2026-12-17-missing-components §4.7–4.8): both locales, placed in the sidebar", () => {
    const doc = (f: string) => parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
    for (const [slug, title] of [["overflow-content", "Overflow content"], ["status-indicators", "Status indicators"]]) {
      for (const f of [`ui-patterns/${slug}`, `vi/ui-patterns/${slug}`]) expect(norm(doc(f).querySelector("h1")?.textContent ?? ""), f).toBe(title);
    }
    for (const f of ["ui-patterns/overflow-content", "vi/ui-patterns/overflow-content"]) {
      const labels = [...doc(f).querySelectorAll("#starlight__sidebar a")].map((a) => norm(a.textContent ?? ""));
      expect(labels.indexOf("Overflow content"), f).toBe(labels.indexOf("Empty states") + 1);
      expect(labels.indexOf("Status indicators"), f).toBe(labels.indexOf("Notification messaging") + 1);
    }
  });

  it("Common actions page (spec 2026-12-17-components-3b §5): both locales, right after Data tables, with the 17 standard labels", () => {
    const doc = (f: string) => parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
    for (const f of ["ui-patterns/common-actions", "vi/ui-patterns/common-actions"]) {
      expect(norm(doc(f).querySelector("h1")?.textContent ?? ""), f).toBe("Common actions");
      const labels = [...doc(f).querySelectorAll("#starlight__sidebar a")].map((a) => norm(a.textContent ?? ""));
      expect(labels.indexOf("Common actions"), f).toBe(labels.indexOf("Data tables & lists") + 1);
      const text = doc(f).querySelector("main")?.textContent ?? "";
      for (const label of ["Thêm", "Tạo", "Sửa", "Lưu", "Huỷ", "Xoá", "Gỡ", "Đóng", "Xuất", "Nhập", "Lọc", "Tìm", "Làm mới", "Đặt lại", "Nhân bản", "Chép", "Gửi duyệt"]) expect(text, `${f}: ${label}`).toContain(label);
    }
  });

  it("Dialogs and Global header pages (spec 2026-12-17-components-3c §4–5): both locales, placed in the sidebar; Topbar anatomy moved off Navigation", () => {
    const doc = (f: string) => parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
    for (const [f, h1] of [["ui-patterns/dialogs", "Dialogs"], ["vi/ui-patterns/dialogs", "Dialogs"], ["ui-patterns/global-header", "Global header"], ["vi/ui-patterns/global-header", "Global header"]]) {
      expect(norm(doc(f).querySelector("h1")?.textContent ?? ""), f).toBe(h1);
      const labels = [...doc(f).querySelectorAll("#starlight__sidebar a")].map((a) => norm(a.textContent ?? ""));
      expect(labels.indexOf("Global header"), f).toBe(labels.indexOf("Navigation") + 1);
      expect(labels.indexOf("Dialogs"), f).toBe(labels.indexOf("Common actions") + 1);
    }
    for (const [f, h3, link] of [["ui-patterns/navigation", "Topbar anatomy", "/ui-patterns/global-header/"], ["vi/ui-patterns/navigation", "Cấu trúc Topbar chuẩn", "/vi/ui-patterns/global-header/"]]) {
      const d = doc(f);
      expect([...d.querySelectorAll("main h3")].map((h) => norm(h.textContent ?? "")), f).not.toContain(h3);
      expect(d.querySelector(`main a[href="${link}"]`), f).not.toBeNull();
    }
    for (const f of ["ui-patterns/global-header", "vi/ui-patterns/global-header"]) expect(doc(f).querySelector("main")?.textContent ?? "", f).toContain("AT-TOPBAR-01");
  });

  it("guide sections use the page language; Built from and Related close the page", () => {
    const en = readFileSync(join(outRoot, "ui-patterns", "navigation", "index.html"), "utf8");
    const vi = readFileSync(join(outRoot, "vi", "ui-patterns", "navigation", "index.html"), "utf8");
    for (const t of ["Mục đích", "Cấu tạo", "Quy tắc", "Nên và không nên", "Trợ năng", "Mở rộng", "Ghép từ", "Đọc tiếp"]) expect(vi, t).toMatch(new RegExp(`<h2[^>]*>${t}`));
    for (const t of ["Intent", "Anatomy", "Rules", "Do and don(?:'|&#39;|’)t", "Accessibility", "Extending", "Built from", "Related"]) expect(en, t).toMatch(new RegExp(`<h2[^>]*>${t}`));
    expect(en).toContain('href="/components/breadcrumb/"');
    expect(vi).toContain('href="/vi/components/breadcrumb/"');
    expect(en).toContain('href="/foundations/principles/"');
    expect(vi).toContain('href="/vi/foundations/principles/"');
  });

  it("sidebar order: Principles first in Foundations; UI patterns and Scenarios before Components", () => {
    const d = parseHTML(readFileSync(join(outRoot, "components", "button", "index.html"), "utf8")).document;
    const labels = [...d.querySelectorAll("#starlight__sidebar a, #starlight__sidebar summary")].map((a) => norm(a.textContent ?? ""));
    expect(labels.indexOf("Principles")).toBeLessThan(labels.indexOf("Color"));
    expect(labels.indexOf("Icons")).toBeLessThan(labels.indexOf("UI patterns"));
    expect(labels.indexOf("Navigation")).toBeGreaterThan(labels.indexOf("UI patterns"));
    expect(labels.indexOf("Scenarios")).toBeLessThan(labels.indexOf("Components"));
  });

  it("Coverage page (spec 2026-12-17-missing-components): both locales, right after States, rows from the catalog", () => {
    const doc = (f: string) => parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
    for (const f of ["foundations/coverage", "vi/foundations/coverage"]) {
      expect(norm(doc(f).querySelector("h1")?.textContent ?? ""), f).toBe("Coverage");
      const labels = [...doc(f).querySelectorAll("#starlight__sidebar a")].map((a) => norm(a.textContent ?? ""));
      expect(labels.indexOf("Coverage"), f).toBe(labels.indexOf("States") + 1);
    }
    expect(norm(doc("foundations/coverage").querySelector('[data-coverage-row="ant:Rate"] [data-coverage-status]')?.textContent ?? "")).toBe("Dropped");
    expect(norm(doc("vi/foundations/coverage").querySelector('[data-coverage-row="ant:Rate"] [data-coverage-status]')?.textContent ?? "")).toBe("Bỏ");
    expect(doc("foundations/coverage").querySelector('[data-coverage-row="ant:Steps"] a')?.getAttribute("href")).toBe("/components/stepper/");
  });

  it("States page (spec 2026-12-16-state-framework): both locales, after Typography, grid shows no missing state and the exemptions", () => {
    const doc = (f: string) => parseHTML(readFileSync(join(outRoot, f, "index.html"), "utf8")).document;
    for (const f of ["foundations/states", "vi/foundations/states"]) expect(norm(doc(f).querySelector("h1")?.textContent ?? ""), f).toBe("States");
    for (const f of ["foundations/states", "vi/foundations/states"]) {
      const labels = [...doc(f).querySelectorAll("#starlight__sidebar a")].map((a) => norm(a.textContent ?? ""));
      expect(labels.indexOf("States"), f).toBe(labels.indexOf("Typography") + 1);
    }
    const cell = (row: string, state: string) => doc("foundations/states").querySelector(`[data-state-cell="${row}:${state}"]`);
    expect(norm(cell("table", "skeleton")?.textContent ?? "")).toBe("✓");
    expect([...doc("foundations/states").querySelectorAll("[data-state-cell]")].filter((c) => norm(c.textContent ?? "") === "Missing").length).toBe(0);
    expect(norm(cell("button-group", "loading")?.textContent ?? "")).toBe("Exempt");
    expect(cell("button-group", "loading")?.getAttribute("title")).toBeTruthy();
    expect(cell("input", "invalid")?.querySelector("a")?.getAttribute("href")).toBe("/components/input/#states");
    expect([...doc("vi/foundations/states").querySelectorAll("[data-state-cell]")].filter((c) => norm(c.textContent ?? "") === "Thiếu").length).toBe(0);
    expect(decode(readFileSync(join(outRoot, "components", "table", "index.html"), "utf8"))).not.toContain("Missing:");
    expect(decode(readFileSync(join(outRoot, "components", "input", "index.html"), "utf8"))).not.toContain("Missing:");
  });

  it("dont examples are marked, say why and list the broken rules", () => {
    const en = readFileSync(join(outRoot, "ui-patterns", "navigation", "index.html"), "utf8");
    expect(en).toContain("data-at-dont");
    expect(en).toContain("AT-ARIA-01");
    expect(decode(en)).toContain("Screen readers announce only");
    expect(en).toMatch(/Don(?:'|&#39;|’)t/);
    const vi = readFileSync(join(outRoot, "vi", "ui-patterns", "navigation", "index.html"), "utf8");
    expect(vi).toContain("data-at-dont");
    expect(vi).toContain("AT-ARIA-01");
    expect(decode(vi)).toContain("Trình đọc màn hình chỉ đọc được");
    expect(vi).toMatch(/Không nên/);
  });

  it("guide examples and links carry the base under /ui/", () => {
    const html = readFileSync(join(outSub, "ui-patterns", "navigation", "index.html"), "utf8");
    expect(html).not.toMatch(/(?:src|href)="\/(?:adtrue-ui|components|foundations|ui-patterns)\//);
    expect(html).toContain('href="/ui/foundations/principles/"');
  });

  it("hand-written foundations pages are kept", () => {
    for (const f of ["colors", "typography", "spacing", "radius", "elevation", "motion", "icons"]) expect(existsSync(join(outRoot, "foundations", f, "index.html")), f).toBe(true);
  });

  it("component page links the guides that use it", () => {
    const en = readFileSync(join(outRoot, "components", "bottom-nav", "index.html"), "utf8");
    expect(en).toContain('href="/ui-patterns/navigation/"');
    expect(readFileSync(join(outRoot, "vi", "components", "bottom-nav", "index.html"), "utf8")).toContain('href="/vi/ui-patterns/navigation/"');
  });

  it("sidebar lists all components", () => {
    const page = readFileSync(join(outRoot, "components", "button", "index.html"), "utf8");
    for (const c of components) expect(page, c.name).toContain(`href="/components/${c.name}/"`);
  });

  it("Chart page has live Chart.js examples, loaded from the docs' own dist (spec 2026-12-04-transcoder-feedback-1.8 §7)", () => {
    for (const [out, base] of [[outRoot, "/"], [outSub, "/ui/"]] as const) {
      for (const lang of ["", "vi/"]) {
        const page = readFileSync(join(out, lang, "components", "chart", "index.html"), "utf8");
        const { document } = parseHTML(page);
        const gallery = document.querySelector(".at-doc-chart-gallery");
        expect(gallery, `${base}${lang}`).not.toBeNull();
        expect(gallery!.querySelectorAll('canvas[role="img"][aria-label]').length).toBe(5);
        expect(page).toMatch(new RegExp(`<script[^>]*src="${base}adtrue-ui/adtrue-chart\\.js"`));
        expect(page).not.toMatch(/<script[^>]*src="https?:/);
      }
    }
  });

  it("adtrue.js loaded with base", () => {
    expect(readFileSync(join(outSub, "components", "button", "index.html"), "utf8")).toMatch(/<script[^>]*src="\/ui\/adtrue-ui\/adtrue\.js"/);
  });

  it("base path respected", () => {
    const html = readFileSync(join(outSub, "ai", "index.html"), "utf8");
    expect(html).toContain('href="/ui/adtrue-ui/adtrue.css"');
    for (const f of files(outSub, ".html")) {
      const text = readFileSync(f, "utf8");
      for (const m of text.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
        expect(m[1].startsWith("/ui/"), `${f}: ${m[1]}`).toBe(true);
      }
    }
    // the llms.txt link on the AI page resolves inside the base
    expect(existsSync(join(outSub, "llms.txt"))).toBe(true);
  });

  it("download page links every release asset", () => {
    const v = releaseVersion(repo);
    for (const page of [join(outRoot, "download", "index.html"), join(outRoot, "vi", "download", "index.html")]) {
      const html = readFileSync(page, "utf8");
      for (const name of assetNames(v)) expect(html, `${page}: ${name}`).toContain(releaseUrl(v, name));
      expect(html, page).toContain("adtrue-ui init");
      expect(html, page).toContain("adtrue-ui outdated");
      expect(html, page).toContain("adtrue-ui upgrade");
      // adtrue-ui (init, check) comes from @adtrue/lint: the install command must include it.
      expect(html, page).toContain(`pnpm add -D ${releaseUrl(v, "adtrue-lint-" + v + ".tgz")}`);
      // One-command install of the dependency-free @adtrue/ui package.
      expect(html, page).toContain(`npm i ${releaseUrl(v, uiTarballName(v))}`);
      expect(html, page).toContain("npx --no-install adtrue-ui check");
    }
  });

  it("changelog page shows the current version", () => {
    const v = releaseVersion(repo);
    expect(readFileSync(join(outRoot, "changelog", "index.html"), "utf8")).toContain(v);
    expect(readFileSync(join(outRoot, "vi", "changelog", "index.html"), "utf8")).toContain(v);
  });

  it("header shows the version badge, linking to the changelog", () => {
    const v = releaseVersion(repo);
    const cases: [string, string][] = [
      [join(outRoot, "index.html"), "/changelog/"],
      [join(outRoot, "vi", "index.html"), "/vi/changelog/"],
      [join(outRoot, "components", "button", "index.html"), "/changelog/"],
      [join(outSub, "vi", "components", "button", "index.html"), "/ui/vi/changelog/"],
    ];
    for (const [page, href] of cases) {
      const { document } = parseHTML(readFileSync(page, "utf8"));
      const badge = document.querySelector("header a.at-doc-version");
      expect(badge, page).not.toBeNull();
      expect(badge!.textContent!.trim(), page).toBe(`v${v}`);
      expect(badge!.getAttribute("href"), page).toBe(href);
      expect(badge!.classList.contains("at-badge"), page).toBe(true);
    }
  });

  it("every page has an English default twin without Vietnamese prose", () => {
    const VI = /[ạảãàáâậầấẩẫăắằặẳẵđêềếệểễơờớợởỡưừứựửữộồốổỗịỉĩìíọỏõòóụủũùúỵỷỹỳýẹẻẽèé]/i;
    const pages = files(outRoot, ".html").map((f) => f.slice(outRoot.length + 1)).filter((f) => f !== "404.html");
    const enPages = pages.filter((f) => !f.startsWith("vi/"));
    const missing = enPages.filter((f) => !pages.includes(`vi/${f}`));
    expect(missing).toEqual([]);
    const leaks: string[] = [];
    for (const f of enPages.filter((p) => !p.startsWith("changelog/"))) {
      const { document } = parseHTML(readFileSync(join(outRoot, f), "utf8"));
      const main = document.querySelector("main");
      if (!main) continue;
      // Live demos, code and embedded screens show the product's own (Vietnamese) UI text on purpose.
      for (const el of main.querySelectorAll(".at-doc-example, pre, code, iframe, script, style, template, .expressive-code")) el.remove();
      // Quoted UI strings ("Đã chép") are what the component shows, not prose.
      const text = (main.textContent ?? "").replace(/"[^"]*"|“[^”]*”/g, " ");
      const line = text.split(/(?<=[.!?])\s+|\n/).find((l) => VI.test(l));
      if (line) leaks.push(`${f}: ${line.trim().slice(0, 120)}`);
    }
    expect(leaks).toEqual([]);
  });

  it("llms.txt is served and every link resolves", () => {
    const llms = readFileSync(join(outRoot, "llms.txt"), "utf8");
    expect(llms).toContain("> Version:");
    const links = [...llms.matchAll(/\]\(\.\/([^)]+)\)/g)].map((m) => m[1]);
    expect(links).toContain("consumer/AGENTS.md");
    for (const l of links) expect(existsSync(join(outRoot, l)), l).toBe(true);
  });

  it("CNAME only when DOCS_CNAME is set", () => {
    const dir = mkdtempSync(join(tmpdir(), "at-cname-"));
    writeCname(dir, {});
    expect(existsSync(join(dir, "CNAME"))).toBe(false);
    writeCname(dir, { DOCS_CNAME: "ui.example.com" });
    expect(readFileSync(join(dir, "CNAME"), "utf8")).toBe("ui.example.com\n");
    writeCname(dir, {});
    expect(existsSync(join(dir, "CNAME"))).toBe(false);
  });
});

