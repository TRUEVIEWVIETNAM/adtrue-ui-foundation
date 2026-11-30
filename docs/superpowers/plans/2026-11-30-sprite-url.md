# Đường dẫn sprite icon dưới đường dẫn con: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Icon do `@adtrue/js` tự vẽ (nút × của tag, nút lịch, mũi tên calendar, toast, upload) tải đúng sprite khi dist được phục vụ dưới đường dẫn con, ví dụ docs GitHub Pages `/adtrue-ui-foundation/`.

**Architecture:** `spriteUrl()` trong `packages/js/src/overlay.ts` tìm theo thứ tự: `data-at-sprite` trên `<html>`, rồi `<use>` có sẵn, rồi suy từ `src` của `adtrue*.js` ghi lại lúc module nạp, cuối cùng là `/adtrue-ui/icons/sprite.svg`. Phần suy từ `src` tách thành hàm thuần để test.

**Tech Stack:** TypeScript, esbuild (IIFE + ESM), Vitest + happy-dom, Playwright (chromium), Astro Starlight (docs).

**Spec:** `docs/superpowers/specs/2026-11-30-sprite-url-design.md`

## Global Constraints

- Không commit, không push khi chưa được yêu cầu (AGENTS.md). Bỏ qua mọi bước commit.
- Viết test trước (TDD). `pnpm check` phải xanh trước khi báo xong.
- File trong `ai/` sinh tự động: sửa nguồn trong `tools/ai-gen`, rồi chạy `pnpm ai`; không sửa tay.
- Không tải tài nguyên ngoài lúc chạy: đường dẫn sprite suy ra luôn cùng origin với `adtrue.js`.
- Không đổi hành vi date picker: chỉ nút lịch mở lịch, bấm vào ô nhập không mở.
- Mặc định cuối cùng giữ nguyên chuỗi `/adtrue-ui/icons/sprite.svg`.
- Cây làm việc đang có thay đổi chưa commit của việc khác (ví dụ `tools/ai-gen/src/generate.ts`, `ai/*`). Chỉ thêm đúng phần của kế hoạch này, không hoàn tác hay định dạng lại phần khác.

## Review Focus

1. Module được nạp lúc render phía server (Next SSR import `@adtrue/js/lib`): không có `document`, việc đọc `currentScript` lúc nạp không được ném lỗi. Test ở Task 1.
2. `adtrue.js` được nạp kèm query chống cache (`adtrue.js?v=3`): sprite là `.../icons/sprite.svg`, không dính `?v=3`. Test ở Task 1.
3. `data-at-sprite` rỗng (`data-at-sprite=""`) thì coi như không đặt và dùng bước kế tiếp, không trả chuỗi rỗng. Test ở Task 1.
4. Bản ESM qua bundler (`currentScript` là `null`) và trang không có `<use>`: rơi về mặc định, giống hành vi cũ. Test ở Task 1.
5. Script được nạp bằng `defer` (như docs): `currentScript` vẫn có giá trị lúc chạy lần đầu, nên đường dẫn đúng trên trang thật. Test ở Task 2 bằng trình duyệt thật.

---

### Task 1: Thứ tự tìm sprite trong `spriteUrl()`

**Files:**
- Modify: `packages/js/src/overlay.ts:49-53`
- Test (tạo mới): `packages/js/test/sprite.test.ts`

**Interfaces:**
- Produces:
  - `export function spriteFromScript(src: string | null | undefined): string | null`: trả `<thư mục của src>/icons/sprite.svg` khi tên file (bỏ query và hash) khớp `/^adtrue[\w.-]*\.js$/`, ngược lại trả `null`.
  - `export function spriteUrl(): string`: giữ nguyên chữ ký, đổi thứ tự tìm như mô tả trong Architecture.
  - Hằng cấp module (không export): `src` của script đang chạy, đọc một lần lúc module nạp, theo kiểu `typeof document !== "undefined" ? (document.currentScript as HTMLScriptElement | null)?.src : undefined`.

- [ ] **Step 1: Viết test hỏng**

Đặt `// @vitest-environment happy-dom` ở dòng đầu. `beforeEach` xoá `document.body.innerHTML` và `document.documentElement.removeAttribute("data-at-sprite")`.

