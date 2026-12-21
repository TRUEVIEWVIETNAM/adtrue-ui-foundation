import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "result",
  "group": "feedback",
  "title": { "vi": "Result", "en": "Result" },
  "summary": { "vi": "Màn kết thúc một luồng: thành công, thất bại, cảnh báo, đang xử lý, kèm bước tiếp theo.", "en": "The end of a flow: success, failure, warning or processing, with the next step." },
  "use": {
    "vi": ["Sau khi gửi duyệt, nhập file, xuất báo cáo", "Nhập xong nhưng có dòng lỗi (vùng extra liệt kê lỗi)", "Đang xử lý lâu, người dùng có thể rời trang", "Trang lỗi 403, 404, 500: at-result__code thay icon, tiêu đề h1"],
    "en": ["After submitting for review, importing a file, exporting a report", "An import that finished with skipped rows (the extra area lists them)", "Long processing the person may leave", "The 403, 404, 500 error page: at-result__code instead of the icon, an h1 title"]
  },
  "avoid": {
    "vi": ["Chưa có dữ liệu (dùng empty-state)", "Lỗi trong một khối của trang (dùng alert)", "Xác nhận một thay đổi nhỏ tại chỗ (dùng toast)"],
    "en": ["No data yet (use empty-state)", "An error inside one block of a page (use alert)", "Confirming a small change in place (use toast)"]
  },
  "root": "at-result",
  "refs": { "ant": "Result", "carbon": "—", "polaris": "—" },
  "noJs": "Fully static.",
  "a11y": [
    "The title is the page's h1 when the result is the whole page, an h2 / h3 inside a card.",
    "The icon is decorative (aria-hidden): the title says what happened.",
    "Processing: role=\"status\" on at-result and an at-spinner (aria-hidden) in the icon slot."
  ],
  "elements": ["icon", "code", "title", "text", "actions", "extra"],
  "modifiers": ["success", "danger", "warning", "info"],
  "states": [
    { "id": "custom", "attr": "role", "values": ["status"], "meaning": "Processing: no colour modifier, an at-spinner--lg in at-result__icon, role=\"status\" on at-result" }
  ],
  "aria": [],
  "parents": [],
  "mistakes": [
    { "bad": "<section class=\"at-result at-result--success\"><h1 class=\"at-result__title\">Thành công</h1></section>", "good": "<section class=\"at-result at-result--success\"><h1 class=\"at-result__title\">Đã gửi duyệt chiến dịch</h1><div class=\"at-result__actions\"><a class=\"at-btn at-btn--filled\" href=\"/campaigns\">Về danh sách chiến dịch</a></div></section>", "why": "A result says what happened and always offers the next step (AT-RESULT-01)." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html" },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html" },
    { "id": "in-card", "title": { "vi": "Trong card", "en": "In a card" }, "file": "in-card.html" },
    { "id": "http-errors", "title": { "vi": "Lỗi HTTP", "en": "HTTP errors" }, "file": "http-errors.html" },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true }
  ]
});
