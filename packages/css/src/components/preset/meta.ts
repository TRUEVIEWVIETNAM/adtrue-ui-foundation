import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "preset",
  "title": {
    "vi": "Chọn nhanh",
    "en": "Preset"
  },
  "summary": {
    "vi": "Hàng nút điền sẵn giá trị hay dùng cho một hoặc vài ô của form (7 ngày tới, Sáng, T2–T6).",
    "en": "A row of buttons that fill one or more form fields with a common value (\"7 ngày tới\", \"Sáng\", \"T2–T6\")."
  },
  "use": {
    "vi": [
      "Điền sẵn giá trị hay dùng cho một ô hoặc cặp ô của form (khoảng ngày, khung giờ, thứ)",
      "2–6 giá trị quen thuộc mà người dùng vẫn sửa được sau khi bấm"
    ],
    "en": [
      "Filling one or two form fields with a common value (a date range, a time slot, weekdays)",
      "2–6 familiar values that people can still edit after the click"
    ]
  },
  "avoid": {
    "vi": [
      "Đổi khoảng hoặc kiểu xem của trang (dùng segmented)",
      "Lọc danh sách (dùng quick-filter)",
      "Một giá trị được lưu như một lựa chọn (dùng radio, chip)"
    ],
    "en": [
      "Changing the range or view of a page (use segmented)",
      "Filtering a list (use quick-filter)",
      "A value that is saved as a choice (use radio, chip)"
    ]
  },
  "root": "at-preset",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Hàng giá trị điền sẵn cho ô của form (khoảng ngày, khung giờ, thứ); preset của Ant nằm trong ô chọn ngày.", "en": "A row of ready values for form fields (date ranges, time slots, weekdays); Ant's presets live inside the date picker." } },
  "group": "input",
  "behavior": "preset",
  "noJs": "Hidden without JS (data-at-js-only hidden): the buttons need a script to fill the fields, and the fields are still typed by hand. With @adtrue/js a click sets every field named in data-at-preset-values (through the picker when the field belongs to one), fires input and change on it, keeps focus on the button and emits at:apply { values }; aria-pressed follows whether the fields still hold the button's values.",
  "a11y": [
    "role=\"group\" named by the label (aria-labelledby); every item is a real <button type=\"button\"> with aria-pressed, never a tab.",
    "The hint is part of the button's name (\"Tháng sau 01/01 – 31/01\"): write ranges with an en dash, not an arrow, which screen readers read as \"right arrow\".",
    "A disabled item says why in its hint (title is not shown on phones and many screen readers skip it).",
    "Items are 36px high (32px with --sm, 52px as tiles), 44px on phones; the matching item has a tick, not colour alone."
  ],
  "elements": [
    "label",
    "list",
    "item",
    "body",
    "hint",
    "check"
  ],
  "aria": [
    {
      "selector": ".at-preset",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "a preset group needs a name (aria-labelledby on its label)"
    },
    {
      "selector": "button.at-preset__item",
      "requires": [
        "aria-pressed"
      ],
      "message": "a preset button needs aria-pressed"
    }
  ],
  "modifiers": [
    "sm",
    "tiles",
    "inline"
  ],
  "stateExemptions": [{ "id": "readonly", "reason": {"vi": "Nút điền sẵn không mang giá trị riêng; ô được điền mới chỉ đọc.", "en": "Preset buttons hold no value of their own; the filled field is the one that is read-only."} },{ "id": "invalid", "reason": {"vi": "Nút điền sẵn không mang giá trị riêng; ô được điền mới báo lỗi.", "en": "Preset buttons hold no value of their own; the filled field shows the error."} }],
  "states": [
    {
      "id": "selected", "attr": "aria-pressed",
      "values": [
        "true",
        "false"
      ],
      "meaning": "The fields hold this button's values (set by @adtrue/js)"
    },
    {
      "id": "disabled", "attr": "disabled",
      "values": [
        ""
      ],
      "meaning": "Not available; the hint says why"
    }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "at-tabs--pills or at-btn--subtle as fill buttons above a date field",
      "good": "<div class=\"at-preset\" role=\"group\" aria-labelledby=\"…\" data-at-preset> with button.at-preset__item and data-at-preset-values",
      "why": "Pills and subtle buttons read as plain grey text, cannot show which value the fields hold, and a screen reader calls a pill a tab."
    },
    {
      "bad": "A hint with an arrow (15/12 → 21/12)",
      "good": "An en dash (15/12 – 21/12)",
      "why": "The hint is part of the button's name; screen readers read the arrow as \"right arrow\"."
    }
  ],
  "examples": [
    {
      "id": "basic",
      "title": {
        "vi": "Khoảng ngày",
        "en": "Date range"
      },
      "file": "basic.html",
      "interactive": true
    },
    {
      "id": "states",
      "title": {
        "vi": "Bị khoá, cỡ nhỏ",
        "en": "Disabled, small"
      },
      "file": "states.html",
      "interactive": true
    },
    {
      "id": "tiles",
      "title": {
        "vi": "Ô khung giờ",
        "en": "Time slot tiles"
      },
      "file": "tiles.html",
      "interactive": true
    },
    {
      "id": "inline",
      "title": {
        "vi": "Nhãn cùng hàng",
        "en": "Inline label"
      },
      "file": "inline.html",
      "interactive": true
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
