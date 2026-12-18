import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "password-input",
  "title": {
    "vi": "Ô nhập mật khẩu",
    "en": "Password input"
  },
  "summary": {
    "vi": "Ô mật khẩu có nút hiện / ẩn.",
    "en": "Password field with a show / hide toggle."
  },
  "use": {
    "vi": [
      "Đăng nhập, đổi mật khẩu"
    ],
    "en": [
      "Sign-in, password change"
    ]
  },
  "avoid": {
    "vi": [
      "Khoá API hiển thị một lần (dùng code block có nút sao chép)",
      "Khoá / stream key lâu dài, chỉ đọc, cần chép (dùng ô nhập có at-input__actions)"
    ],
    "en": [
      "One-time API keys (use a code block with copy)",
      "Long-lived read-only keys / stream keys to copy (use an input with at-input__actions)"
    ]
  },
  "root": "at-password-input",
  "refs": { "ant": "Input.Password", "carbon": "—" },
  "mantine": "core/password-input",
  "group": "input",
  "noJs": "Plain <input type=\"password\">; the toggle appears with JS.",
  "a11y": [
    "The toggle is a button with aria-pressed and a fixed name (\"Hiện mật khẩu\")."
  ],
  "elements": [
    "control",
    "toggle"
  ],
  "behavior": "password-input",
  "aria": [
    {
      "selector": ".at-password-input__control",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "password input needs a label"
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
