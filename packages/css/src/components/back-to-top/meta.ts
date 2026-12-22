import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "back-to-top",
  "group": "navigation",
  "title": { "vi": "Back to top", "en": "Back to top" },
  "summary": { "vi": "Nút tròn ở góc dưới phải, hiện khi đã cuộn quá hai màn hình, đưa người dùng về đầu trang.", "en": "A round button bottom right that shows past two screens of scrolling and takes people back to the top." },
  "use": {
    "vi": ["Trang dài hơn ba màn hình: báo cáo, cài đặt, nhật ký", "Trang dài trên điện thoại, nơi không có phím Home"],
    "en": ["Pages longer than three screens: reports, settings, logs", "Long pages on phones, where there is no Home key"]
  },
  "avoid": {
    "vi": ["Trang ngắn hơn hai màn hình", "Bên trong dialog, drawer hay vùng cuộn riêng", "Nút thao tác nổi khác (FloatButton): nút nổi duy nhất là at-chat__launcher của trợ lý, mỗi trang một nút; Back to top tự đứng trên nút đó"],
    "en": ["Pages shorter than two screens", "Inside a dialog, a drawer or its own scroll area", "Other floating action buttons (FloatButton): the only floating button is the assistant's at-chat__launcher, one per page; back-to-top stands above it by itself"]
  },
  "root": "at-back-to-top",
  "refs": { "ant": "FloatButton.BackTop", "carbon": "—", "mantine": "—" },
  "behavior": "back-to-top",
  "noJs": "With data-at-back-to-top the button needs JS (data-at-js-only) and stays hidden; people still have the Home key. Without that attribute it always shows.",
  "a11y": [
    "A link to #top named by aria-label (\"Lên đầu trang\"); the target is the page's first heading with tabindex=\"-1\", which gets focus after the jump so keyboard and screen reader users start from the top.",
    "44px target; the scroll is smooth except with prefers-reduced-motion.",
    "Hidden buttons are visibility: hidden, so they are not in the tab order."
  ],
  "elements": [],
  "modifiers": [],
  "states": [
    { "id": "custom", "attr": "data-state", "values": ["visible"], "meaning": "Shown (set by JS past two screens of scrolling; set it in markup to show it always)" }
  ],
  "aria": [
    { "selector": ".at-back-to-top", "requires": ["aria-label"], "message": "Back to top is an icon link: name it with aria-label (\"Lên đầu trang\")." }
  ],
  "stateExemptions": [{ "id": "selected", "reason": {"vi": "Chỉ có một đích là đầu trang; không có mục nào được chọn.", "en": "Its only target is the top of the page; nothing is ever selected."} }, { "id": "disabled", "reason": {"vi": "Khi chưa cần thì nút ẩn hẳn, không bao giờ hiện ở dạng khoá.", "en": "When it is not needed it hides; it is never shown locked."} }],
  "parents": [],
  "mistakes": [
    { "bad": "<a class=\"at-back-to-top\" href=\"#\">↑</a>", "good": "<a class=\"at-back-to-top\" href=\"#top\" data-at-back-to-top data-at-js-only hidden aria-label=\"Lên đầu trang\">…</a>", "why": "href=\"#\" scrolls but leaves focus at the bottom, and without a name screen readers say only \"link\"." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html" },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true }
  ]
});
