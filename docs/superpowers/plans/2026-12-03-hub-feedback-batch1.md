# Feedback từ Hub, đợt 1 (1.3.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Phát hành 1.3.0 gồm năm việc:
- gói `@adtrue/ui` tự đủ (F0);
- recipe Go viết lại (F1);
- ghi nhận đổi nhận diện (F3);
- chính sách phiên bản (F7);
- quy định bỏ dải gradient (F9).

**Architecture:**
- `tools/release/pack.ts` có thêm hàm `uiPackage()`, đóng gói `@adtrue/ui` từ cùng tập file với zip dist (bỏ `examples/`), kèm một bản ESM đã bundle `@floating-ui/dom`.
- Recipe Go và các mục tài liệu sinh qua `tools/ai-gen`, giống các tài liệu khác.

**Tech Stack:** TypeScript (tsx), esbuild, Vitest, `tar`, `npm`; Go chỉ để test recipe khi máy có `go`.

**Spec:** `docs/superpowers/specs/2026-12-03-hub-feedback-batch1-design.md`

## Global Constraints

- `@adtrue/ui`: `"private": true`, `"license": "UNLICENSED"`, không có `dependencies`, `peerDependencies`, `optionalDependencies`.
- Tên tarball `adtrue-ui-<ver>.tgz`. Zip dist giữ tên `adtrue-ui-dist-<ver>.zip`.
- Không có `http(s)://` trong `url()`, `@import`, `src`, `href` của tài nguyên lúc chạy (recipe cũng vậy).
- Docs cho người viết bằng tiếng Việt. `ai/` viết bằng tiếng Anh, sinh bằng `pnpm ai`.
- Giá trị đã chốt: Inter + `#5b3cc4` thay bộ Platform 10/2026 (`adtrue_ssp`: Montserrat, `#6941d9`); PO duyệt 30/11/2026; Platform đồng ý.
- Bước "Commit" chỉ chạy khi người dùng đã cho phép commit (AGENTS.md). Nếu chưa được phép thì bỏ qua và ghi lại.
- `pnpm check` xanh trước khi báo xong.

## Review Focus

1. **`npm i` tarball trong thư mục trống mà vẫn gọi registry** (do còn sót `dependencies`, hoặc `bin` trỏ sai file): test cài thật với `--offline`. → Task 1.
2. **`adtrue.esm.js` của `@adtrue/ui` còn `import` tới gói ngoài**, hoặc `@adtrue/js` lẻ bị đổi theo (gói lẻ phải giữ `@floating-ui/dom` là phụ thuộc ngoài). → Task 1.
3. **`adtrue-ui upgrade` trong dự án cài `@adtrue/ui` qua URL** không nâng được, vì regex `TARBALL` không nhận tên `adtrue-ui-<ver>.tgz` lẫn với `adtrue-ui-dist`. → Task 2.
4. **Lệnh kiểm mã băm trong recipe Go** không bắt được file bị sửa, hoặc chạy sai trên macOS (`shasum`) so với Linux (`sha256sum`). → Task 3.
5. **`bin/adtrue-ui.mjs` trong gói không tìm thấy `ai/`** khi chạy `init` từ `node_modules/@adtrue/ui`. → Task 1.

---

## File Structure

```
tools/release/assets.ts          sửa: UI_TARBALL, uiTarballName(), assetNames() thêm tarball mới
tools/release/pack.ts            sửa: runtimeFiles() dùng chung cho zip và gói; uiPackage()
packages/js/scripts/build.ts     sửa: thêm dist/adtrue.standalone.esm.js (bundle cả @floating-ui/dom)
tools/test/release.test.ts       sửa: test @adtrue/ui
packages/lint/src/upgrade.ts     sửa nếu cần: nhận @adtrue/ui
packages/lint/test/upgrade.test.ts  (hoặc file test upgrade hiện có) sửa
apps/docs/scripts/gen-release-pages.ts  sửa: cách cài một lệnh
tools/ai-gen/templates/recipes/go-html-template.md   viết lại
tools/ai-gen/templates/recipes/go/                    mới: main.go, assets.go mẫu (test biên dịch)
tools/ai-gen/test/recipes.test.ts                     sửa
tools/ai-gen/src/generate.ts      sửa: mục "Brand identity", "Versioning" trong rules.md
packages/lint/src/rules.ts        sửa: AT-COLOR-04 statement (F9)
apps/docs/src/content/docs/getting-started.mdx (+ en)  sửa: mục chính sách phiên bản
CHANGELOG.md / .changeset/hub-batch1.md
```

