# Góp ý Cloud đợt 4, nhóm A (1.19.1) — kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bản patch 1.19.1 sửa ba lỗi pilot Cloud báo: tiles một cột trên điện thoại (93), "Đã lưu" sai ngôn ngữ (96), góc dưới bảng vuông (100).

**Architecture:** Ba sửa đổi độc lập: hai ở CSS, một ở behavior `inline-edit`. Không thêm class, thuộc tính hay prop.

**Tech Stack:** CSS `@layer`, TypeScript, Playwright, changesets.

**Spec:** `docs/superpowers/specs/2026-12-21-cloud-feedback-batch4-design.md` (Nhóm A)

## Global Constraints

- Bản patch chỉ sửa lỗi: không thêm API. `data-at-saved-text` và prop `savedText` nằm ở kế hoạch 1.20.0.
- Không đổi tên hay bỏ class, token, prop, rule ID.
- TDD; `pnpm check` xanh trước khi báo xong. **Không commit khi chưa được yêu cầu**, nên các task không có bước commit.
- `ai/` sinh bằng `pnpm ai`, không sửa tay.
- Playwright cần bản build đầy đủ: chạy `pnpm build` một lần đầu tiên. Sau mỗi lần sửa CSS / JS chạy lại
  `pnpm -r --filter "!docs" build && pnpm --filter @adtrue/react build:harness` (dưới đây gọi là **BUILD**).

## Review Focus

1. **Bảng có `tfoot`:** chỉ dòng tổng có góc bo, dòng cuối của `tbody` thì không. Test ở Task 3.
2. **Dòng cuối là `at-table__detail` đang `hidden`:** góc nằm ở dòng cuối đang hiện. Test ở Task 3.
3. **Dòng cuối một ô `colspan` (bảng rỗng):** ô đó bo cả hai góc dưới. Test ở Task 3.
4. **Tile đang chọn (có thêm dấu tích) trong ô 120px:** nhãn không xuống dòng, không tràn khỏi ô. Test ở Task 1.
5. **Trang tiếng Việt không khai báo `lang`:** vẫn đọc "Đã lưu". Test ở Task 2.

---

### Task 1: Preset tiles hai cột ở 375px (93)

**Files:**
- Modify: `packages/css/src/components/preset/preset.css` (`.at-preset--tiles .at-preset__list`)
- Test: Create `packages/css/test/browser/cloud-feedback-4.spec.ts`

- [ ] **Step 1: Test hỏng.** Tạo file test, chép helper `open` và `css` từ `cloud-feedback-3h.spec.ts`, rồi thêm:

```ts
test.describe("preset tiles on phones (93)", () => {
  test("two columns in a 282px list; a pressed tile keeps its label on one line", async ({ page }) => {
    await open(page, "preset", "tiles.html", { width: 375, js: true });
    const list = page.locator(".at-preset--tiles .at-preset__list").first();
    await list.evaluate((e) => ((e as HTMLElement).style.width = "282px"));
    const columns = await list.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(2);
    const tile = list.locator(".at-preset__item", { hasText: "Chiều" });
    await tile.evaluate((e) => e.setAttribute("aria-pressed", "true"));
    expect(await tile.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    const labelLines = await tile.locator(".at-preset__body").evaluate((e) => {
      const r = document.createRange();
      r.selectNodeContents(e.firstChild!);
      return r.getClientRects().length;
    });
    expect(labelLines).toBe(1);
  });
});
```

- [ ] **Step 2:** Run: BUILD, rồi `pnpm playwright test packages/css/test/browser/cloud-feedback-4.spec.ts` — Expected: FAIL (`columns` là 1).
- [ ] **Step 3: Sửa** `140px` thành `120px`. `__hint` được phép xuống dòng khi có dấu tích; không cắt chữ.
- [ ] **Step 4:** Chạy lại lệnh Step 2 — Expected: PASS.

### Task 2: "Đã lưu" theo ngôn ngữ trang (96)

**Files:**
- Modify: `packages/js/src/behaviors/inline-edit.ts` (dòng gán `live.textContent`)
- Test: `packages/css/test/browser/cloud-feedback-4.spec.ts`

- [ ] **Step 1: Test hỏng.** Gọi `(window as any).AdtrueUI.setValue(...)` trong `page.evaluate`, như `review-minor.spec.ts:31`. Với `inline-edit/basic.html`, ô đầu tiên: đặt `lang`, bấm bút chì, gọi `setValue` với "Tên mới", đọc `[aria-live]`.

