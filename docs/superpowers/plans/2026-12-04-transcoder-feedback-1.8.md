# 1.8.0: góp ý Transcoder về 1.7.0, biểu đồ hiện đại: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sửa 4 lỗi foundation mà Transcoder báo trên 1.7.0 (viền đôi bảng trong thẻ, theme biểu đồ thiếu kiểu dáng, không có màu trạng thái cho biểu đồ, `hidden` không ẩn được). Kèm theo: trục thời gian, bảng màu biểu đồ B và ví dụ biểu đồ thật trong docs.

**Architecture:**
- Phần CSS nằm ở `packages/css/src` (`base.css`, `components/card|table|chart`).
- Token nằm ở `packages/tokens/tokens/semantic.tokens.json`.
- Theme Chart.js nằm ở `packages/js/src/chart.ts`. Adapter ngày là file mới `chart-date.ts`. Global của `adtrue-chart.js` ở `chart-global.ts`.
- Docs: thêm component Astro `ChartGallery.astro`, được chèn vào trang Chart do `gen-component-pages.ts` sinh ra.
- Văn bản AI sinh lại bằng `pnpm ai`.

**Tech Stack:** CSS thuần, TypeScript, Chart.js 4, esbuild, Vitest, Playwright, Astro / Starlight, React (prop `legend`).

**Spec:** `docs/superpowers/specs/2026-12-04-transcoder-feedback-1.8-design.md`

## Global Constraints

- Biến CSS có tiền tố `--at-`, class có tiền tố `at-`.
- Không tải tài nguyên ngoài lúc chạy, kể cả trong docs: không có `http(s)://` trong `src` / `href` / `url()`. Docs dùng `adtrue-ui/adtrue-chart.js` của chính docs.
- Đồ hoạ đạt 3:1 trên surface, chữ đạt 4.5:1 (test `packages/tokens/test/values.test.ts`).
- Kiểu dáng mặc định không ghi đè option mà dự án đã đặt. Màu chỉ tô khi dự án chưa đặt (giữ cơ chế `themed`).
- Tên component, tiêu đề trang và sidebar giữ tiếng Anh. Nội dung docs tiếng Việt có bản `/en`.
- File trong `ai/` không sửa tay: sửa nguồn rồi chạy `pnpm ai`.
- Mọi `package.json`: `"private": true`, `"license": "UNLICENSED"`.
- TDD. `pnpm check` xanh trước khi báo xong. Không commit / push khi người dùng chưa yêu cầu. Các bước "Commit" bên dưới chỉ chạy khi đã được cho phép, nếu không thì bỏ qua.

## Review Focus

1. **Donut / pie:** mỗi lát phải có màu riêng (mảng màu chuỗi theo số điểm dữ liệu) và viền màu surface. Không được tô cả donut một màu như dataset cột. Test ở Task 6.
2. **Biểu đồ ngang** (`indexAxis: "y"`): lưới bị tắt phải là lưới của trục danh mục, không cứ là trục `x`. Test ở Task 6.
3. **Dự án tự đặt option** (`grid.display: true`, `borderRadius: 0`, `pointRadius: 3`, `backgroundColor` của area): theme phải giữ nguyên. Test ở Task 6.
4. **`atColor` sau khi đổi sáng / tối:** màu trạng thái và màu chuỗi lấy qua `atColor` phải đổi theo theme, kể cả viền và nền của area. Test ở Task 5.
5. **Trục thời gian qua ranh giới tháng / năm và ở múi giờ khác Việt Nam:** `startOf("month")`, `add(…, 1, "month")` từ ngày 31, `diff` theo tuần. Test ở Task 7, dùng `new Date(y, m, d)` để không phụ thuộc múi giờ máy chạy test.

---

### Task 1: `hidden` luôn ẩn được component

**Files:**
- Modify: `packages/css/src/base.css` (thêm quy tắc ở đầu file, sau comment đầu)
- Modify: `packages/css/src/components/table/table.css` (bỏ `.at-table__bulk[hidden]` và `.at-table-wrap .at-table [data-col][hidden]`, vì đã thừa)
- Modify: `tools/ai-gen/src/generate.ts` (thêm một dòng vào mục JavaScript / quy tắc chung, cạnh dòng "- Charts: …")
- Create: `packages/css/test/browser/hidden.spec.ts`

**Interfaces:** không có.