---

### Task 1: Gói `@adtrue/ui` (F0)

**Files:**
- Modify: `tools/release/assets.ts`, `tools/release/pack.ts`, `packages/js/scripts/build.ts`, `packages/css/scripts/build.ts` (chép thêm file standalone, chỉ vào `dist/standalone/`, không lẫn vào `dist/` gốc)
- Test: `tools/test/release.test.ts`

**Interfaces:**
- Produces (trong `assets.ts`):
  ```ts
  export const uiTarballName = (version: string) => `adtrue-ui-${version}.tgz`;
  // assetNames(v) = 6 tarball cũ + uiTarballName(v) + zipName(v)
  ```
- Produces (trong `pack.ts`):
  ```ts
  function runtimeFiles(repo: string, version: string): Record<string, Uint8Array>; // đường dẫn tương đối → nội dung; dùng chung
  function uiPackage(repo: string, opts: PackOptions): string;                        // trả đường dẫn tarball
  ```
  `distZip` chuyển sang dùng `runtimeFiles` và vẫn ra **đúng nội dung như cũ**. Test zip hiện có phải giữ xanh.
- Build JS: `packages/js/dist/adtrue.standalone.esm.js` (esm, bundle hết, không external). Gói `@adtrue/js` lẻ **không** export file này. `adtrue.esm.js` lẻ giữ nguyên.

Nội dung tarball (thư mục `package/`):
- `package.json` (xem dưới), `LICENSE.txt`, `VERSION`, `manifest.json` (cùng định dạng với zip);
- `adtrue.css`, `adtrue.min.css`, `adtrue-reset.css`, `adtrue.js`;
- `adtrue.esm.js`, chính là bản standalone đổi tên;
- `tokens.css`, `tailwind.css`, `tokens.json` (từ `packages/tokens/dist`);
- `components/**`, `fonts/**`, `icons/sprite.svg`, `icons/LICENSE`, `brand/**`, `ai/**`;
- `bin/adtrue-ui.mjs`;
- **không có** `examples/`, `src/`.

`package.json`:

```json
{
  "name": "@adtrue/ui", "version": "<v>", "private": true, "license": "UNLICENSED", "type": "module",
  "bin": { "adtrue-ui": "bin/adtrue-ui.mjs" },
  "exports": {
    "./adtrue.css": "./adtrue.css", "./adtrue.min.css": "./adtrue.min.css", "./adtrue-reset.css": "./adtrue-reset.css",
    "./adtrue.js": "./adtrue.js", "./adtrue.esm.js": "./adtrue.esm.js",
    "./tokens.css": "./tokens.css", "./tailwind.css": "./tailwind.css", "./sprite.svg": "./icons/sprite.svg",
    "./fonts/*": "./fonts/*", "./brand/*": "./brand/*", "./components/*": "./components/*", "./package.json": "./package.json"
  }
}
```

- [ ] **Step 1: Viết test** trong `release.test.ts`:

