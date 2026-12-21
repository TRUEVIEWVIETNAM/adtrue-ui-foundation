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
      "Nhập văn bản ngắn, số, email",
      "Giá trị lâu dài cần chép nhiều lần (URL server, stream key): thêm nút chép / hiện trong ô bằng at-input__actions"
    ],
    "en": [
      "Short text, numbers, email",
      "Long-lived values copied often (server URL, stream key): copy / reveal buttons inside the field with at-input__actions"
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
  "refs": { "ant": "Input", "carbon": "Text input" },
  "mantine": "core/text-input",
  "group": "input",
  "noJs": "Native control. Copy / reveal actions (data-at-copy, data-at-reveal) need @adtrue/js; mark them data-at-js-only hidden so they stay hidden without JS.",
  "a11y": [
    "Pair with <label for> (see form field)."
  ],
  "modifiers": [
    "sm",
    "lg",
    "prefix",
    "suffix",
    "xs",
    "xl",
    "mono"
  ],
  "freeElements": ["wrap", "prefix", "suffix", "actions", "action"],
  "elements": [
    "wrap",
    "prefix",
    "suffix",
    "actions",
    "action"
  ],
  "states": [
    { "id": "success", "attr": "data-validation", "values": ["success"], "meaning": "Checked and fine: success border; say so in at-field__hint data-validation=\"success\"" },
    { "id": "warning", "attr": "data-validation", "values": ["warning"], "meaning": "Accepted but worth a look: warning border; say why in at-field__hint data-validation=\"warning\"" },
    { "id": "readonly", "attr": "readonly", "meaning": "Read-only: readable and copyable, still submitted; interactive parts hidden" },
    {
      "id": "invalid", "attr": "aria-invalid",
      "values": [
        "true"
      ],
      "meaning": "Value has an error"
    },
    {
      "id": "disabled", "attr": "disabled",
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
    },
    {
      "selector": ".at-input__action",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "icon-only action needs an aria-label"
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
      "id": "actions",
      "title": {
        "vi": "Nút trong ô",
        "en": "Actions"
      },
      "file": "actions.html"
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