- [ ] **Step 1: Write the failing test.** Trong `hidden.spec.ts`, mở harness `harnessUrl("alert", "basic.html", { js: false, theme: "light" })` (chỉ chạy project `light`, như `chart.spec.ts`), chèn các phần tử rồi kiểm tra:

```ts
test("hidden hides every component, whatever its display", async ({ page }) => {
  // …goto + waitForSelector("main[data-ready]")
  const shown = await page.evaluate(() => {
    const html = '<div class="at-alert" hidden></div><div class="at-progress" hidden></div><span class="at-badge" hidden></span>'
      + '<div class="at-card" hidden></div><button class="at-btn" hidden></button><div class="at-stack" hidden></div>';
    const box = document.createElement("div"); box.innerHTML = html; document.querySelector("main")!.append(box);
    return [...box.children].filter((el) => getComputedStyle(el).display !== "none").map((el) => el.className);
  });
  expect(shown).toEqual([]);
});
```

Kèm test thứ hai: ô bảng `[data-col][hidden]` và `.at-table__bulk[hidden]` vẫn có `display: none` (tránh hồi quy khi bỏ quy tắc riêng).

- [ ] **Step 2:** Chạy `pnpm --filter @adtrue/css build && pnpm exec playwright test packages/css/test/browser/hidden.spec.ts --project light`. Kỳ vọng: FAIL, `shown` chứa `at-alert`, `at-progress`, `at-badge`…
- [ ] **Step 3:** Thêm vào `base.css`, ngoài mọi layer, có comment một dòng giải thích vì sao cần `!important` (style component không nằm trong layer, nên thắng quy tắc `[hidden]` của trình duyệt):

```css
[hidden] { display: none !important; }
```

Bỏ hai quy tắc `[hidden]` riêng trong `table.css`.

Trong `generate.ts`, thêm dòng: ``"- The `hidden` attribute always hides an element, whatever component class it has (`[hidden] { display: none !important }` ships in adtrue.css). Toggle `hidden` instead of inline `display`."``
- [ ] **Step 4:** Chạy lại lệnh ở Step 2, kỳ vọng PASS. Chạy thêm `pnpm exec playwright test packages/css/test/browser/table.spec.ts`, kỳ vọng PASS.
- [ ] **Step 5: Commit**: `git add packages/css tools/ai-gen && git commit -m "hidden luôn ẩn được component"`

---

### Task 2: Bảng trong thẻ flush không còn viền đôi

**Files:**
- Modify: `packages/css/src/components/card/card.css`
- Create: `packages/css/src/components/card/examples/table.html`, `packages/react/examples/card/table.tsx`
- Create: `packages/css/src/components/table/examples/in-card.html`, `packages/react/examples/table/in-card.tsx`
- Modify: `packages/css/src/components/card/meta.ts`, `packages/css/src/components/table/meta.ts` (thêm example: card `{ id: "table", title: { vi: "Bảng trong thẻ", en: "Table in a card" }, file: "table.html" }`; table `{ id: "in-card", title: { vi: "Trong thẻ", en: "In a card" }, file: "in-card.html" }`)
- Modify: `packages/css/src/components/card/examples/states.html` và `packages/react/examples/card/states.tsx`: đoạn "Thẻ flush dùng cho bảng bên trong." đổi thành câu chỉ tới ví dụ "Bảng trong thẻ", hoặc giữ nguyên nếu test parity ràng buộc. Người làm quyết định.
- Test: `packages/css/test/browser/table.spec.ts`

**Interfaces:** không có.

- [ ] **Step 1: Write the failing test** trong `table.spec.ts`: mở `harnessUrl("card", "table.html", …)` ở cả light và dark. Trên màn rộng 1280px, kiểm tra:
  - `.at-table` có `border-top-width`, `border-left-width` là `"0px"` và `border-radius` là `"0px"`;
  - `thead th:first-child` có `border-top-left-radius` là `"0px"`;
  - `.at-card` vẫn có viền 1px.

  Thêm một test cho `harnessUrl("table", "basic.html", …)`: bảng ngoài thẻ vẫn có viền 1px và bo `8px`.
