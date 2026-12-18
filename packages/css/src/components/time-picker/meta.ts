import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "time-picker",
  "group": "input",
  "title": {
    "vi": "Chọn giờ",
    "en": "Time picker"
  },
  "summary": {
    "vi": "Ô nhập HH:mm kèm danh sách giờ theo bước (mặc định 15 phút).",
    "en": "HH:mm input with a stepped list (15 minutes by default)."
  },
  "use": {
    "vi": [
      "Giờ phát, giờ bắt đầu"
    ],
    "en": [
      "Playback or start times"
    ]
  },
  "avoid": {
    "vi": [
      "Thời lượng (dùng input số)"
    ],
    "en": [
      "Durations (use a number input)"
    ]
  },
  "root": "at-timepicker",
  "refs": { "ant": "TimePicker", "carbon": "Time picker" },
  "mantine": "dates/time-picker",
  "a11y": [
    "With JS: role=combobox with a listbox of times; data-step sets minutes.",
    "Always 24-hour: the behavior turns <input type=time> into a text input, because type=time follows the OS clock format (AM/PM on some machines). data-seconds gives HH:mm:ss; typed times are padded on blur (8:5 → 08:05)."
  ],
  "elements": [
    "input",
    "listbox",
    "option"
  ],
  "aria": [
    {
      "selector": ".at-timepicker__input",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "time input needs a label"
    }
  ],
  "behavior": "timepicker",
  "noJs": "<input type=\"time\">. Read-only blocks the popup only with @adtrue/js; the native input stays read-only without it.",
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
