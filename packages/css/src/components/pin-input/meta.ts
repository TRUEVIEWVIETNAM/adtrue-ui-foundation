import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "pin-input",
  "title": {
    "vi": "Ô nhập mã",
    "en": "Pin input"
  },
  "summary": {
    "vi": "Nhập mã OTP / PIN theo từng ô; dán cả mã một lần.",
    "en": "OTP / PIN entry, one cell per character; paste the whole code at once."
  },
  "use": {
    "vi": [
      "Mã xác thực gửi qua SMS hoặc email"
    ],
    "en": [
      "Verification codes sent by SMS or email"
    ]
  },
  "avoid": {
    "vi": [
      "Mật khẩu (dùng password input)"
    ],
    "en": [
      "Passwords (use password input)"
    ]
  },
  "root": "at-pin-input",
  "refs": { "ant": "Input.OTP", "carbon": "—" },
  "mantine": "core/pin-input",
  "group": "input",
  "noJs": "One field (.at-pin-input__single) with maxlength and autocomplete=\"one-time-code\" holds the whole code; with JS it is hidden and still submits the joined value.",
  "a11y": [
    "Each cell is named \"<label>, ô 2 / 6\".",
    "autocomplete=\"one-time-code\" lets phones fill the code from SMS."
  ],
  "elements": [
    "single",
    "cell"
  ],
  "behavior": "pin-input",
  "aria": [
    {
      "selector": ".at-pin-input__single",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "pin input needs a label"
    }
  ],
  "modifiers": ["xs", "sm", "lg", "xl"],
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
