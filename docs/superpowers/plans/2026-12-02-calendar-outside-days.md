# Lịch: ngày ngoài tháng không mang trạng thái — Kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mỗi ngày chỉ mang trạng thái chọn / trong khoảng / hôm nay ở đúng một ô; lịch chọn khoảng ẩn hẳn ô ngoài tháng.

**Architecture:** Sửa `Calendar.draw()` trong `packages/js/src/calendar.ts`: ô `data-outside` không bao giờ nhận `data-selected`, `data-range`, `data-today`; thêm tham số constructor `hideOutside` để vẽ `<td>` trống thay cho ô ngoài tháng. `daterange` bật `hideOutside` cho cả hai lịch.

**Tech Stack:** TypeScript, Vitest + happy-dom, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-calendar-outside-days-design.md`

## Global Constraints

- Class có tiền tố `at-`, biến CSS `--at-`.
- Không commit, không push khi người dùng chưa yêu cầu (AGENTS.md) — bỏ qua bước commit của skill.
- TDD: test trước. `pnpm check` phải xanh trước khi báo xong.
- File trong `ai/` sinh tự động (`pnpm ai`), không sửa tay.

## Review Focus

1. Bàn phím trong lịch khoảng: ArrowRight từ 30/11 (ô cuối lịch tháng 11) phải đưa focus tới 01/12 có thật, không rơi vào `<td>` trống — Task 2 có test.
2. Khoảng trải qua hai tháng (25/11–05/12): dải `data-range="middle"` chỉ ở ô trong tháng, tổng số ô `middle` = 9 — Task 2 có test.
3. Datepicker một tháng: bấm ô ngoài tháng vẫn chọn được ngày đó (không được vô tình chặn) — Task 1 có test.
4. `aria-selected` của `<td>` ô ngoài tháng là `"false"` kể cả khi trùng ngày chọn — Task 1 có test.
5. Lịch khoảng vẫn đủ 6 hàng × 7 ô để hai lịch cao bằng nhau — Task 2 có test.

---

### Task 1: Ô ngoài tháng không mang trạng thái (mọi lịch)

**Files:**
- Modify: `packages/js/src/calendar.ts:126-140` (`Calendar.draw`)
- Test: `packages/js/test/new-inputs.test.ts` (thêm `describe("calendar outside days")` ở cuối file)

**Interfaces:**
- Produces: hành vi `draw()` — ô có `data-outside` không có `data-selected`, `data-range`, `data-today`; `<td aria-selected="false">`.

- [ ] **Step 1: Viết test (thất bại)**

Thêm `afterEach, vi` vào import vitest. Trong describe mới:

```ts
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(2026, 11, 2)); });
afterEach(() => vi.useRealTimers());
const dp = (v: string) => mount(`<div class="at-datepicker" data-at-datepicker><input class="at-input at-datepicker__input" id="d9" type="date" value="${v}" aria-label="Ngày"></div>`);

it("datepicker: outside days carry no today/selected state", () => {
  const root = dp("2026-11-30");
  root.querySelector<HTMLInputElement>(".at-datepicker__input")!.click();
  const pop = root.querySelector<HTMLElement>(".at-datepicker__popover")!;
  const dec2 = pop.querySelector<HTMLElement>('[data-date="2026-12-02"]')!;
  expect(dec2.hasAttribute("data-outside")).toBe(true);
  expect(dec2.hasAttribute("data-today")).toBe(false);
  pop.querySelector<HTMLElement>('[data-nav="1"]')!.click();
  const nov30 = pop.querySelector<HTMLElement>('[data-date="2026-11-30"]')!;
  expect(nov30.hasAttribute("data-outside")).toBe(true);
  expect(nov30.hasAttribute("data-selected")).toBe(false);
  expect(nov30.closest("td")!.getAttribute("aria-selected")).toBe("false");
  expect(pop.querySelectorAll("[data-today]")).toHaveLength(1);
});