- [ ] **Step 2:** Viết hai example HTML trước để test có trang để mở: `<section class="at-card at-card--flush" aria-labelledby=…>` có header (tiêu đề + link "Xem tất cả"), `<div class="at-card__body"><div class="at-table-wrap"><table class="at-table at-table--compact">…</table></div></div>`, 3 dòng dữ liệu dạng job transcode. `in-card.html` có thể giống `table.html` nhưng id khác. Viết twin `.tsx` cho từng file.

  Chạy `pnpm --filter @adtrue/css build && pnpm exec playwright test packages/css/test/browser/table.spec.ts`. Kỳ vọng: FAIL ở viền bảng.
- [ ] **Step 3:** Trong `card.css`, nhắm bảng nằm trong thẻ flush, dù bảng đặt trực tiếp, trong `at-card__body` hay trong `at-table-wrap`. Chỉ nhắm bảng của chính thẻ: `.at-card--flush > .at-table`, `.at-card--flush > .at-card__body > .at-table`, `.at-card--flush > :is(.at-card__body > .at-table-wrap, .at-table-wrap) > .at-table`. Áp `border: 0; border-radius: 0;` và đưa góc bo của `thead th:first-child` / `:last-child` về 0.

  Chế độ stack trên điện thoại đã bỏ viền bảng, nên không cần quy tắc thêm. Kiểm tra lại ở viewport 375px.
- [ ] **Step 4:** Chạy `pnpm exec playwright test packages/css/test/browser/table.spec.ts packages/css/test/browser/examples.spec.ts` và `pnpm test -- packages/react/test/parity-static.test.tsx`. Kỳ vọng PASS.
- [ ] **Step 5: Commit**: `git commit -m "Bảng trong thẻ flush: bỏ viền đôi, thêm ví dụ"`

---

### Task 3: Bảng màu biểu đồ B

**Files:**
- Modify: `packages/tokens/tokens/semantic.tokens.json` (`color.chart.1…8`: `$value` và `$extensions.at.dark`)
- Test: `packages/tokens/test/values.test.ts`

**Interfaces:** Produces: `--at-color-chart-1…8` với giá trị mới. Task 4 và Task 8 dùng các giá trị này.

- [ ] **Step 1: Write the failing test** trong `values.test.ts`:

```ts
it("chart palette B (2026-12-04)", () => {
  const light = ["#5b3cc4", "#3b82f6", "#0891b2", "#059669", "#d97706", "#e11d48", "#c026d3", "#64748b"];
  const dark = ["#a48bff", "#60a5fa", "#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#e879f9", "#94a3b8"];
  light.forEach((v, i) => expect(get(`color-chart-${i + 1}`).light).toBe(v));
  dark.forEach((v, i) => expect(get(`color-chart-${i + 1}`).dark).toBe(v));
});
```

- [ ] **Step 2:** Chạy `pnpm vitest run packages/tokens/test/values.test.ts`. Kỳ vọng: FAIL ở chuỗi 2.
- [ ] **Step 3:** Thay 16 giá trị trong `semantic.tokens.json`.
- [ ] **Step 4:** Chạy `pnpm vitest run packages/tokens` (gồm test 3:1 sẵn có). Kỳ vọng PASS. Sau đó chạy `pnpm --filter @adtrue/tokens build && pnpm exec playwright test packages/css/test/browser/chart.spec.ts`, kỳ vọng PASS. Nếu có ảnh chụp so sánh (pixelmatch) bị lệch do màu mới thì cập nhật baseline và ghi lý do trong commit.
- [ ] **Step 5: Commit**: `git commit -m "Bảng màu biểu đồ B: tươi hơn, vẫn đạt 3:1"`

---

### Task 4: Màu trạng thái cho legend (CSS + React)

**Files:**
- Modify: `packages/css/src/components/chart/chart.css` (thêm `.at-chart-status-success|warning|danger|info { --series-color: var(--at-color-<s>-filled); }`)
- Modify: `packages/css/src/components/chart/meta.ts` (`extraClasses` thêm 4 class; `avoid` thêm "Dùng màu chuỗi cho trạng thái (dùng at-chart-status-*)")
- Modify: `packages/react/src/components/chart.tsx`
- Test: `packages/css/test/browser/chart.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Produces (React): `export const statusClass = (s: ChartStatus) => \`at-chart-status-${s}\``, `export type ChartStatus = "success" | "warning" | "danger" | "info"`. Kiểu một mục legend: `{ label: ReactNode } & ({ series: 1|…|8 } | { status: ChartStatus })`.

