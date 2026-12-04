import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "input",
  "title": {
    "vi": "Ô nhập",
    "en": "Input"
  },
  "summary": {
    "vi": "Ô nhập một dòng, có thể kèm icon hoặc đơn vị phía trước / sau.",
    "en": "Single-line text input, optionally with a prefix or suffix."
  },
  "use": {
    "vi": [
      "Nhập văn bản ngắn, số, email"
    ],
    "en": [
      "Short text, numbers, email"
    ]
  },
  "avoid": {
    "vi": [
      "Văn bản nhiều dòng (dùng textarea)"
    ],
    "en": [
      "Multi-line text (use textarea)"
    ]
  },
  "root": "at-input",
  "mantine": "core/text-input",
  "group": "input",
  "noJs": "Fully static (native control).",
  "a11y": [
    "Pair with <label for> (see form field)."
  ],
  "modifiers": [
    "sm",
    "lg",
    "prefix",
    "suffix",
    "xs",
    "xl"
  ],
  "freeElements": ["wrap", "prefix", "suffix"],
  "elements": [
    "wrap",
    "prefix",
    "suffix"
  ],
  "states": [
    {
      "attr": "aria-invalid",
      "values": [
        "true"
      ],
      "meaning": "Value has an error"
    },
    {
      "attr": "disabled",
      "meaning": "Not editable"
    }
  ],
  "aria": [
    {
      "selector": ".at-input, .at-textarea, .at-select__control",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "form control needs a <label for> (id) or aria-label"
    }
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
      "id": "file",
      "title": {
        "vi": "Chọn file",
        "en": "File"
      },
      "file": "file.html"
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
