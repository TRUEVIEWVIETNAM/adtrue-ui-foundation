import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "text",
  "group": "data",
  "title": { "vi": "Text", "en": "Text" },
  "summary": { "vi": "Chữ ngắn có cắt \"…\", kẹp số dòng, tông màu hoặc nút copy.", "en": "Short text that is cut with \"…\", clamped to lines, toned or copied." },
  "use": {
    "vi": ["Tên chiến dịch, tên màn hình trong ô bảng (cắt một dòng)", "Mô tả ngắn kẹp 2–3 dòng", "Mã, stream key, URL có nút copy", "Chữ phụ, chữ báo thành công / lỗi / cảnh báo ngắn"],
    "en": ["Campaign or screen names in a table cell (one line, cut)", "A short description clamped to 2–3 lines", "Codes, stream keys, URLs with a copy button", "Secondary text, short success / error / warning text"]
  },
  "avoid": {
    "vi": ["Đoạn văn dài (dùng prose)", "Nội dung cần mở rộng / thu gọn (dùng spoiler)", "Số liệu và mã bị cắt: không bao giờ cắt, dùng at-text--mono và nút copy", "Thông báo cần hành động (dùng alert)"],
    "en": ["Long running text (use prose)", "Content to expand / collapse (use spoiler)", "Cutting numbers or codes: never; use at-text--mono and a copy button", "Messages that need an action (use alert)"]
  },
  "root": "at-text",
  "mantine": "core/text",
  "refs": { "ant": "Typography.Text", "carbon": "—", "polaris": "Text" },
  "behavior": "text",
  "noJs": "Cutting and clamping are CSS. Without JS there is no title with the full text and the copy button stays hidden (data-at-js-only).",
  "a11y": [
    "CSS only hides the cut part: screen readers read the whole text.",
    "data-at-text sets title to the full text while the text is cut, for mouse users; an author title is kept.",
    "The copy button has an aria-label naming the field (\"Chép stream key\") and says \"Đã chép\" through role=status."
  ],
  "elements": ["wrap", "copy"],
  "freeElements": ["wrap", "copy"],
  "modifiers": ["truncate", "clamp", "mono", "dimmed", "danger", "success", "warning", "xs", "sm", "lg"],
  "states": [],
  "aria": [],
  "parents": [],
  "mistakes": [
    { "bad": "<span class=\"at-text at-text--truncate\">live_8f3a2c91d7e04b6a9c1e5f20a7b3d4c8</span>", "good": "<span class=\"at-text__wrap\"><span class=\"at-text at-text--mono\" id=\"key\">live_8f3a…</span><button class=\"at-icon-btn at-icon-btn--sm at-text__copy\" type=\"button\" aria-label=\"Chép stream key\" data-at-copy=\"key\" data-at-js-only hidden>…</button></span>", "why": "A cut key cannot be read or copied by hand; codes are never cut." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html" },
    { "id": "copy", "title": { "vi": "Có nút copy", "en": "With a copy button" }, "file": "copy.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html" },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