- [ ] **Step 1: Write the failing tests.**
  - `chart.spec.ts`, cho light và dark: phần tử `at-chart-status-<s>` có `--series-color` bằng `tokens[\`color-${s}-filled\`][theme]`. Cách làm giống test series sẵn có.
  - `components.test.tsx`: `<Chart legend={[{ label: "Lỗi", status: "danger" }]}>` render ra `li.at-chart__legend-item.at-chart-status-danger`.
- [ ] **Step 2:** Chạy `pnpm vitest run packages/react/test/components.test.tsx` và `pnpm exec playwright test packages/css/test/browser/chart.spec.ts`. Kỳ vọng FAIL.
- [ ] **Step 3:** Thêm CSS, meta và prop. Mục legend dùng `"status" in l ? statusClass(l.status) : seriesClass(l.series)`.
- [ ] **Step 4:** Chạy lại hai lệnh ở Step 2, kỳ vọng PASS. Chạy thêm `pnpm vitest run packages/css/test/registry.test.ts packages/css/test/spec-coverage.test.ts`, kỳ vọng PASS.
- [ ] **Step 5: Commit**: `git commit -m "at-chart-status-* và legend theo trạng thái"`

---

### Task 5: Helper màu và `atColor`

**Files:**
- Modify: `packages/js/src/chart.ts`, `packages/js/src/chart-global.ts`
- Test: `packages/css/test/browser/chart.spec.ts` (`describe("adtrue-chart.js …")`)

**Interfaces:**
- Produces (`chart.ts`, xuất qua `@adtrue/js/chart`):
  - `type AtColor = 1|2|3|4|5|6|7|8 | "success" | "warning" | "danger" | "info"`
  - `chartColor(name: AtColor, el?: Element): string`. `el` mặc định là `document.documentElement`. Số n đọc `--at-color-chart-n`; trạng thái đọc `--at-color-<s>-filled`.
  - `alpha(color: string, a: number): string`. Trả về `rgba(r, g, b, a)`. Nhận `#rgb`, `#rrggbb`, `rgb()` / `rgba()`. Màu không đọc được thì trả lại nguyên giá trị.
- Produces (global `AdtrueChart`): `color(name, el?)`, `series(n, el?)` (= `chartColor(n, el)`), `alpha(color, a)`.
- Dataset nhận khoá `atColor?: AtColor`. Trong `paint`, màu gốc của dataset là `chartColor(atColor, canvas)` nếu có, ngược lại là `p.series[i % 8]`. Quy tắc "chỉ tô khi dự án chưa đặt" giữ nguyên.

- [ ] **Step 1: Write the failing tests:**
  - `AdtrueChart.color("danger")` bằng `--at-color-danger-filled` của `<html>`.
  - `AdtrueChart.series(2)` bằng `--at-color-chart-2`.
  - `AdtrueChart.alpha("#3b82f6", 0.16)` là `"rgba(59, 130, 246, 0.16)"`.
  - Chart có dataset `{ data, atColor: "danger" }` ra `backgroundColor` bằng token danger. Sau khi đặt `data-theme="dark"` và chờ 100ms, màu bằng token danger của chế độ tối.
- [ ] **Step 2:** Chạy `pnpm --filter @adtrue/js build && pnpm --filter @adtrue/css build && pnpm exec playwright test packages/css/test/browser/chart.spec.ts`. Kỳ vọng FAIL (`AdtrueChart.color is not a function`).
- [ ] **Step 3:** Cài đặt theo Interfaces. Đọc token qua hàm `token()` sẵn có. Kiểu `ChartDataset` của Chart.js không có `atColor`, nên khai báo mở rộng bằng `declare module "chart.js"` để dự án dùng TypeScript không bị báo lỗi.
- [ ] **Step 4:** Chạy lại lệnh ở Step 2, kỳ vọng PASS.
- [ ] **Step 5: Commit**: `git commit -m "AdtrueChart.color / series / alpha và atColor"`

---

### Task 6: Kiểu dáng mặc định của theme

**Files:**
- Modify: `packages/js/src/chart.ts` (`applyAdtrueTheme`, `paint`)
- Test: `packages/css/test/browser/chart.spec.ts`

**Interfaces:**
- Consumes: `alpha`, `chartColor` từ Task 5.
- Produces: không đổi chữ ký. `palette()` thêm `grid` (token `--at-color-surface-hover`), `radiusSm` và `radiusMd` (số px từ `--at-radius-sm` / `--at-radius-md`).