it("datepicker: clicking an outside day still picks it", () => {
  const root = dp("2026-11-30");
  const input = root.querySelector<HTMLInputElement>(".at-datepicker__input")!;
  input.click();
  root.querySelector<HTMLElement>('.at-datepicker__popover [data-date="2026-12-01"]')!.click();
  expect(input.value).toMatch(/2026-12-01|01\/12\/2026/);
});
```

- [ ] **Step 2: Chạy test, xác nhận test 1 thất bại**

Run: `pnpm vitest run packages/js/test/new-inputs.test.ts -t "outside"`
Expected: test "no today/selected state" FAIL (`data-today` có trên 02/12 ngoài tháng); test "still picks it" PASS.

- [ ] **Step 3: Sửa `draw()`**

Tính `const outside = day.getMonth() !== month.getMonth()` một lần; `ends`, `middle`, `data-today` đều `&& !outside`. `aria-selected` dùng `ends` đã lọc.

- [ ] **Step 4: Chạy lại, xác nhận PASS**

Run: `pnpm vitest run packages/js/test/new-inputs.test.ts`
Expected: PASS toàn file.

---

### Task 2: Lịch chọn khoảng ẩn ô ngoài tháng

**Files:**
- Modify: `packages/js/src/calendar.ts` (constructor + `draw`), `packages/js/src/behaviors/daterange.ts:74-75`
- Test: `packages/js/test/new-inputs.test.ts` (cùng describe của Task 1)

**Interfaces:**
- Consumes: hành vi Task 1.
- Produces: `new Calendar(lang, state, onPick, onMove?, onEscape?, hideOutside = false)` — tham số thứ 6, `private readonly hideOutside: boolean`. Khi `true`, ô ngoài tháng vẽ thành `<td role="gridcell"></td>` (không có nút, không `aria-selected`).

- [ ] **Step 1: Viết test (thất bại)**

```ts
const dr = (f: string, t: string) => mount(`<fieldset class="at-daterange" data-at-daterange><legend class="at-daterange__legend">K</legend><label class="at-daterange__label" for="x-f">Từ</label><input class="at-input at-daterange__from" id="x-f" type="date" value="${f}"><label class="at-daterange__label" for="x-t">Đến</label><input class="at-input at-daterange__to" id="x-t" type="date" value="${t}"></fieldset>`);
const openDr = (root: HTMLElement) => { root.querySelector<HTMLInputElement>(".at-daterange__to")!.click(); return root.querySelector<HTMLElement>(".at-daterange__popover")!; };

it("date-range: 24/11–30/11 shows exactly 2 selected and 1 today", () => {
  const pop = openDr(dr("2026-11-24", "2026-11-30"));
  expect(pop.querySelectorAll("[data-selected]")).toHaveLength(2);
  expect(pop.querySelectorAll("[data-today]")).toHaveLength(1);
  expect(pop.querySelectorAll("[data-outside]")).toHaveLength(0);
  expect(pop.querySelectorAll('[data-date="2026-11-30"]')).toHaveLength(1);
});

it("date-range: each calendar keeps a 6x7 grid", () => {
  const pop = openDr(dr("2026-11-24", "2026-11-30"));
  for (const g of pop.querySelectorAll(".at-calendar__grid tbody")) expect(g.querySelectorAll("td")).toHaveLength(42);
});

it("date-range: range across months marks 9 middle days", () => {
  const pop = openDr(dr("2026-11-25", "2026-12-05"));
  expect(pop.querySelectorAll('[data-range="middle"]')).toHaveLength(9);
});

it("date-range: ArrowRight from the last day of a month lands on a real day", () => {
  const pop = openDr(dr("2026-11-30", "2026-12-05"));
  const nov30 = pop.querySelector<HTMLElement>('[data-date="2026-11-30"]')!;
  nov30.focus();
  key(nov30, "ArrowRight");
  expect((document.activeElement as HTMLElement).dataset.date).toBe("2026-12-01");
});
```

- [ ] **Step 2: Chạy test, xác nhận thất bại**

Run: `pnpm vitest run packages/js/test/new-inputs.test.ts -t "date-range"`
Expected: "exactly 2 selected" FAIL (`data-outside` > 0, 30/11 xuất hiện 2 lần); "9 middle days" có thể đã PASS nhờ Task 1; hai test còn lại có thể PASS — chấp nhận, chúng giữ hành vi.

- [ ] **Step 3: Thêm `hideOutside` vào `Calendar`, bật trong `daterange`**

Trong `draw()`: nếu `outside && this.hideOutside` thì nối `<td role="gridcell"></td>` rồi `continue`. Trong `daterange.ts` truyền `true` làm tham số thứ 6 cho `first` và `second`.

- [ ] **Step 4: Chạy lại, xác nhận PASS**

Run: `pnpm vitest run packages/js/test/new-inputs.test.ts`
Expected: PASS toàn file.

- [ ] **Step 5: Kiểm tra toàn repo**

Run: `pnpm check`
Expected: xanh. Nếu ảnh `tests/visual/__screenshots__/date-*` lệch vì popover mở trong ảnh chụp, xem diff, xác nhận chỉ khác ở ô ngoài tháng rồi chạy `pnpm exec playwright test tests/visual --update-snapshots -g date`, sau đó `pnpm check` lại.

- [ ] **Step 6: Kiểm tra bằng mắt**

Mở `screens/report.html` (demo-html) trong trình duyệt, chọn 24/11–30/11: đúng 2 ô tím, lịch tháng 12 không còn ô 30 ở hàng đầu.
