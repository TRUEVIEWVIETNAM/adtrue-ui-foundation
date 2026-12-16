import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "radio",
  "title": {
    "vi": "Nút chọn một",
    "en": "Radio"
  },
  "summary": {
    "vi": "Chọn đúng một trong vài lựa chọn.",
    "en": "Pick exactly one of a few options."
  },
  "use": {
    "vi": [
      "2–5 lựa chọn cần thấy hết"
    ],
    "en": [
      "2–5 options that should all be visible"
    ]
  },
  "avoid": {
    "vi": [
      "Nhiều lựa chọn (dùng select)"
    ],
    "en": [
      "Many options (use select)"
    ]
  },
  "root": "at-radio",
  "mantine": "core/radio",
  "group": "input",
  "noJs": "Fully static (native control).",
  "a11y": [
    "Group radios in <fieldset class=\"at-radio__group\"> with a <legend>."
  ],
  "freeElements": ["group", "legend"],
  "elements": [
    "input",
    "box",
    "label",
    "group",
    "legend"
  ],
  "extraClasses": [],
  "aria": [
    {
      "selector": ".at-radio__group:not(fieldset)",
      "requires": [
        "role"
      ],
      "message": "radio groups use <fieldset> or role=radiogroup"
    }
  ],
  "modifiers": [
    "sm",
    "lg"
  ],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be chosen; muted" }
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
