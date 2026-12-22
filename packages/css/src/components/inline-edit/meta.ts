import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "inline-edit",
  "group": "input",
  "title": { "vi": "Inline edit", "en": "Inline edit" },
  "summary": { "vi": "Sửa tại chỗ một giá trị chữ ngắn (tên playlist, tên màn hình) bằng bút chì, Lưu và Huỷ.", "en": "Edit one short text value in place (a playlist or screen name) with a pencil, Save and Cancel." },
  "use": {
    "vi": ["Đổi tên playlist, màn hình hay nhóm ngay trong danh sách hoặc trang chi tiết", "Ghi chú một dòng mà việc đổi không ảnh hưởng gì ngoài chính bản ghi đó"],
    "en": ["Renaming a playlist, screen or group right in a list or detail page", "A one-line note whose change affects nothing but the record itself"]
  },
  "avoid": {
    "vi": ["Nhiều ô hoặc giá trị cần kiểm tra phức tạp như ngày giờ, ngân sách (dùng form-field trong một form đầy đủ)", "Thay đổi lan ra nơi khác, như đổi lịch của chiến dịch đang chạy (dùng form có câu nói rõ ảnh hưởng)", "Đặt trong một <form> khác (form lồng nhau là HTML sai)"],
    "en": ["Several fields or values needing complex checks such as dates or budgets (use form-field in a full form)", "Changes that spread elsewhere, such as the schedule of a running campaign (use a form that says what changes)", "Inside another <form> (nested forms are invalid HTML)"]
  },
  "root": "at-inline-edit",
  "refs": { "ant": "Typography (editable)", "carbon": "—" },
  "behavior": "inline-edit",
  "noJs": "The pencil is a link to the edit page; the form stays hidden (data-at-js-only).",
  "a11y": [
    "The pencil is named with the field and the value (\"Sửa Tên playlist: Khuyến mãi Tết\"); the input is named with the field.",
    "Opening moves focus into the input with the text selected; Enter saves, Esc or Cancel restores the old value and returns focus to the pencil.",
    "A polite live region says \"Đã lưu\" after a save (\"Saved\" when the nearest lang is not Vietnamese; data-at-saved-text sets another text, e.g. for a Japanese page); an error sets aria-invalid, is linked with aria-describedby and is role=\"alert\", so it is read when it appears."
  ],
  "elements": ["value", "edit", "form", "error"],
  "modifiers": [],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "The pencil is a disabled button: the value cannot be changed now" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "On the input, with at-inline-edit__error linked by aria-describedby; the form stays open" },
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "On the Save button while the value is being saved" },
    { "id": "custom", "attr": "data-state", "values": ["editing"], "meaning": "Set by the behavior while the form is shown" }
  ],
  "stateExemptions": [
    { "id": "readonly", "reason": { "vi": "Giá trị chỉ xem thì render chữ trơn, không có bút chì; không cần thuộc tính nào.", "en": "A read-only value is plain text with no pencil; it needs no attribute." } }
  ],
  "aria": [
    { "selector": ".at-inline-edit__edit", "requires": ["aria-label|aria-labelledby"], "message": "The pencil needs a name with the field and the value, e.g. \"Sửa Tên playlist: Khuyến mãi Tết\"." },
    { "selector": ".at-inline-edit__form .at-input", "requires": ["aria-label|aria-labelledby"], "message": "The inline edit input needs a name (the field), e.g. aria-label=\"Tên playlist\"." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<form method=\"post\" action=\"/playlists/12\">… <div class=\"at-inline-edit\" data-at-inline-edit>…<form class=\"at-inline-edit__form\">…</form></div> …</form>", "good": "<div class=\"at-inline-edit\" data-at-inline-edit>…</div> outside the page form", "why": "Nested forms are invalid HTML: Save would submit the outer form." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html", "interactive": true },
    { "id": "in-table", "title": { "vi": "Trong bảng", "en": "In a table" }, "file": "in-table.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
