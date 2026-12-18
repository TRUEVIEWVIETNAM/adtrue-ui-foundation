import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "month-picker",
  "title": {
    "vi": "Chọn tháng",
    "en": "Month picker"
  },
  "summary": {
    "vi": "Ô tháng mm/yyyy có lưới 12 tháng; gửi yyyy-mm.",
    "en": "mm/yyyy field with a 12-month grid; submits yyyy-mm."
  },
  "use": {
    "vi": [
      "Báo cáo theo tháng, kỳ đối soát"
    ],
    "en": [
      "Monthly reports, billing periods"
    ]
  },
  "avoid": {
    "vi": [
      "Cần ngày cụ thể (dùng date picker)"
    ],
    "en": [
      "A specific day (use date picker)"
    ]
  },
  "root": "at-monthpicker",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Chọn tháng cho báo cáo; ở Ant đây là DatePicker picker month.", "en": "Picks a month for reports; in Ant it is DatePicker with picker month." } },
  "mantine": "dates/month-picker-input",
  "group": "input",
  "noJs": "<input type=\"month\"> where supported; the value is yyyy-mm. Read-only blocks the popup only with @adtrue/js; the native input stays read-only without it.",
  "a11y": [
    "With JS: months are buttons with aria-pressed; year buttons move the grid; Esc closes.",
    "The form still submits yyyy-mm through a hidden input."
  ],
  "elements": [
    "input",
    "toggle",
    "popover",
    "panel",
    "head",
    "year",
    "months",
    "month"
  ],
  "behavior": "monthpicker",
  "aria": [
    {
      "selector": ".at-monthpicker__input",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "month input needs a label"
    }
  ],
  "modifiers": [],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be used; the field looks like a disabled at-input" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: aria-invalid and aria-describedby on the field; the message sits in at-field__error" },
    { "id": "readonly", "attr": "readonly", "meaning": "Read-only: readable and copyable, still submitted; interactive parts hidden" }
  ],
  "parents": [],
  "mistakes": [],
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
        "vi": "Trạng thái",
        "en": "States"
      },
      "file": "states.html"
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
