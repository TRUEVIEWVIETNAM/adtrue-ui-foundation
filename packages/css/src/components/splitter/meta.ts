import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "splitter",
  "group": "layout",
  "title": { "vi": "Splitter", "en": "Splitter" },
  "summary": { "vi": "Hai vùng cạnh nhau (hoặc trên dưới) mà người dùng kéo để đổi tỉ lệ.", "en": "Two panes side by side (or stacked) that people drag to resize." },
  "use": {
    "vi": ["Danh sách playlist bên trái, nội dung playlist bên phải", "Lịch phát bên trên, xem trước bên dưới"],
    "en": ["A playlist list on the left, its content on the right", "A schedule on top, a preview below"]
  },
  "avoid": {
    "vi": ["Bố cục cố định không cần kéo (dùng grid hoặc stack)", "Vùng phụ chỉ mở khi cần, bên cạnh trang (dùng right panel của app-shell)", "Thanh điều hướng (dùng sidebar)"],
    "en": ["A fixed layout nobody needs to resize (use grid or stack)", "A side area opened on demand next to the page (use the app-shell right panel)", "Navigation (use sidebar)"]
  },
  "root": "at-splitter",
  "refs": { "ant": "Splitter", "carbon": "—", "mantine": "—" },
  "behavior": "splitter",
  "noJs": "The panes keep their start ratio (--at-splitter-start) and the handle (data-at-js-only) stays hidden.",
  "a11y": [
    "The handle is a focusable role=\"separator\" (APG window splitter) named after the pane it resizes, with aria-controls on that pane; aria-valuenow is the first pane's size in percent.",
    "← → (↑ ↓ when vertical) change the size by 5%; Home and End go to the smallest and largest size; Enter collapses the first pane and restores it.",
    "Each pane keeps at least --at-splitter-min (240px; 120px tall when vertical); narrower than 640px, side-by-side panes stack and the handle hides."
  ],
  "elements": ["pane", "handle"],
  "modifiers": ["vertical"],
  "states": [
    { "id": "disabled", "attr": "aria-disabled", "values": ["true"], "meaning": "On the handle: the ratio is fixed, the handle still shows" },
    { "id": "custom", "attr": "data-state", "values": ["collapsed"], "meaning": "On the root while the first pane is collapsed (set by JS)" }
  ],
  "aria": [
    { "selector": ".at-splitter__handle", "requires": ["aria-label|aria-labelledby", "aria-controls"], "message": "A splitter handle needs a name (\"Đổi độ rộng danh sách playlist\") and aria-controls on the pane it resizes." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<div style=\"display:flex\"><div style=\"width:40%\">…</div><div>…</div></div>", "good": "<div class=\"at-splitter\" data-at-splitter style=\"--at-splitter-start: 40%\">…</div>", "why": "A hand-made split cannot be resized, does not stack on phones and has no keyboard handle." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "vertical", "title": { "vi": "Trên dưới", "en": "Vertical" }, "file": "vertical.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
