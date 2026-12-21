import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "textarea",
  "title": {
    "vi": "Ô nhập nhiều dòng",
    "en": "Textarea"
  },
  "summary": {
    "vi": "Ô nhập nhiều dòng, kéo dọc được.",
    "en": "Multi-line input, vertically resizable."
  },
  "use": {
    "vi": [
      "Ghi chú, mô tả"
    ],
    "en": [
      "Notes, descriptions"
    ]
  },
  "avoid": {
    "vi": [
      "Một dòng (dùng input)"
    ],
    "en": [
      "Single line (use input)"
    ]
  },
  "root": "at-textarea",
  "refs": { "ant": "—", "carbon": "Text area" },
  "mantine": "core/textarea",
  "group": "input",
  "noJs": "Fully static (native control).",
  "a11y": [],
  "states": [
    { "id": "success", "attr": "data-validation", "values": ["success"], "meaning": "Checked and fine: success border; say so in at-field__hint data-validation=\"success\"" },
    { "id": "warning", "attr": "data-validation", "values": ["warning"], "meaning": "Accepted but worth a look: warning border; say why in at-field__hint data-validation=\"warning\"" },
    { "id": "readonly", "attr": "readonly", "meaning": "Read-only: readable and copyable, still submitted; interactive parts hidden" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be edited; muted" },
    {
      "id": "invalid", "attr": "aria-invalid",
      "values": [
        "true"
      ],
      "meaning": "Value has an error"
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
  "modifiers": [],
  "elements": [],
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