```ts
it("ui tarball: no dependencies, runtime files, no examples", () => {
  const f = join(out, uiTarballName(v)); const json = tgzJson(f); const list = tgzList(f);
  expect(json.name).toBe("@adtrue/ui");
  expect(json.private).toBe(true); expect(json.license).toBe("UNLICENSED");
  for (const k of ["dependencies", "peerDependencies", "optionalDependencies", "devDependencies"]) expect(json[k], k).toBeUndefined();
  for (const p of ["adtrue.css", "adtrue.esm.js", "tokens.css", "tailwind.css", "icons/sprite.svg", "bin/adtrue-ui.mjs", "ai/llms.txt", "manifest.json"]) expect(list, p).toContain(`package/${p}`);
  expect(list.some((p) => p.startsWith("package/examples/") || p.startsWith("package/src/"))).toBe(false);
});
it("ui adtrue.esm.js has no imports", () => {
  const src = execFileSync("tar", ["-xzOf", join(out, uiTarballName(v)), "package/adtrue.esm.js"], { encoding: "utf8" });
  expect(src).not.toMatch(/^\s*import\s|from\s+["'][^./]/m);
});
it("@adtrue/js keeps @floating-ui/dom external", () => {
  expect(readFileSync(join(repo, "packages/js/dist/adtrue.esm.js"), "utf8")).toContain("@floating-ui/dom");
});
it("ui manifest hashes match the files", …);   // như test manifest của zip
it("npm i of the ui tarball installs only @adtrue/ui and the checker runs", () => {
  const dir = mkdtempSync(join(tmpdir(), "at-ui-")); writeFileSync(join(dir, "package.json"), '{"name":"x","private":true}');
  writeFileSync(join(dir, "page.html"), '<button class="at-btn at-btn--filled">Lưu</button>');
  execFileSync("npm", ["i", "--offline", "--no-audit", "--no-fund", join(out, uiTarballName(v))], { cwd: dir });
  expect(readdirSync(join(dir, "node_modules", "@adtrue"))).toEqual(["ui"]);
  expect(readdirSync(join(dir, "node_modules")).filter((d) => !d.startsWith("."))).toEqual(["@adtrue"]);
  const r = spawnSync("npx", ["--no-install", "adtrue-ui", "check", "page.html"], { cwd: dir, encoding: "utf8" });
  expect(r.status, r.stdout + r.stderr).toBe(0);
});
it("adtrue-ui init from node_modules finds ai/", …);   // chạy `npx --no-install adtrue-ui init --agents` trong dir; AGENTS.md được tạo
```

Sửa test "pack writes every asset name" thành `PACKAGES.length + 2`.

- [ ] **Step 2: Chạy, xác nhận đỏ** — `pnpm build && pnpm vitest run tools/test/release.test.ts`
- [ ] **Step 3: Cài đặt** build standalone, `runtimeFiles`, `uiPackage`, `uiTarballName`, `assetNames`. `pack()` gọi `uiPackage` sau các gói lẻ. `release.yml` không cần sửa, vì nó đăng mọi file trong `release/`.
- [ ] **Step 4: Chạy, xác nhận xanh** — cùng lệnh, gồm cả test zip cũ.
- [ ] **Step 5: Commit** — "Gói @adtrue/ui tự đủ, không phụ thuộc (F0)"

---

### Task 2: `outdated` / `upgrade` và trang Download nhận `@adtrue/ui`

**Files:**
- Modify: `packages/lint/src/upgrade.ts` (chỉ khi test đỏ), `apps/docs/scripts/gen-release-pages.ts`, README (mục cài đặt)
- Test: test hiện có của upgrade trong `packages/lint/test/` (tìm bằng `grep -l upgradePackageJson packages/lint/test`), `apps/docs/test/build.test.ts`

**Interfaces:**
- Consumes: `uiTarballName(v)`, `releaseUrl(v, file)` (Task 1)

- [ ] **Step 1: Viết test upgrade.** Cho một `package.json` có `"@adtrue/ui": releaseUrl("1.3.0", "adtrue-ui-1.3.0.tgz")`, nâng lên `1.4.0`. Kỳ vọng URL thành `…/v1.4.0/adtrue-ui-1.4.0.tgz`. `outdated` báo phiên bản hiện tại là `1.3.0`.
- [ ] **Step 2: Viết test docs build:** trang `/download/` (vi) và `/en/download/` chứa `npm i ${releaseUrl(v, uiTarballName(v))}`.
- [ ] **Step 3: Chạy, xác nhận đỏ** — `pnpm vitest run packages/lint apps/docs/test/build.test.ts`
- [ ] **Step 4: Cài đặt**
  - Sửa regex `TARBALL` nếu cần.
  - `gen-release-pages.ts` thêm mục đầu tiên ("Cài bằng một lệnh" / "One-command install"): lệnh `npm i` tarball, danh sách `exports` chính, và `npx --no-install adtrue-ui check`.
  - README thêm cùng lệnh đó.