| `lang` | Chữ trong live region |
|---|---|
| `en` trên `<html>` | `Saved` |
| `ja` trên `<html>` | `Saved` |
| không có `lang` ở đâu (`removeAttribute`) | `Đã lưu` |
| `<html lang="en">`, phần tử bọc `lang="vi"` | `Đã lưu` |

- [ ] **Step 2:** Run như Task 1 Step 2 — Expected: FAIL ở `en`, `ja`.
- [ ] **Step 3: Sửa** theo đúng biểu thức trong `copy.ts:8`: `(el.closest("[lang]")?.getAttribute("lang") || "vi").startsWith("vi")`. Đọc lúc lưu, không phải lúc attach.
- [ ] **Step 4:** Chạy lại cùng `packages/css/test/browser/new-3b.spec.ts` — Expected: PASS.

### Task 3: Góc dưới của bảng (100)

**Files:**
- Modify: `packages/css/src/components/table/table.css` (cạnh luật `thead th:first-child`), `packages/css/src/components/card/card.css` (nhóm luật `at-card--flush … thead th { border-radius: 0 }`)
- Test: `packages/css/test/browser/cloud-feedback-4.spec.ts`

- [ ] **Step 1: Test hỏng.** Dùng `table/basic.html` (dòng tổng: `table/summary.html`), sửa DOM trong `page.evaluate`. `--at-radius-md` là 8px. Đọc `border-bottom-left-radius` của ô đầu và `border-bottom-right-radius` của ô cuối.

| Trường hợp | Kết quả |
|---|---|
| 1280px, dòng cuối `tbody` | 8px / 8px |
| 1280px, dòng áp chót | 0px / 0px |
| 1280px, thêm `<tfoot class="at-table__summary">` một dòng | dòng cuối `tbody` 0px; dòng tổng 8px |
| 1280px, thêm `tr.at-table__detail[hidden]` ở cuối `tbody` | dòng ngay trước nó 8px |
| 1280px, `tbody` chỉ còn một dòng `td.at-table__empty[colspan]` | ô đó 8px cả hai góc |
| 1280px, bảng bọc trong `at-card at-card--flush` (trực tiếp và qua `at-table-wrap`) | 0px |
| 375px, bảng thường (xếp thẻ) | 0px |
| 375px, `at-table--no-stack` | 8px |

- [ ] **Step 2:** Run như Task 1 Step 2 — Expected: FAIL.
- [ ] **Step 3: Sửa.** Dòng cuối đang hiện là `tbody:last-child > tr:last-child:not([hidden])` hoặc `tbody:last-child > tr:has(+ tr[hidden]:last-child)`. Luật áp trong `@media (min-width: 768px)` cho mọi bảng, và cho `.at-table--no-stack` ở mọi bề ngang. Trong `card.css` thêm selector `tbody > tr > *` vào nhóm đặt `border-radius: 0` của thẻ flush, đủ độ ưu tiên để thắng luật mới.
- [ ] **Step 4:** Run: `pnpm playwright test packages/css/test/browser/cloud-feedback-4.spec.ts packages/css/test/browser/table.spec.ts` — Expected: PASS.

### Task 4: Changeset, ảnh visual, kiểm toàn bộ

- [ ] **Step 1:** `pnpm ai`. Viết `.changeset/cloud-feedback-4a.md`, **patch** cho `@adtrue/css`, `@adtrue/js`. Nội dung tiếng Việt, một dòng mỗi mục, có mục "Thay đổi giao diện": ô tiles tối thiểu 120px; góc dưới bảng bo theo góc bảng.
- [ ] **Step 2:** `pnpm playwright test tests/visual`. Ảnh nào lệch thì mở xem: chỉ chấp nhận khác biệt ở góc dưới bảng và cột tiles, rồi cập nhật bằng `--update-snapshots`. Khác chỗ khác là lỗi, phải sửa.
- [ ] **Step 3:** `pnpm check; echo "exit $?"` (chạy nền) — Expected: `exit 0`.
- [ ] **Step 4:** Báo người dùng: 1.19.1 sẵn sàng. **Phát hành 1.19.1 trước khi thêm changeset nào của 1.20.0**, vì các gói chung phiên bản: một changeset minor đang chờ sẽ biến bản này thành 1.20.0.