Các giá trị đặt trong `applyAdtrueTheme`, trên `Chart.defaults`. Đây là giá trị mặc định nên dự án ghi đè được.

| Chỗ | Giá trị |
|---|---|
| `defaults.datasets.bar` | `borderRadius: radiusSm` (4), `borderSkipped: "start"`, `maxBarThickness: 28`, `categoryPercentage: 0.7`, `barPercentage: 0.85` |
| `defaults.datasets.line` | `borderWidth: 2`, `pointRadius: 0`, `pointHoverRadius: 4`, `pointHoverBorderWidth: 2`, `tension: 0.35` |
| `overrides.line` | `interaction: { mode: "index", intersect: false }` |
| `overrides.doughnut` | `cutout: "68%"`; `defaults.datasets.doughnut.borderWidth: 2` |
| `defaults.plugins.tooltip` | thêm `cornerRadius: radiusMd` (8), `padding: { x: 12, y: 8 }`, `usePointStyle: true`, `boxPadding: 4` |

Phần `paint`, theo từng chart. Một giá trị chỉ được đặt khi option của dự án đang là `undefined`; đọc option qua `chart.config.options`, không đọc giá trị đã resolve:

- Mỗi scale cartesian: `border.display = false`; `grid.color = p.grid`; tick `padding` 8 (trục giá trị thêm `maxTicksLimit: 5`). Lưới của trục danh mục (trục có `axis === indexAxis`, mặc định `"x"`) đặt `display: false`.
- Màu viền của điểm khi hover (`pointHoverBorderColor`) bằng `p.surface`.
- Dataset của `doughnut` / `pie` / `polarArea`: `backgroundColor` là mảng `p.series` dài bằng số điểm dữ liệu; `borderColor = p.surface`.
- Dataset line có `fill` khác `false` / `undefined` mà dự án không đặt `backgroundColor`: `backgroundColor = alpha(màu gốc, 0.16)`.
- Khi đổi theme, `paint` chạy lại nên các màu trên được tính lại. Các cờ `themed` phải nhớ cả việc dự án có đặt `grid.display` / `pointHoverBorderColor` hay không. Cách lưu do người làm chọn, miễn đúng Review Focus 3.

- [ ] **Step 1: Write the failing tests.** Mỗi test tạo một chart rồi đọc `chart.options` / `chart.data` đã resolve, hoặc `chart.getDatasetMeta(0).controller` khi cần:
  - `bar: rounded, gapped, no category grid, no axis border`: `datasets[0]` resolve ra `borderRadius` 4, `maxBarThickness` 28; `scales.x.grid.display === false`; `scales.y.grid.display !== false`; `scales.y.grid.color` bằng `--at-color-surface-hover`; `scales.x.border.display === false`.
  - `horizontal bar hides the grid of the category axis`: `indexAxis: "y"` thì `scales.y.grid.display === false` và `scales.x.grid.display !== false`.
  - `doughnut slices get one colour each and a surface border`: 3 điểm thì `backgroundColor` là `[chart-1, chart-2, chart-3]`, `borderColor` bằng `--at-color-surface`.
  - `line: no points, area fill at 16%`: `pointRadius` 0; dataset `fill: "origin"` có `backgroundColor === AdtrueChart.alpha(chart-1, 0.16)`.
  - `tooltip is rounded and padded`: `Chart.defaults.plugins.tooltip.cornerRadius === 8`, `usePointStyle === true`.
  - `project options win`: `scales.x.grid.display: true`, `datasets[0].borderRadius: 0`, area có `backgroundColor: "#000"`, line `pointRadius: 3` đều được giữ, cả trước và sau khi đổi `data-theme`.
- [ ] **Step 2:** Chạy lệnh build + playwright như Task 5. Kỳ vọng FAIL.
- [ ] **Step 3:** Cài đặt theo bảng và danh sách ở trên.
- [ ] **Step 4:** Chạy lại, kỳ vọng PASS, gồm cả 3 test cũ của `adtrue-chart.js`.
- [ ] **Step 5: Commit**: `git commit -m "Theme biểu đồ: kiểu dáng cột, lưới, tooltip, đường, donut"`

---

### Task 7: Adapter ngày cho trục thời gian

**Files:**
- Create: `packages/js/src/chart-date.ts`
- Modify: `packages/js/src/chart.ts` (`applyAdtrueTheme` gọi `installDateAdapter`), `packages/js/src/chart-global.ts`
- Test: `packages/js/test/chart-date.test.ts` (Vitest, môi trường node), thêm một test trong `packages/css/test/browser/chart.spec.ts`

