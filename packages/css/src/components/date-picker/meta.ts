import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "date-picker",
  "group": "input",
  "title": {
    "vi": "Chọn ngày",
    "en": "Date picker"
  },
  "summary": {
    "vi": "Ô nhập ngày dd/mm/yyyy kèm lịch nổi; tuần bắt đầu thứ Hai.",
    "en": "dd/mm/yyyy date input with a calendar popup; weeks start on Monday."
  },
  "use": {
    "vi": [
      "Một ngày cụ thể"
    ],
    "en": [
      "A single date"
    ]
  },
  "avoid": {
    "vi": [
      "Khoảng ngày (dùng date-range-picker)",
      "Xem chiến dịch theo tháng (dùng event-calendar)"
    ],
    "en": [
      "A date range (use date-range-picker)",
      "Seeing campaigns across a month (use event-calendar)"
    ]
  },
  "root": "at-datepicker",
  "refs": { "ant": "DatePicker", "carbon": "Date picker" },
  "mantine": "dates/date-picker-input",
  "a11y": [
    "With JS: calendar grid role=grid; Arrow keys move days, PageUp/PageDown months, Enter selects, Esc closes.",
    "The form still submits ISO yyyy-mm-dd through a hidden input."
  ],
  "elements": [
    "input",
    "toggle",
    "popover"
  ],
  "extraClasses": [
    "at-calendar",
    "at-calendar__header",
    "at-calendar__title",
    "at-calendar__nav",
    "at-calendar__grid",
    "at-calendar__weekday",
    "at-calendar__day"
  ],
  "aria": [
    {
      "selector": ".at-datepicker__input",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "date input needs a label"
    }
  ],
  "behavior": "datepicker",
  "noJs": "<input type=\"date\"> with the browser's own picker; the value is ISO yyyy-mm-dd. Read-only blocks the popup only with @adtrue/js; the native input stays read-only without it.",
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
