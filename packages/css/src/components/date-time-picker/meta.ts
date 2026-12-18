import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "date-time-picker",
  "title": {
    "vi": "Chọn ngày giờ",
    "en": "Date time picker"
  },
  "summary": {
    "vi": "Ô ngày giờ dd/mm/yyyy hh:mm có lịch và ô giờ; gửi yyyy-mm-ddTHH:mm.",
    "en": "dd/mm/yyyy hh:mm field with a calendar and time input; submits yyyy-mm-ddTHH:mm."
  },
  "use": {
    "vi": [
      "Lịch phát, thời điểm bắt đầu chiến dịch"
    ],
    "en": [
      "Schedules, campaign start time"
    ]
  },
  "avoid": {
    "vi": [
      "Chỉ cần ngày (dùng date picker)"
    ],
    "en": [
      "Date only (use date picker)"
    ]
  },
  "root": "at-datetimepicker",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Chọn ngày kèm giờ trong một ô cho lịch phát; ở Ant đây là DatePicker showTime.", "en": "Date and time in one field for broadcast schedules; in Ant it is DatePicker with showTime." } },
  "mantine": "dates/date-time-picker",
  "group": "input",
  "noJs": "<input type=\"datetime-local\"> with the browser's own picker; the value is ISO yyyy-mm-ddTHH:mm. Read-only blocks the popup only with @adtrue/js; the native input stays read-only without it.",
  "a11y": [
    "With JS: calendar grid role=grid plus a labelled time input; Esc closes.",
    "The form still submits ISO through a hidden input."
  ],
  "elements": [
    "input",
    "toggle",
    "popover",
    "footer",
    "time",
    "done"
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
  "behavior": "datetimepicker",
  "aria": [
    {
      "selector": ".at-datetimepicker__input",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "date-time input needs a label"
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