**Interfaces:**
- Produces:
  - `adtrueDateAdapter`: object có đủ các method trong `DateAdapter` của Chart.js 4: `formats()`, `parse(value, format?)`, `format(time, format)`, `add(time, amount, unit)`, `diff(max, min, unit)`, `startOf(time, unit, weekday?)`, `endOf(time, unit)`. Mọi giá trị thời gian là epoch ms (`number`); `parse` trả về `null` khi không đọc được.
  - `installDateAdapter(Chart: typeof ChartType): void`: gọi `Chart._adapters._date.override(adtrueDateAdapter)` nếu adapter hiện tại chưa cài, tức `formats()` ném lỗi.
  - `@adtrue/js/chart` xuất lại cả hai.
- Đơn vị: `millisecond, second, minute, hour, day, week, month, quarter, year` và `isoWeek` trong `startOf` (tuần bắt đầu thứ Hai; `weekday` theo Chart.js).
- `formats()` trả về `{ datetime: "datetime", millisecond: "millisecond", …, year: "year" }`. `format` ánh xạ tên sang `Intl.DateTimeFormat("vi-VN", …)`:

| Tên | Tuỳ chọn Intl | Ví dụ |
|---|---|---|
| millisecond, second | `hour, minute, second` (2-digit), giờ 24 | `14:30:05` |
| minute, hour | `hour, minute` (2-digit), giờ 24 | `14:30` |
| day, week | `day, month` (2-digit) | `04/12` |
| month | `month: "2-digit", year: "numeric"` | `12/2026` |
| quarter | tự ghép `Q${q}/${year}` | `Q4/2026` |
| year | `year: "numeric"` | `2026` |
| datetime | ngày `dd/mm/yyyy` + ` ` + `HH:mm` | `04/12/2026 14:30` (tooltip) |

  Tên lạ thì dùng `datetime`. Formatter tạo một lần rồi dùng lại.

- [ ] **Step 1: Write the failing tests** (`chart-date.test.ts`). Mọi mốc dựng bằng `new Date(y, m, d, h, mi).getTime()` để không phụ thuộc múi giờ:
  - `parse` nhận số, `Date`, `"2026-12-04T14:30:00"` (đúng epoch tương ứng), trả `null` với `"abc"`.
  - `add(31/01/2026, 1, "month")` ra `28/02/2026` (kẹp cuối tháng, như date-fns); `add(…, 1, "quarter")` cộng 3 tháng; `add(…, 2, "hour")`.
  - `diff(15/03/2026, 01/03/2026, "week") === 2`; `diff(15/03/2026, 10/01/2026, "month") === 2` (số tháng trọn, làm tròn về 0); `diff(31/12/2026, 01/01/2026, "year") === 0`.
  - `startOf(04/12/2026 14:30 thứ Sáu, "isoWeek")` ra `30/11/2026 00:00`; `startOf(…, "month")` ra `01/12/2026 00:00`; `endOf(…, "day")` ra `04/12/2026 23:59:59.999`.
  - `format(t, "hour") === "14:30"`, `format(t, "month") === "12/2026"`, `format(t, "quarter") === "Q4/2026"`, `format(t, "datetime") === "04/12/2026 14:30"`.
  - Trong `chart.spec.ts`: `AdtrueChart.create` với `scales: { x: { type: "time" } }` và data `{ x: epoch, y }` không ném lỗi, và nhãn tick đầu có dạng `\d\d/\d\d`.
- [ ] **Step 2:** Chạy `pnpm vitest run packages/js/test/chart-date.test.ts`. Kỳ vọng FAIL (module không tồn tại).
- [ ] **Step 3:** Cài đặt bằng `Date` gốc theo giờ địa phương (`setMonth`, `setDate`…), không thêm thư viện. Gọi `installDateAdapter` trong `applyAdtrueTheme`.
- [ ] **Step 4:** Chạy lại Vitest, sau đó chạy build + `chart.spec.ts`. Kỳ vọng PASS. Ghi kích thước gzip của `adtrue-chart.js` trước và sau vào commit message (kỳ vọng tăng chưa tới 3 KB).
- [ ] **Step 5: Commit**: `git commit -m "Adapter ngày Intl cho trục thời gian"`

---

### Task 8: Docs và văn bản AI

