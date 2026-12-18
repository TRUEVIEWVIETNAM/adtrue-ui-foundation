import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "switch",
  "title": {
    "vi": "Công tắc",
    "en": "Switch"
  },
  "summary": {
    "vi": "Bật / tắt một cài đặt, có hiệu lực ngay.",
    "en": "Turns a setting on or off immediately."
  },
  "use": {
    "vi": [
      "Cài đặt bật / tắt, có hiệu lực ngay hoặc khi bấm Lưu"
    ],
    "en": [
      "On/off settings, applied at once or saved with a button"
    ]
  },
  "avoid": {
    "vi": [
      "Đồng ý điều khoản hoặc chọn nhiều mục trong danh sách (dùng checkbox)"
    ],
    "en": [
      "Agreeing to terms or picking several items from a list (use checkbox)"
    ]
  },
  "root": "at-switch",
  "refs": { "ant": "Switch", "carbon": "Toggle" },
  "mantine": "core/switch",
  "group": "input",
  "noJs": "Fully static (native control). Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control.",
  "a11y": [
    "<input type=\"checkbox\" role=\"switch\"> announces on/off.",
    "In a form, give it name and value (value=\"1\"); an unchecked switch submits nothing, so the server reads a missing field as off."
  ],
  "elements": [
    "input",
    "track",
    "label"
  ],
  "aria": [
    {
      "selector": ".at-switch__input",
      "requires": [
        "role"
      ],
      "message": "switch input needs role=switch"
    }
  ],
  "modifiers": [
    "sm",
    "lg"
  ],
  "states": [
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: aria-invalid on the input; danger border, reason in at-field__error" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "Read-only: aria-readonly on the input; keeps the selection with a read-only fill, no hover; @adtrue/js blocks changes" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be toggled; muted" }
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