```ts
describe("spriteFromScript", () => {
  it("dist served under a sub path", () =>
    expect(spriteFromScript("https://x.github.io/adtrue-ui-foundation/adtrue-ui/adtrue.js")).toBe("https://x.github.io/adtrue-ui-foundation/adtrue-ui/icons/sprite.svg"));
  it("minified file name", () => expect(spriteFromScript("/app/ui/adtrue.min.js")).toBe("/app/ui/icons/sprite.svg"));
  it("drops query and hash", () => expect(spriteFromScript("/sub/adtrue-ui/adtrue.js?v=3#x")).toBe("/sub/adtrue-ui/icons/sprite.svg"));
  it("other bundles are not guessed", () => expect(spriteFromScript("/_next/static/chunks/main-abc.js")).toBeNull());
  it("no script", () => {
    expect(spriteFromScript(null)).toBeNull();
    expect(spriteFromScript(undefined)).toBeNull();
    expect(spriteFromScript("")).toBeNull();
  });
});

describe("spriteUrl", () => {
  it("data-at-sprite wins over an icon on the page", () => {
    document.documentElement.setAttribute("data-at-sprite", "/cfg/sprite.svg");
    document.body.innerHTML = `<svg><use href="/page/icons/sprite.svg#at-icon-x"/></svg>`;
    expect(spriteUrl()).toBe("/cfg/sprite.svg");
  });
  it("empty data-at-sprite is ignored", () => {
    document.documentElement.setAttribute("data-at-sprite", "");
    document.body.innerHTML = `<svg><use href="/page/icons/sprite.svg#at-icon-x"/></svg>`;
    expect(spriteUrl()).toBe("/page/icons/sprite.svg");
  });
  it("icon on the page", () => {
    document.body.innerHTML = `<svg><use href="/page/icons/sprite.svg#at-icon-x"/></svg>`;
    expect(spriteUrl()).toBe("/page/icons/sprite.svg");
  });
  it("falls back to the documented default when nothing else is known", () =>
    expect(spriteUrl()).toBe("/adtrue-ui/icons/sprite.svg"));
  it("module loads without a DOM (SSR)", async () => {
    vi.resetModules();
    vi.stubGlobal("document", undefined);
    try {
      await expect(import("../src/overlay")).resolves.toBeDefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
```

Bước 3 của `spriteUrl()` (đọc `currentScript`) được kiểm tra qua `spriteFromScript` ở đây và chạy thật ở Task 2. Trong happy-dom, `currentScript` là `null`, nên ca mặc định ở trên cũng là Review Focus 4.

- [ ] **Step 2: Chạy, xác nhận hỏng**

Run: `pnpm vitest run packages/js/test/sprite.test.ts`
Expected: FAIL, `spriteFromScript` chưa được export và ca `data-at-sprite wins` trả `/page/icons/sprite.svg`.

- [ ] **Step 3: Cài đặt trong `packages/js/src/overlay.ts`**

Thêm hằng cấp module và `spriteFromScript` như trong Interfaces. `spriteUrl()` trả giá trị đầu tiên khác rỗng theo thứ tự: `document.documentElement.getAttribute("data-at-sprite")`, href của `<use href*="sprite.svg#">` (bỏ phần `#…`), `spriteFromScript(hằng src)`, `"/adtrue-ui/icons/sprite.svg"`. Để tính thư mục, dùng `new URL(src, document.baseURI)`, gán `search` và `hash` thành rỗng, lấy pathname cắt sau dấu `/` cuối. Nếu `src` ban đầu là URL tuyệt đối thì trả URL tuyệt đối (giữ origin), còn đường dẫn tương đối thì trả pathname, để khớp các ca test. Cập nhật JSDoc của `spriteUrl()` theo thứ tự mới.

- [ ] **Step 4: Chạy, xác nhận qua**

Run: `pnpm vitest run packages/js/test/sprite.test.ts packages/js/test/core.test.ts`
Expected: PASS hết.

---

### Task 2: Kiểm tra trình duyệt thật dưới đường dẫn con

**Files:**
- Test (tạo mới): `packages/js/test/browser/sprite-subpath.spec.ts`

**Interfaces:**
- Consumes: `packages/css/dist/` sau `pnpm build` (`adtrue.js`, `adtrue.css`, `adtrue-reset.css`, `icons/sprite.svg`), hành vi `multiselect` và `datepicker` có sẵn.

- [ ] **Step 1: Viết test**

Chỉ chạy ở project `light`, giống `listbox-position.spec.ts`. Dùng `page.route("http://at.test/**", …)` để phục vụ toàn bộ:
- `http://at.test/sub/page.html` trả HTML có `lang="vi"`, nạp `<link rel="stylesheet" href="/sub/adtrue-ui/adtrue.css">` và `<script src="/sub/adtrue-ui/adtrue.js" defer>`. Trang không có thẻ `<use>` nào sẵn. Thân trang là markup của `packages/css/src/components/multi-select/examples/basic.html` với option đầu có `selected`, cộng markup của `date-picker/examples/basic.html`.
- `http://at.test/sub/adtrue-ui/<path>` trả file `packages/css/dist/<path>`, kèm content-type đúng.
- Mọi URL được yêu cầu (bỏ query) được ghi vào mảng `requested`. URL nào dưới `at.test` không khớp hai mục trên thì trả 404 và được ghi thêm vào mảng `notFound`.

