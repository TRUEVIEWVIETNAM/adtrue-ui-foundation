import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "link",
  "group": "navigation",
  "title": { "vi": "Link", "en": "Link" },
  "summary": { "vi": "Link đứng riêng ngoài đoạn văn: xem thêm, tải file, mở trang ngoài.", "en": "A standalone link outside running text: see more, download, open an outside page." },
  "use": {
    "vi": ["Xem tất cả, tải mẫu, link trong ô bảng hoặc dòng meta", "Link nằm giữa câu (at-link--inline)", "Mở trang ngoài trong tab mới"],
    "en": ["See all, download a template, a link in a table cell or a meta line", "A link inside a sentence (at-link--inline)", "Opening an outside page in a new tab"]
  },
  "avoid": {
    "vi": ["Hành động không đổi trang (dùng button với at-btn--subtle)", "Link trong đoạn văn dài (at-prose đã có kiểu link)", "Mục điều hướng đang chọn (dùng tabs, section-nav, sidebar)"],
    "en": ["An action that does not change page (use button with at-btn--subtle)", "Links in long running text (at-prose styles them)", "The selected item of a navigation (use tabs, section-nav, sidebar)"]
  },
  "root": "at-link",
  "mantine": "core/anchor",
  "refs": { "carbon": "Link", "ant": "Typography.Link", "polaris": "Link" },
  "noJs": "Fully static.",
  "a11y": [
    "A disabled link has no href and aria-disabled=\"true\"; give it tabindex=\"0\" only when the reason must be reachable.",
    "A link that opens a new tab says so: target=\"_blank\", rel=\"noopener\", the external-link icon and a visually hidden \"(mở tab mới)\" (AT-LINK-01).",
    "A link inside a sentence is underlined (at-link--inline) so it does not rely on colour alone."
  ],
  "elements": ["icon"],
  "modifiers": ["inline", "dimmed"],
  "states": [
    { "id": "disabled", "attr": "aria-disabled", "values": ["true"], "meaning": "Not available: no href, subtle text, not-allowed cursor" }
  ],
  "stateExemptions": [
    { "id": "selected", "reason": { "vi": "Link đứng riêng không có trạng thái đang chọn; mục đang chọn thuộc tabs, section-nav, sidebar.", "en": "A standalone link has no selected state; the selected item belongs to tabs, section-nav, sidebar." } }
  ],
  "aria": [
    { "selector": ".at-link[aria-disabled=\"true\"]", "requires": [], "forbids": ["href"], "message": "A disabled link must not have href: it would still navigate." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<a class=\"at-link\" href=\"/report\" aria-disabled=\"true\">Xuất báo cáo</a>", "good": "<a class=\"at-link\" aria-disabled=\"true\" tabindex=\"0\">Xuất báo cáo</a>", "why": "With href the link still opens on click and Enter." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html" },
    { "id": "external", "title": { "vi": "Mở tab mới", "en": "Opens a new tab" }, "file": "external.html" },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html" },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true }
  ]
});