**Files:**
- Create: `apps/docs/src/components/ChartGallery.astro`
- Modify: `apps/docs/scripts/gen-component-pages.ts` (chỉ với `c.name === "chart"`: thêm mục `## Biểu đồ Chart.js` / `## Chart.js charts` sau mục ví dụ; import `ChartGallery` và truyền `lang`)
- Modify: `packages/css/src/components/chart/meta.ts` (`noJs`: thêm kiểu dáng mặc định, `atColor`, `AdtrueChart.color/series/alpha`, `type: "time"`)
- Modify: `guides/ui-patterns/data-visualization/vi.md` và `en.md` (đoạn về `adtrue-chart.js`: màu trạng thái dùng `atColor: "danger"` hoặc `at-chart-status-*`, không dùng màu chuỗi; trục thời gian dùng `type: "time"`)
- Modify: `tools/ai-gen/src/generate.ts` (dòng "- Charts: …": thêm `atColor`, `AdtrueChart.color()`, `type: "time"` không cần adapter)
- Test: `apps/docs/test/build.test.ts`

**Interfaces:** Consumes: `AdtrueChart.create`, `color`, `alpha`, `atColor` (Task 5–7) và `at-chart-status-*` (Task 4).

`ChartGallery.astro` có 5 khối `at-chart at-card`, mỗi khối có header, `at-chart__canvas` chứa `<canvas role="img" aria-label="…">` và legend HTML (`at-chart-series-n` / `at-chart-status-*`). Dữ liệu lấy theo mockup đã duyệt:
1. Cột 1 chuỗi: "Job theo ngày", T2–CN.
2. Cột chồng theo trạng thái: Xong / Cảnh báo / Lỗi, dùng `atColor`.
3. Đường + vùng trên `type: "time"`: 3 bộ mã hoá, 12 mốc giờ, chuỗi đầu có `fill: "origin"`.
4. Donut: 6 định dạng đầu ra.
5. Cột nhóm 8 chuỗi.

Bọc tất cả trong `Demo`-like frame có nút Sáng / Tối, đặt `data-theme` trên khung như `Demo.astro`. Nạp `${base}/adtrue-ui/adtrue-chart.js` bằng `<script is:inline src=… defer>`. Mã tạo chart nằm trong `<script>` của Astro, chạy sau khi `AdtrueChart` có. Nhãn theo `lang`; tên chuỗi giữ ví dụ tiếng Việt ở cả hai bản như các ví dụ khác.

- [ ] **Step 1: Write the failing test** trong `build.test.ts`: trang `components/chart/index.html` (vi và en) có 5 `canvas[role="img"]` trong `.at-doc-chart-gallery`, có `adtrue-ui/adtrue-chart.js` và không có `https://` trong `src` của script.
- [ ] **Step 2:** Chạy `pnpm --filter docs build && pnpm vitest run apps/docs/test/build.test.ts`. Kỳ vọng FAIL.
- [ ] **Step 3:** Viết `ChartGallery.astro`, sửa generator, meta, guide và `generate.ts`. Chạy `pnpm ai`.
- [ ] **Step 4:** Chạy lại lệnh ở Step 2, kỳ vọng PASS. Mở trang Chart trong preview của docs:
  - không có lỗi console;
  - 5 biểu đồ vẽ đúng;
  - bấm Tối thì đổi màu;
  - nhãn trục thời gian dạng `HH:mm`.

  Chụp màn hình làm bằng chứng.
- [ ] **Step 5: Commit**: `git commit -m "Docs: ví dụ Chart.js thật, hướng dẫn atColor và trục thời gian"`

---

### Task 9: Changeset và kiểm tra toàn bộ

**Files:**
- Create: `.changeset/transcoder-1-8.md`

- [ ] **Step 1:** Viết changeset `minor` cho `@adtrue/css`, `@adtrue/js`, `@adtrue/tokens`, `@adtrue/react` (cùng các gói còn lại như changeset 1.7, để giữ đồng phiên bản). Nội dung một đoạn tiếng Việt liệt kê 7 thay đổi của spec.
- [ ] **Step 2:** Chạy `pnpm check`. Kỳ vọng: build, vitest, playwright và `lint:ui` đều xanh.
- [ ] **Step 3:** Báo kết quả cho người dùng, kèm ảnh trang Chart (sáng / tối) và bảng bên trong thẻ. Không commit / push nếu chưa được yêu cầu.