Ghi chú: spec định dùng test build docs, nhưng test đó chỉ đọc HTML tĩnh, không chạy JS, nên không bắt được lỗi này. Test trình duyệt ở đây thay cho nó.

Test `"icons resolve under a sub path without configuration"`:
```ts
await page.goto("http://at.test/sub/page.html");
// currentScript.src is absolute in a real browser, so the derived sprite URL is absolute too.
const tagIcon = page.locator(".at-tag__remove use");
await expect(tagIcon).toHaveAttribute("href", "http://at.test/sub/adtrue-ui/icons/sprite.svg#at-icon-close");
await expect(page.locator(".at-datepicker__toggle use")).toHaveAttribute("href", "http://at.test/sub/adtrue-ui/icons/sprite.svg#at-icon-calendar_month");
expect(requested).toContain("http://at.test/sub/adtrue-ui/icons/sprite.svg");
// The icon is painted: the <use> shadow tree renders a non-zero box.
expect((await tagIcon.boundingBox())!.width).toBeGreaterThan(0);
expect(notFound).toEqual([]);
```

- [ ] **Step 2: Chạy, xác nhận hỏng trên code cũ**

Có thể kiểm tra bằng cách stash phần sửa của Task 1, hoặc chạy trước khi làm Task 1.
Run: `pnpm build && pnpm exec playwright test packages/js/test/browser/sprite-subpath.spec.ts --project=light`
Expected: FAIL, href là `/adtrue-ui/icons/sprite.svg#at-icon-close`.

- [ ] **Step 3: Chạy với code của Task 1, xác nhận qua**

Run: như Step 2.
Expected: PASS.

---

### Task 3: Tài liệu cho người và cho AI

**Files:**
- Modify: `apps/docs/src/content/docs/foundations/icons.mdx` (thêm đoạn ngay dưới khối code HTML)
- Modify: `apps/docs/src/content/docs/en/foundations/icons.mdx` (tương tự)
- Modify: `tools/ai-gen/src/generate.ts` (dòng rules cạnh dòng `ADTRUE_UI_BASE`, hiện ở khoảng dòng 235)
- Test: `tools/ai-gen/test/react.test.ts` (cạnh `expect(rules).toContain("ADTRUE_UI_BASE")`)

- [ ] **Step 1: Viết test hỏng**

Trong `tools/ai-gen/test/react.test.ts`, ngay sau assertion `ADTRUE_UI_BASE`, thêm `expect(rules).toContain("data-at-sprite");`.

- [ ] **Step 2: Chạy, xác nhận hỏng**

Run: `pnpm vitest run tools/ai-gen/test/react.test.ts`
Expected: FAIL ở assertion `data-at-sprite`.

- [ ] **Step 3: Viết nội dung**

- Câu cho rules (tiếng Anh, thêm thành mục riêng ngay sau dòng `ADTRUE_UI_BASE`): "- Icons drawn by `@adtrue/js` (tag remove, calendar toggle, toast, upload) find the sprite from an icon already on the page, else from the `adtrue.js` script URL. With a bundler under a sub path and no icon on the page, set `<html data-at-sprite=\"{base}/icons/sprite.svg\">`."
- Đoạn tiếng Việt cho `icons.mdx`: "Icon do JavaScript tự vẽ (nút xoá tag, nút lịch, toast) tìm sprite theo icon có sẵn trên trang, không có thì theo đường dẫn file `adtrue.js`. Nếu dùng bundler và phục vụ dist dưới đường dẫn con, đặt `data-at-sprite` trên `<html>`:", kèm khối code `<html lang="vi" data-at-sprite="/duong-dan/adtrue-ui/icons/sprite.svg">`.
- Bản tiếng Anh tương ứng cho `en/foundations/icons.mdx`.

- [ ] **Step 4: Sinh lại file AI và chạy test**

Run: `pnpm ai && pnpm vitest run tools/ai-gen/test`
Expected: PASS. `git diff ai/rules.md` có thêm đúng dòng mới (cùng các thay đổi chưa commit có sẵn từ trước).

---

### Task 4: Kiểm tra toàn bộ

- [ ] **Step 1:** Run: `pnpm check`. Expected: build, vitest, playwright và lint:ui đều xanh.
- [ ] **Step 2:** Mở docs preview (`localhost:4321/components/multi-select/` và `/components/date-picker/`), chọn hai khu vực: tag có dấu ×, ô ngày có icon lịch, bấm icon lịch mở được lịch.
- [ ] **Step 3:** Báo kết quả, không commit.
