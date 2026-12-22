import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "form-actions",
  "title": {
    "vi": "Hàng nút của form",
    "en": "Form actions"
  },
  "summary": {
    "vi": "Hàng nút kết thúc form, căn phải; biến thể dính đáy cho form dài.",
    "en": "The row of buttons that ends a form, aligned to the end; a sticky variant for long forms."
  },
  "use": {
    "vi": [
      "Nút Lưu / Huỷ cuối form",
      "Form dài trên điện thoại (tạo lịch, duyệt lịch): dùng at-form-actions--sticky để nút Lưu luôn trong tầm tay",
      "Form dài gồm nhiều at-card trên nền trang (cài đặt, cấu hình hệ thống): thêm at-form-actions--card để thanh nút trông như một thẻ"
    ],
    "en": [
      "Save / Cancel at the end of a form",
      "Long forms on phones (create or approve a schedule): at-form-actions--sticky keeps Save in reach",
      "A long form made of several at-cards on the page background (settings, system configuration): add at-form-actions--card so the bar looks like one of the cards"
    ]
  },
  "avoid": {
    "vi": [
      "Nút trong card hoặc hộp thoại (dùng at-card__footer, at-dialog__footer; ở đó không dùng at-form-actions--card vì đã có khung)"
    ],
    "en": [
      "Buttons of a card or dialog (use at-card__footer, at-dialog__footer; never at-form-actions--card there, they already have a frame)"
    ]
  },
  "root": "at-form-actions",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Hàng nút kết thúc form, có bản dính đáy cho form dài; Ant và Carbon để việc này cho ứng dụng.", "en": "The row of buttons ending a form, sticky for long forms; Ant and Carbon leave it to the app." } },
  "group": "input",
  "noJs": "Fully static.",
  "a11y": [
    "Put the primary action last, so it is the last stop in the tab order and sits at the end of the row."
  ],
  "elements": [],
  "aria": [],
  "modifiers": [
    "sticky",
    "card"
  ],
  "stateExemptions": [{ "id": "disabled", "reason": {"vi": "Chỉ là hàng nút cuối form; trạng thái nằm trên từng nút.", "en": "Only the button row that ends a form; states live on each button."} },{ "id": "readonly", "reason": {"vi": "Chỉ là hàng nút cuối form; trạng thái nằm trên từng nút.", "en": "Only the button row that ends a form; states live on each button."} },{ "id": "invalid", "reason": {"vi": "Chỉ là hàng nút cuối form; trạng thái nằm trên từng nút.", "en": "Only the button row that ends a form; states live on each button."} }],
  "states": [],
  "parents": [],
  "mistakes": [
    {
      "bad": "A product sticky footer (position: fixed) for the form buttons",
      "good": "<div class=\"at-form-actions at-form-actions--sticky\"> as the last child of the form",
      "why": "Sticky stays inside the form and its scroll area (also at-shell--fit), never covers the next content and needs no padding hack."
    }
  ],
  "examples": [
    {
      "id": "basic",
      "title": {
        "vi": "Cơ bản",
        "en": "Basic"
      },
      "file": "basic.html"
    },
    {
      "id": "states",
      "title": {
        "vi": "Dính đáy trong form dài",
        "en": "Sticky in a long form"
      },
      "file": "states.html"
    },
    {
      "id": "cards",
      "title": {
        "vi": "Form dài nhiều thẻ",
        "en": "Long form of cards"
      },
      "file": "cards.html"
    },
    {
      "id": "longtext",
      "title": {
        "vi": "Chữ dài",
        "en": "Long text"
      },
      "file": "longtext.html",
      "longText": true
    }
  ]
});