- [ ] **Step 5: Chạy, xác nhận xanh**
- [ ] **Step 6: Commit** — "Upgrade và trang Download hỗ trợ @adtrue/ui"

---

### Task 3: Recipe Go (F1)

**Files:**
- Rewrite: `tools/ai-gen/templates/recipes/go-html-template.md` (giữ đủ 7 mục cố định: Install, Load, Page shell, Forms, Behaviors / JavaScript, Check, Pitfalls)
- Create: `tools/ai-gen/templates/recipes/go/assets.go`. Đây là file mẫu, recipe nhúng nguyên văn. Có thể dùng placeholder `{{GO_ASSETS}}` trong template, `withRelease` hoặc một hàm mới thay bằng nội dung file. Như vậy code trong tài liệu chính là code được test.
- Test: `tools/ai-gen/test/recipes.test.ts`

Nội dung bắt buộc:
- **Install.** Một khối `sh` dùng biến `V={{VERSION}}`:
  - `curl -fL -o adtrue-ui.zip …/v$V/adtrue-ui-dist-$V.zip`;
  - `unzip`;
  - kiểm mã băm: với mỗi dòng `"<file>": "sha256-<hex>"` trong `manifest.json`, so với `shasum -a 256` (macOS và Linux đều có `shasum`). Sai một file thì lệnh dừng với mã khác 0;
  - chép `adtrue*.css`, `adtrue.js`, `components/`, `fonts/`, `icons/`, `brand/` vào `static/adtrue-ui/`;
  - giữ `bin/` và `ai/` ở `vendor/adtrue-ui-$V/` để chạy check (test hiện có yêu cầu `node vendor/adtrue-ui-${v}/bin/adtrue-ui.mjs check`).
- **`assets.go`**, package `web`:
  ```go
  //go:embed static/adtrue-ui
  var adtrueFS embed.FS
  const AdtrueVersion = "{{VERSION}}"
  func AdtrueHandler() http.Handler        // phục vụ /adtrue-ui/<AdtrueVersion>/…; Cache-Control: public, max-age=31536000, immutable; 404 nếu sai phiên bản
  func AdtrueFuncs() template.FuncMap      // "atAsset": func(name string) string -> "/adtrue-ui/<ver>/<name>"
                                           // "atIcon": func(name string, size int) template.HTML -> <svg class="at-icon" width=… height=… aria-hidden="true"><use href="/adtrue-ui/<ver>/icons/sprite.svg#name"/></svg>
  ```
  `atIcon` dùng `template.HTMLEscapeString(name)`.
- **Load / Page shell:** dùng `{{atAsset "adtrue.css"}}` và `{{atIcon "users" 20}}`. Đăng ký bằng `mux.Handle("/adtrue-ui/", AdtrueHandler())` và `tmpl.Funcs(AdtrueFuncs())`.
- **Pitfalls:** CSP (`style-src 'self'; font-src 'self'; img-src 'self' data:`; chỉ khi dùng `adtrue.js` mới cần `script-src 'self'`); nâng cấp = đổi `V` rồi chạy lại khối Install; không sửa file trong `static/adtrue-ui/`.

- [ ] **Step 1: Viết test**

