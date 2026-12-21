import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "popconfirm",
  "group": "overlay",
  "title": { "vi": "Popconfirm", "en": "Popconfirm" },
  "summary": { "vi": "Xác nhận nhỏ ngay tại nút, cho hành động lấy lại được.", "en": "A small confirmation right at the button, for a reversible action." },
  "use": {
    "vi": ["Gỡ video khỏi playlist, huỷ một khung giờ phát", "Hành động lấy lại được nhưng bấm nhầm thì phiền"],
    "en": ["Removing a video from a playlist, cancelling one time slot", "A reversible action that is annoying to trigger by mistake"]
  },
  "avoid": {
    "vi": ["Hành động không lấy lại được hoặc ảnh hưởng nhiều mục: xoá chiến dịch, xoá hàng loạt (dùng confirm)", "Hành động không cần hỏi: làm luôn rồi hiện toast có \"Hoàn tác\""],
    "en": ["Irreversible or bulk actions: deleting a campaign, bulk delete (use confirm)", "Actions that need no question: do it and show a toast with \"Undo\""]
  },
  "root": "at-popconfirm",
  "refs": { "ant": "Popconfirm", "carbon": "—" },
  "behavior": "popconfirm",
  "noJs": "<details>/<summary> opens it; the actions are a form that posts; Cancel (data-at-js-only) stays hidden and clicking the trigger again closes it.",
  "a11y": [
    "The content is role=\"dialog\" labelled by its title (aria-labelledby).",
    "Opening moves focus to Cancel so a stray Enter does not confirm; Cancel and Esc close and return focus to the trigger.",
    "A dangerous confirmation is a filled danger button, like confirm.",
    "When the action fails the popconfirm stays open and the reason shows in at-popconfirm__error with role=\"alert\", so it is announced; Cancel still closes it."
  ],
  "elements": ["trigger", "content", "title", "text", "error", "actions"],
  "modifiers": ["end"],
  "states": [
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "On the confirm button while the action runs; the popconfirm stays open until it ends" }
  ],
  "aria": [
    { "selector": ".at-popconfirm__content", "requires": ["role", "aria-labelledby"], "message": "The popconfirm content needs role=\"dialog\" and aria-labelledby pointing at its title." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<details class=\"at-popconfirm\" data-at-popconfirm><summary class=\"at-popconfirm__trigger at-btn\">Xoá chiến dịch</summary>…</details>", "good": "<button class=\"at-btn at-btn--danger\" type=\"button\" data-at-dialog-open=\"del\">Xoá chiến dịch</button> + at-confirm", "why": "Deleting a campaign cannot be undone: it needs the full confirm dialog, not a small popconfirm." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html", "interactive": true },
    { "id": "error", "title": { "vi": "Lỗi khi xác nhận", "en": "Error on confirm" }, "file": "error.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
