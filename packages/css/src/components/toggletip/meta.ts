import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "toggletip",
  "group": "overlay",
  "title": { "vi": "Toggletip", "en": "Toggletip" },
  "summary": { "vi": "Giải thích ngắn cạnh nhãn, mở bằng cách bấm icon ⓘ; chứa được link.", "en": "A short explanation next to a label, opened by clicking an ⓘ; may hold a link." },
  "use": {
    "vi": ["Giải thích một chỉ số hoặc một trường (Lượt phát, Độ phủ)", "Giải thích có kèm link \"Xem cách tính\""],
    "en": ["Explaining a metric or a field (plays, reach)", "An explanation with a \"see how it is counted\" link"]
  },
  "avoid": {
    "vi": ["Tên của một icon-button (dùng tooltip)", "Nội dung dài hoặc có form (dùng popover)", "Thông tin bắt buộc phải đọc mới làm được (đặt thẳng trên trang)"],
    "en": ["The name of an icon button (use tooltip)", "Long content or a form (use popover)", "Information needed to complete the task (put it on the page)"]
  },
  "root": "at-toggletip",
  "refs": { "carbon": "Toggletip", "ant": "—" },
  "behavior": "toggletip",
  "noJs": "<details>/<summary> opens and closes it in place.",
  "a11y": [
    "The trigger is a <summary> with an aria-label naming what it explains (\"Giải thích Lượt phát\"); the hit area is at least 24×24px.",
    "Enter / Space opens, Tab moves into the content, Esc closes and returns focus to the ⓘ, a click outside closes.",
    "The content has role=\"note\"."
  ],
  "elements": ["trigger", "content"],
  "modifiers": ["end"],
  "states": [],
  "aria": [
    { "selector": ".at-toggletip__trigger", "requires": ["aria-label|aria-labelledby"], "message": "The ⓘ trigger needs a name saying what it explains." },
    { "selector": ".at-toggletip__content", "requires": ["role"], "message": "The toggletip content needs role=\"note\"." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<span class=\"at-tooltip\">ⓘ<span class=\"at-tooltip__content\">Xem <a href=\"/doc\">cách tính</a></span></span>", "good": "<details class=\"at-toggletip\" data-at-toggletip><summary class=\"at-toggletip__trigger\" aria-label=\"Giải thích Lượt phát\">…</summary><div class=\"at-toggletip__content\" role=\"note\">… <a class=\"at-link\" href=\"/doc\">Xem cách tính</a></div></details>", "why": "A hover tooltip disappears before the link can be reached and does not open by touch." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