```ts
it("go recipe installs with curl and verifies manifest hashes, no node needed for install", () => {
  const md = recipe("go-html-template");
  expect(md).toContain(`adtrue-ui-dist-${v}.zip`); expect(md).toContain("shasum -a 256"); expect(md).toContain("go:embed");
  expect(md).toContain("immutable");
});
it("go recipe install script rejects a tampered zip", () => {
  // đóng gói zip thật bằng pack() vào tmp, phục vụ qua file:// (curl hỗ trợ), chạy khối sh với URL đổi sang file://
  // lần 1: exit 0 và static/adtrue-ui/adtrue.css tồn tại; lần 2: sửa 1 byte adtrue.css trong zip -> exit != 0
});
it.runIf(hasGo)("go recipe assets.go compiles and serves with immutable cache", () => {
  // dựng module tạm: go.mod, assets.go (từ recipe), static/adtrue-ui/adtrue.css giả, main_test.go:
  //  GET /adtrue-ui/<v>/adtrue.css -> 200 + Cache-Control chứa "immutable"
  //  GET /adtrue-ui/0.0.0/adtrue.css -> 404
  //  atIcon "users" 20 -> chứa `aria-hidden="true"` và `#users`
  // execFileSync("go", ["test", "./..."], { cwd: dir })
});
```

Để chạy được khối sh với URL `file://`, khối Install lấy URL gốc từ biến `BASE` (mặc định `https://github.com/TRUEVIEWVIETNAM/adtrue-ui-foundation/releases/download`). Test đặt `BASE=file://…`. Test cũ "every code block … clean of adtrue-ui check" và "template parses" phải giữ xanh. Trong test "recipes never load assets from http(s)", URL tải zip của khối `sh` là chấp nhận được (regex chỉ bắt `src=`/`href=`/`url(`/`@import`).

- [ ] **Step 2: Chạy, xác nhận đỏ** — `pnpm vitest run tools/ai-gen/test/recipes.test.ts`
- [ ] **Step 3: Viết lại recipe và `go/assets.go`**, thêm cách nhúng file vào `generate.ts`
- [ ] **Step 4: `pnpm ai && pnpm vitest run tools/ai-gen`**. Expected: PASS (test Go bị skip nếu máy không có `go`; ghi lại điều này trong báo cáo)
- [ ] **Step 5: Commit** — "Recipe Go: tải zip có kiểm mã băm, go:embed, atAsset/atIcon (F1)"

---

### Task 4: Tài liệu nhận diện, gradient, phiên bản (F3, F9, F7)

**Files:**
- Modify: `tools/ai-gen/src/generate.ts` (`rulesMd`: thêm `## Brand identity` ngay sau đoạn mở đầu, thêm `## Versioning` trước `## JavaScript`), `packages/lint/src/rules.ts` (AT-COLOR-04), `apps/docs/src/content/docs/getting-started.mdx` + `en/getting-started.mdx` (mục mới "Chính sách phiên bản" / "Versioning policy"), `CHANGELOG.md` (đoạn chính sách ở đầu file)
- Test: `tools/ai-gen/test/generate.test.ts` (hoặc file mới `tools/ai-gen/test/batch1.test.ts`), `packages/lint/test/rules.test.ts`

Nội dung:
- **Brand identity (F3).**
  - Câu chính: AdTRUE UI identity (Inter, primary `#5b3cc4`) replaces the AdTRUE Platform palette of 10/2026 (`adtrue_ssp`: Montserrat, `#6941d9`); approved by the PO on 2026-11-30 and agreed with Platform. Montserrat stays only inside the logo image.
  - Bảng đổi từ Hub/Platform (`ATT-MCP/services/mcp-hub/web/input.css`) sang token:

    | Cũ | Mới |
    |---|---|
    | `--font-sans` (Montserrat) | `--at-font-sans` |
    | `brand-600` | `--at-color-primary` |
    | `brand-700` | `--at-color-primary-hover` |
    | `brand-50` / `brand-100` | `--at-color-primary-light` |
    | `brand-700` dùng làm chữ trên nền nhạt | `--at-color-primary-light-text` |
    | `navy` | `--at-color-sidebar-bg` |
    | `gray-25` / `gray-50` (nền trang) | `--at-color-bg` |
    | `white` (bề mặt) | `--at-color-surface` |
    | `gray-200` (viền) | `--at-color-border` |
    | `gray-300` (viền ô nhập) | `--at-color-border-input` |
    | `gray-800` / `gray-900` (chữ) | `--at-color-text` |
    | `gray-500` / `gray-400` (chữ phụ) | `--at-color-text-muted` |
    | `success-50` / `warning-50` / `error-50` | `--at-color-{success,warning,danger}-light` |
    | `success-600` / `warning-500` / `error-600` (nút, chấm) | `--at-color-{success,warning,danger}-filled` |
    | `success-700` / `warning-700` / `error-700` (chữ) | `--at-color-{success,warning,danger}-light-text` |
    | `adtrue-*` (6 màu logo) | không dùng trong giao diện (AT-COLOR-04) |

  - Mỗi token ở cột "Mới" phải có trong `tokens.json`. Test kiểm điều này.
