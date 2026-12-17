import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "inline-loading",
  "group": "feedback",
  "title": { "vi": "Inline loading", "en": "Inline loading" },
  "summary": { "vi": "Tiến trình của một thao tác nhỏ, ngay cạnh chỗ thao tác: đang lưu, đã lưu, lỗi.", "en": "The progress of one small action, right next to it: saving, saved, failed." },
  "use": {
    "vi": ["\"Đang lưu… → Đã lưu\" cạnh nút Lưu hoặc ô bật tắt", "Trạng thái của một dòng bảng vừa sửa", "Trạng thái tự lưu cạnh tiêu đề trình soạn"],
    "en": ["\"Saving… → Saved\" next to a Save button or a switch", "The state of a table row just edited", "Autosave state next to an editor title"]
  },
  "avoid": {
    "vi": ["Cả vùng đang tải (dùng skeleton hoặc loading-overlay)", "Thông báo cần đọc lại sau (dùng toast hoặc alert)", "Nút đang bận (dùng aria-busy trên at-btn)"],
    "en": ["A whole area loading (use skeleton or loading-overlay)", "A message to read later (use toast or alert)", "A busy button (use aria-busy on at-btn)"]
  },
  "root": "at-inline-loading",
  "refs": { "carbon": "Inline loading", "ant": "—" },
  "noJs": "Static: the server renders the state; scripts change data-state, the indicator and the text.",
  "a11y": [
    "role=\"status\" announces each new text politely.",
    "The indicator is decorative (aria-hidden); the text carries the meaning, not the colour.",
    "Keep \"Đã lưu\" for about 2 seconds, then clear the text or show the save time (ui-patterns/saving)."
  ],
  "elements": ["indicator", "text"],
  "modifiers": [],
  "states": [
    { "id": "custom", "attr": "data-state", "values": ["loading", "success", "error"], "meaning": "loading: at-spinner--sm indicator, muted text; success: check icon, success text; error: alert-circle icon, danger text" }
  ],
  "aria": [
    { "selector": ".at-inline-loading", "requires": ["role"], "message": "Inline loading needs role=\"status\" so the change is announced." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<span class=\"at-inline-loading\" data-state=\"success\" style=\"color: green\">✓</span>", "good": "<span class=\"at-inline-loading\" role=\"status\" data-state=\"success\"><svg class=\"at-icon at-inline-loading__indicator\" …></svg><span class=\"at-inline-loading__text\">Đã lưu</span></span>", "why": "A tick without text and role=status says nothing to screen readers." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html" },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html" },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true }
  ]
});
