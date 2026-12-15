import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { zipSync } from "fflate";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { scanFile } from "../../../packages/lint/src/scan";
import { generateAi, loadInputs } from "../src/generate";
import { releaseUrl, tarballName } from "../../release/assets";

const repo = join(__dirname, "..", "..", "..");
const files = generateAi(loadInputs(repo));
const STACKS = ["nextjs-app-router", "nextjs-tailwind-v4", "drupal7-tabler", "go-html-template", "codeigniter-laravel", "static-html"];
const SECTIONS = ["Install", "Load", "Page shell", "Forms", "Behaviors / JavaScript", "Check", "Pitfalls"];
const EXT: Record<string, string> = { html: "x.html", tsx: "x.tsx", php: "x.tpl.php", blade: "x.blade.php", gohtml: "x.gohtml" };
const blocks = (md: string) => [...md.matchAll(/```([\w-]*)[^\n]*\n([\s\S]*?)```/g)].map((m) => ({ lang: m[1], code: m[2] }));
const recipe = (s: string) => files[`recipes/${s}.md`];
const hasGo = spawnSync("go", ["version"]).status === 0;

describe("which stylesheet pages load", () => {
  // Loading lines: <link href=…>, Drupal .info stylesheets[], Go atAsset, "Load `adtrue.css`" instructions.
  const LOADS_FULL = /href=[^\n>]*\/adtrue\.css\b|href=\{[^\n}]*\/adtrue\.css`|stylesheets\[all\]\[\] = \S*adtrue\.css\b|atAsset "adtrue\.css"|[Ll]oad `adtrue-reset\.css` then `adtrue\.css`/;

  it("generated AI docs load adtrue.min.css, never the readable adtrue.css", () => {
    for (const [name, text] of Object.entries(files)) {
      if (typeof text !== "string") continue;
      expect(LOADS_FULL.exec(text)?.[0], name).toBeUndefined();
    }
    for (const s of STACKS) if (!s.startsWith("nextjs-tailwind")) expect(recipe(s), s).toContain("adtrue.min.css");
  });

  it("the Getting started pages load adtrue.min.css", () => {
    for (const p of ["apps/docs/src/content/docs/getting-started.mdx", "apps/docs/src/content/docs/vi/getting-started.mdx"]) {
      const text = readFileSync(join(repo, p), "utf8");
      expect(LOADS_FULL.exec(text)?.[0], p).toBeUndefined();
      expect(text, p).toContain('href="/adtrue-ui/adtrue.min.css"');
    }
  });
});

describe("ai/recipes", () => {
  it("migrate recipe ends with Remove Tabler; Drupal 7 recipe shows how to load reset and scheme", () => {
    const md = recipe("migrate-from-tabler-bootstrap");
    const heads = [...md.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    const i = heads.indexOf("5. Remove Tabler");
    expect(i, heads.join(" | ")).toBeGreaterThan(-1);
    expect(heads[i + 1]).toBe("Checklist after each page");
    const section = md.slice(md.indexOf("## 5. Remove Tabler"), md.indexOf("## Checklist after each page"));
    for (const w of ["adtrue-reset.css", "adtrue-scheme.js", "AT-FONT-01", "color-scheme"]) expect(section, w).toContain(w);
    const code = blocks(section).map((b) => b.code).join("\n");
    expect(code.indexOf("adtrue-reset.css")).toBeGreaterThan(-1);
    expect(code.indexOf("adtrue-reset.css")).toBeLessThan(code.indexOf("adtrue.min.css"));
    const d7 = recipe("drupal7-tabler");
    expect(d7).toMatch(/drupal_add_css\([^;]*adtrue-reset\.css[^;]*'weight'/);
    expect(d7).toMatch(/drupal_add_js\([^;]*adtrue-scheme\.js[^;]*'scope' => 'header'/);
    expect(d7).toContain("migrate-from-tabler-bootstrap.md#5-remove-tabler");
  });

  it("every recipe has the fixed sections", () => {
    for (const s of STACKS) {
      expect(recipe(s), s).toBeTruthy();
      for (const h of SECTIONS) expect(recipe(s), `${s}: ## ${h}`).toContain(`\n## ${h}\n`);
    }
  });

  it("Next.js recipes install from the release URLs, with @adtrue/lint as a dev dependency", () => {
    const v = loadInputs(repo).version;
    const md = recipe("nextjs-app-router");
    for (const p of ["react", "css", "js", "icons"] as const) expect(md, p).toContain(releaseUrl(v, tarballName(p, v)));
    expect(md).toContain(`pnpm add -D ${releaseUrl(v, tarballName("lint", v))}`);
    expect(md).not.toContain("./vendor/adtrue-react");
    expect(recipe("nextjs-tailwind-v4")).toContain(releaseUrl(v, tarballName("tokens", v)));
  });

  it("server-rendered recipes run the checker shipped in the dist zip", () => {
    const v = loadInputs(repo).version;
    for (const s of ["drupal7-tabler", "go-html-template", "codeigniter-laravel", "static-html", "migrate-from-tabler-bootstrap"]) {
      expect(recipe(s), s).not.toContain("npx --no-install adtrue-ui");
      // Go: vendor/ at the module root switches the go command to -mod=vendor, so the release lives in third_party/.
      const dir = s === "go-html-template" ? "third_party" : "vendor";
      expect(recipe(s), s).toContain(`node ${dir}/adtrue-ui-${v}/bin/adtrue-ui.mjs check`);
    }
  });

  it("Next.js recipes show the Stylelint and ESLint configs", () => {
    for (const s of ["nextjs-app-router", "nextjs-tailwind-v4"]) {
      expect(recipe(s), s).toContain('from "@adtrue/lint/stylelint"');
      expect(recipe(s), s).toContain('from "@adtrue/lint/eslint"');
    }
  });

  it("every code block in recipes is clean of adtrue-ui check", () => {
    for (const s of STACKS) for (const b of blocks(recipe(s))) if (EXT[b.lang]) expect(scanFile(`${s}.${EXT[b.lang]}`, b.code), `${s} ${b.lang}`).toEqual([]);
  });

  it("next recipe config compiles", () => {
    const block = blocks(recipe("nextjs-app-router")).find((b) => b.code.includes("NextConfig"));
    const real = readFileSync(join(repo, "apps", "demo-next", "next.config.ts"), "utf8").split("\n").filter((l) => !l.includes("distDir")).join("\n");
    expect(block?.code.trim()).toBe(real.trim());
  });

  it("tailwind recipe input equals the tested tailwind consumer fixture", () => {
    const fixture = readFileSync(join(repo, "tests", "fixtures", "tailwind-consumer", "input.css"), "utf8").trim();
    expect(blocks(recipe("nextjs-tailwind-v4")).some((b) => b.lang === "css" && b.code.trim() === fixture)).toBe(true);
  });

  it.runIf(hasGo)("go recipe template parses with html/template", () => {
    const tpl = blocks(recipe("go-html-template")).find((b) => b.lang === "gohtml");
    expect(tpl).toBeTruthy();
    const dir = mkdtempSync(join(tmpdir(), "at-go-"));
    writeFileSync(join(dir, "page.gohtml"), tpl!.code);
    writeFileSync(join(dir, "main.go"), 'package main\nimport ("html/template"; "os")\nfunc main(){ f := template.FuncMap{"atAsset": func(string) string { return "" }, "atIcon": func(string, int) template.HTML { return "" }}; t := template.Must(template.New("page.gohtml").Funcs(f).ParseFiles(os.Args[1])); _ = t }\n');
    execFileSync("go", ["run", join(dir, "main.go"), join(dir, "page.gohtml")], { cwd: dir, env: { ...process.env, GO111MODULE: "off" } });
  });

  it("recipes never load assets from http(s)", () => {
    for (const s of STACKS) for (const b of blocks(recipe(s))) expect(b.code, s).not.toMatch(/(?:src|href)=["']https?:|url\(\s*["']?https?:|@import\s+["']https?:/);
  });

  it("rules.md points React users to the recipe and has no broken inline code", () => {
    const rules = files["rules.md"];
    expect(rules).toContain("recipes/nextjs-app-router.md");
    const section = rules.slice(rules.indexOf("## React / Next.js"), rules.indexOf("## Visual direction"));
    for (const line of section.split("\n").filter((l) => !l.startsWith("```"))) expect((line.match(/`/g) ?? []).length % 2, line).toBe(0);
  });

  it("llms.txt lists the recipes", () => {
    for (const s of STACKS) expect(files["llms.txt"]).toContain(`./recipes/${s}.md`);
  });
});

const goBlock = (lang: string, marker: string) => blocks(recipe("go-html-template")).find((b) => b.lang === lang && b.code.includes(marker))?.code;
/** A release-shaped zip (adtrue-ui-<v>/… + manifest.json in the release format). */
function fakeZip(v: string, tamper = false): Uint8Array {
  const enc = (s: string) => new TextEncoder().encode(s);
  const files: Record<string, Uint8Array> = {
    "adtrue.css": enc("/*! AdTRUE UI */ .at-root{}\n"), "adtrue.css.gz": enc("gz"), "adtrue.css.br": enc("br"), "adtrue.min.css": enc(".at-root{}"), "adtrue-reset.css": enc("*{}"), "adtrue.js": enc("void 0;"),
    "components/button.css": enc(".at-btn{}"), "fonts/inter.woff2": enc("font"), "icons/sprite.svg": enc("<svg/>"), "brand/logo.png": enc("png"),
    "bin/adtrue-ui.mjs": enc("// cli"), "VERSION": enc(`${v}\n`),
  };
  const hashes = Object.fromEntries(Object.keys(files).sort().map((f) => [f, `sha256-${createHash("sha256").update(files[f]).digest("hex")}`]));
  files["manifest.json"] = enc(JSON.stringify({ name: "adtrue-ui", version: v, date: "2026-12-03", commit: "0", files: hashes }, null, 2) + "\n");
  if (tamper) files["adtrue.css"] = enc("/* changed */");
  return zipSync(Object.fromEntries(Object.entries(files).map(([k, d]) => [`adtrue-ui-${v}/${k}`, d])));
}

describe("go recipe", () => {
  const v = loadInputs(repo).version;
  it("installs with curl, verifies manifest hashes, embeds and caches by version", () => {
    const md = recipe("go-html-template");
    for (const s of [`adtrue-ui-dist-$V.zip`, `V=${v}`, "shasum -a 256", "go:embed", "immutable", "atAsset", "atIcon", "script-src 'self'"]) expect(md, s).toContain(s);
    // Progress sets style="--at-progress: …": a strict CSP needs style-src-attr for it.
    expect(md).toContain("style-src-attr 'unsafe-inline'");
    expect(md).toContain("at-progress");
    // The version comes from the embedded VERSION file, not a constant to keep in sync by hand.
    expect(md).not.toMatch(/AdtrueVersion\s*=\s*"/);
    // Go projects re-run the install script; `adtrue-ui upgrade` would only update third_party/.
    expect(md).toContain("adtrue-ui upgrade");
    expect(md).toContain("mux.Handle(web.AdtruePattern, web.AdtrueHandler())");
  });

  function runInstall(tamper: boolean) {
    const script = goBlock("bash", "shasum");
    expect(script, "install script").toBeTruthy();
    const dir = mkdtempSync(join(tmpdir(), "at-go-install-"));
    mkdirSync(join(dir, "dl", `v${v}`), { recursive: true });
    writeFileSync(join(dir, "dl", `v${v}`, `adtrue-ui-dist-${v}.zip`), fakeZip(v, tamper));
    // Pasted into an interactive shell: the block must not exit that shell (set -e / trap EXIT), even when the check fails.
    const r = spawnSync("bash", ["-c", `${script!}\necho SHELL-STILL-OPEN`], { cwd: dir, encoding: "utf8", env: { ...process.env, BASE: `file://${join(dir, "dl")}` } });
    return { dir, r };
  }

  it("install script copies the runtime files into web/static/adtrue-ui and keeps the checker in vendor/", () => {
    const { dir, r } = runInstall(false);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("SHELL-STILL-OPEN");
    for (const f of ["adtrue.css", "adtrue.css.gz", "adtrue.css.br", "adtrue.js", "components/button.css", "fonts/inter.woff2", "icons/sprite.svg", "brand/logo.png", "VERSION"]) expect(existsSync(join(dir, "web", "static", "adtrue-ui", f)), f).toBe(true);
    expect(existsSync(join(dir, "web", "static", "adtrue-ui", "bin"))).toBe(false);
    expect(existsSync(join(dir, "third_party", `adtrue-ui-${v}`, "bin", "adtrue-ui.mjs"))).toBe(true);
    // A vendor/ folder at the module root would make `go build` use -mod=vendor and fail.
    expect(existsSync(join(dir, "vendor"))).toBe(false);
  });

  it("install script stops on a file that does not match manifest.json, without closing the shell", () => {
    const { dir, r } = runInstall(true);
    expect(r.stdout).toContain("SHELL-STILL-OPEN");
    expect(r.stderr).toMatch(/manifest\.json/);
    expect(existsSync(join(dir, "web", "static", "adtrue-ui", "adtrue.css"))).toBe(false);
  });

  it.runIf(hasGo)("assets.go compiles, serves by version with immutable cache, and renders icons", () => {
    const code = goBlock("go", "go:embed");
    expect(code, "assets.go").toBeTruthy();
    const dir = mkdtempSync(join(tmpdir(), "at-go-mod-"));
    const web = join(dir, "web");
    mkdirSync(join(web, "static", "adtrue-ui", "icons"), { recursive: true });
    writeFileSync(join(dir, "go.mod"), "module example.com/app\n\ngo 1.22\n");
    writeFileSync(join(web, "assets.go"), code!);
    writeFileSync(join(web, "static", "adtrue-ui", "adtrue.css"), ".at-root{}\n");
    writeFileSync(join(web, "static", "adtrue-ui", "adtrue.css.gz"), gzipSync(".at-root{}\n"));
    writeFileSync(join(web, "static", "adtrue-ui", "adtrue.css.br"), brotliCompressSync(".at-root{}\n"));
    writeFileSync(join(web, "static", "adtrue-ui", "icons", "sprite.svg"), '<svg><symbol id="at-icon-users" viewBox="0 0 24 24"><path d="M1 1"/></symbol></svg>\n');
    // A raw Tabler outline file, copied unchanged from @tabler/icons/icons/outline.
    mkdirSync(join(web, "static", "icons"), { recursive: true });
    writeFileSync(join(web, "static", "icons", "key.svg"), '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-key"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M16.5 3.8l3.6 3.6" /></svg>\n');
    writeFileSync(join(web, "static", "adtrue-ui", "VERSION"), `${v}\n`);
    writeFileSync(join(web, "assets_test.go"), `package web

import (
	"compress/gzip"
	"html/template"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func get(path string) *httptest.ResponseRecorder {
	w := httptest.NewRecorder()
	AdtrueHandler().ServeHTTP(w, httptest.NewRequest(http.MethodGet, path, nil))
	return w
}

func TestServe(t *testing.T) {
	w := get("/adtrue-ui/${v}/adtrue.css")
	if w.Code != 200 || !strings.Contains(w.Header().Get("Cache-Control"), "immutable") || !strings.Contains(w.Body.String(), ".at-root") {
		t.Fatalf("css: %d %q", w.Code, w.Header().Get("Cache-Control"))
	}
	for _, p := range []string{"/adtrue-ui/0.0.0/adtrue.css", "/adtrue-ui/${v}/missing.css", "/adtrue-ui/${v}/", "/adtrue-ui/${v}/../assets.go"} {
		w := get(p)
		if w.Code != 404 || strings.Contains(w.Header().Get("Cache-Control"), "immutable") {
			t.Fatalf("%s: %d %q", p, w.Code, w.Header().Get("Cache-Control"))
		}
	}
}

func TestPattern(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {})
	mux.Handle(AdtruePattern, AdtrueHandler()) // must not panic next to "GET /"
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/adtrue-ui/${v}/adtrue.css", nil))
	if w.Code != 200 {
		t.Fatalf("GET via mux: %d", w.Code)
	}
	if AdtrueVersion != "${v}" {
		t.Fatalf("AdtrueVersion %q", AdtrueVersion)
	}
}

func TestFuncs(t *testing.T) {
	tpl := template.Must(template.New("x").Funcs(AdtrueFuncs()).Parse(\`<link rel="stylesheet" href="{{atAsset "adtrue.css"}}">{{atIcon "users" 20}}{{atIcon "x\\" onload=\\"1" 16}}\`))
	var b strings.Builder
	if err := tpl.Execute(&b, nil); err != nil {
		t.Fatal(err)
	}
	out := b.String()
	for _, s := range []string{\`href="/adtrue-ui/${v}/adtrue.css"\`, \`<svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="/adtrue-ui/${v}/icons/sprite.svg#at-icon-users"></use></svg>\`} {
		if !strings.Contains(out, s) {
			t.Fatalf("missing %s in %s", s, out)
		}
	}
	if strings.Contains(out, \`onload="1"\`) {
		t.Fatalf("icon name not escaped: %s", out)
	}
}

func getEnc(path, enc string) *httptest.ResponseRecorder {
	w := httptest.NewRecorder()
	r := httptest.NewRequest(http.MethodGet, path, nil)
	if enc != "" {
		r.Header.Set("Accept-Encoding", enc)
	}
	AdtrueHandler().ServeHTTP(w, r)
	return w
}

func TestPrecompressed(t *testing.T) {
	css := "/adtrue-ui/${v}/adtrue.css"
	br := getEnc(css, "gzip, deflate, br")
	if br.Header().Get("Content-Encoding") != "br" || !strings.HasPrefix(br.Header().Get("Content-Type"), "text/css") || !strings.Contains(br.Header().Get("Vary"), "Accept-Encoding") {
		t.Fatalf("br: %q %q %q", br.Header().Get("Content-Encoding"), br.Header().Get("Content-Type"), br.Header().Get("Vary"))
	}
	want, _ := adtrueEmbed.ReadFile("static/adtrue-ui/adtrue.css.br")
	if br.Body.String() != string(want) {
		t.Fatalf("br body differs")
	}
	gz := getEnc(css, "gzip")
	if gz.Header().Get("Content-Encoding") != "gzip" {
		t.Fatalf("gzip: %q", gz.Header().Get("Content-Encoding"))
	}
	zr, err := gzip.NewReader(gz.Body)
	if err != nil {
		t.Fatal(err)
	}
	plain, _ := io.ReadAll(zr)
	if string(plain) != ".at-root{}\\n" {
		t.Fatalf("gunzip: %q", plain)
	}
	raw := getEnc(css, "")
	if raw.Header().Get("Content-Encoding") != "" || raw.Body.String() != ".at-root{}\\n" {
		t.Fatalf("plain: %q %q", raw.Header().Get("Content-Encoding"), raw.Body.String())
	}
	// No precompressed copy: the plain file, whatever the client accepts.
	sp := getEnc("/adtrue-ui/${v}/icons/sprite.svg", "br")
	if sp.Code != 200 || sp.Header().Get("Content-Encoding") != "" {
		t.Fatalf("sprite: %d %q", sp.Code, sp.Header().Get("Content-Encoding"))
	}
	// Asking for the .br file itself is not a thing.
	if w := getEnc("/adtrue-ui/${v}/adtrue.css.br", ""); w.Code != 404 {
		t.Fatalf("direct .br: %d", w.Code)
	}
}

func TestTablerFallback(t *testing.T) {
	out := string(AdtrueFuncs()["atIcon"].(func(string, int) template.HTML)("key", 20))
	for _, s := range []string{\`class="at-icon"\`, \`width="20"\`, \`aria-hidden="true"\`, \`d="M16.5 3.8l3.6 3.6"\`} {
		if !strings.Contains(out, s) {
			t.Fatalf("missing %s in %s", s, out)
		}
	}
	if strings.Contains(out, "icon-tabler") || strings.Contains(out, \`stroke-width="2"\`) {
		t.Fatalf("raw svg root kept: %s", out)
	}
	if got := AdtrueFuncs()["atIcon"].(func(string, int) template.HTML)("../assets", 20); got != "" {
		t.Fatalf("path traversal: %s", got)
	}
	if got := AdtrueFuncs()["atIcon"].(func(string, int) template.HTML)("nope", 20); got != "" {
		t.Fatalf("unknown icon: %s", got)
	}
}
`);
    const r = spawnSync("go", ["test", "./..."], { cwd: dir, encoding: "utf8", env: { ...process.env, GOTOOLCHAIN: "local", GOFLAGS: "-mod=mod" } });
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });
});

describe("Tailwind recipe: moving off the default palette / TailAdmin", () => {
  it("tells to run check --migrate for dead Tailwind classes (AT-MIGRATE-02)", () => {
    const md = recipe("nextjs-tailwind-v4");
    expect(md).toContain("check app components --migrate");
    expect(md).toContain("AT-MIGRATE-02");
  });
});

describe("Drupal 7 load order (68)", () => {
  it("drupal7-tabler loads the reset, then adtrue.min.css, in CSS_SYSTEM before module stylesheets", () => {
    const md = recipe("drupal7-tabler");
    const reset = md.search(/drupal_add_css\([^\n]*adtrue-reset\.css[^\n]*CSS_SYSTEM/);
    const main = md.search(/drupal_add_css\([^\n]*adtrue\.min\.css[^\n]*CSS_SYSTEM/);
    expect(reset).toBeGreaterThan(-1);
    expect(main).toBeGreaterThan(reset);
    expect(md).toMatch(/module stylesheets?[^\n]*win/i);
  });
});

describe("migration recipe: checker batch 3 (53, 55, 56, 58, 60)", () => {
  it("documents [foreign], legacy blocks, scope, the delete-first order and AT-MIGRATE-03", () => {
    const md = recipe("migrate-from-tabler-bootstrap");
    for (const s of ["[foreign]", "adtrue-ui: legacy-start", "adtrue-ui: legacy-end", "`scope`", "AT-MIGRATE-03", "license header or library name", "Delete before you rename"]) expect(md, s).toContain(s);
  });
});

describe("migration order (56)", () => {
  it("migrate guide deletes dead old-theme code before renaming classes", () => {
    const md = recipe("migrate-from-tabler-bootstrap");
    const s2 = md.slice(md.indexOf("## 2."), md.indexOf("## 3."));
    expect(s2).toMatch(/delete what no longer runs/i);
    expect(s2.search(/delete what no longer runs/i)).toBeLessThan(s2.search(/1\. /));
    expect(s2).toContain("`scope`");
    expect(s2).toContain("legacy-start");
  });
});