- **AT-COLOR-04 (F9).** Thêm câu vào `statement`: "This includes the 3px six-colour logo strip at the top of the sidebar: it is removed in every product and is not shipped in `brand/`." Ví dụ `bad` giữ nguyên.
- **Versioning (F7)**, cùng nội dung ở `rules.md` (en), Getting started (vi/en) và đầu `CHANGELOG.md` (vi):
  - patch = chỉ sửa lỗi;
  - minor = thêm mới, được chỉnh giá trị hiển thị, không đổi tên hay bỏ class, token, prop, rule ID;
  - đổi tên = tên cũ chạy ít nhất một minor và `adtrue-ui check` gợi ý tên mới;
  - bỏ hẳn = chỉ ở major;
  - ghi chú minor có mục "Thay đổi giao diện" khi chỉnh giá trị hiển thị, major có mục "Breaking".

- [ ] **Step 1: Viết test**

```ts
it("rules.md states the brand identity decision", () => {
  const r = files["rules.md"];
  for (const s of ["## Brand identity", "#5b3cc4", "#6941d9", "adtrue_ssp", "2026-11-30", "Montserrat"]) expect(r, s).toContain(s);
});
it("brand mapping targets are real tokens", () => {
  const section = files["rules.md"].split("\n## ").find((s) => s.startsWith("Brand identity"))!;
  for (const m of section.matchAll(/`--at-([a-z0-9-]+)`/g)) for (const name of expand(m[1])) expect(tokens[name], name).toBeTruthy();
  // expand("color-{success,warning,danger}-light") -> 3 tên
});
it("rules.md has the versioning policy before JavaScript", …);   // "## Versioning" có, và index < index của "## JavaScript"
it("AT-COLOR-04 removes the sidebar logo strip", () => expect(ruleById.get("AT-COLOR-04")!.statement).toContain("logo strip"));
```

Test trang docs: `getting-started` (vi, en) có h2 chứa "phiên bản" / "Versioning". Thêm vào `apps/docs/test/build.test.ts`.

- [ ] **Step 2: Chạy, xác nhận đỏ** — `pnpm vitest run tools/ai-gen packages/lint/test/rules.test.ts`
- [ ] **Step 3: Cài đặt nội dung**
- [ ] **Step 4: `pnpm ai`, chạy lại test, xanh**
- [ ] **Step 5: Commit** — "Tài liệu: nhận diện thay bộ Platform, bỏ dải gradient, chính sách phiên bản (F3, F9, F7)"

---

### Task 5: Changeset và kiểm tra toàn bộ

**Files:** `.changeset/hub-batch1.md`

- [ ] **Step 1: Viết changeset** (minor cho mọi gói `@adtrue/*`), nội dung tiếng Việt, có mục riêng cho từng việc:
  - **Gói `@adtrue/ui`:** cài bằng một file, không phụ thuộc.
  - **Recipe Go:** tải zip có kiểm mã băm, `go:embed`, `atAsset` / `atIcon`.
  - **Nhận diện:** thay bộ màu Platform 10/2026, kèm bảng đổi token.
  - **Chính sách phiên bản.**
  - **Thay đổi giao diện:** không có.
  - **AT-COLOR-04:** dải gradient 6 màu ở đầu sidebar bị bỏ.
- [ ] **Step 2: Chạy `pnpm check`**. Expected: xanh
- [ ] **Step 3: Chạy `pnpm release:pack`** và kiểm thủ công:
  - `release/` có `adtrue-ui-<v>.tgz`;
  - `npm i ./release/adtrue-ui-<v>.tgz` trong thư mục trống chỉ có `@adtrue/ui`.
- [ ] **Step 4: Commit** — "Đợt 1 feedback Hub: changeset"

Phát hành (`pnpm release:version`, gắn tag `v1.3.0`, push) **không** thuộc plan này. Việc đó cần người dùng yêu cầu riêng.
